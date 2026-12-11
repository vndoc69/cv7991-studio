import { buildGenerationJsonSchema, buildPrompt } from "./prompt";
import { finalizeResult, parseGenerationResult, pruneIncompleteSpecification, structuralIssues } from "./lib/result";
import { getPolicy, POLICY_VERSION } from "./policy";
import { detectPrimaryGrade3Domain, getCurriculumProfile } from "./curriculum";
import { generateRequestSchema } from "./schema";
import { parseAiJsonText } from "./lib/json";
import { ALL_MODELS, modelOrder } from "./models";
import { fillOpenAnswers, matrixSkeletonFromSpecification } from "./lib/normalize";
import type { GenerateRequest } from "./types";

function json(data: unknown, status = 200, extraHeaders?: HeadersInit): Response {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readAiResponse(value: unknown): unknown {
  if (typeof value === "string") return parseAiJsonText(value);
  if (isRecord(value) && "response" in value) return typeof value.response === "string" ? parseAiJsonText(value.response) : value.response;
  if (isRecord(value) && Array.isArray(value.choices) && value.choices.length && isRecord(value.choices[0]) && isRecord(value.choices[0].message)) {
    const content = value.choices[0].message.content;
    return typeof content === "string" ? parseAiJsonText(content) : content;
  }
  return value;
}

function normalizeAiResult(value: unknown, input: GenerateRequest): unknown {
  const unwrapped = isRecord(value) && isRecord(value.result) ? value.result : value;
  if (!isRecord(unwrapped)) return unwrapped;
  const metadata = isRecord(unwrapped.metadata) ? unwrapped.metadata : {};
  const policy = getPolicy(input.framework);
  const curriculumProfile = getCurriculumProfile(input);
  const detectedDomain = detectPrimaryGrade3Domain(input.sourceText);
  const selectedDomain = /tin học\s*(?:và|&)\s*công nghệ|công nghệ\s*(?:và|&)\s*tin học/i.test(input.subject)
    ? "mixed" : /tin học/i.test(input.subject) ? "informatics" : /công nghệ/i.test(input.subject) ? "technology" : null;
  const warnings = Array.isArray(unwrapped.warnings) ? unwrapped.warnings.filter((item): item is string => typeof item === "string") : [];
  const specification = pruneIncompleteSpecification(unwrapped.specification);
  if (specification.removed) warnings.push(`Đã phát hiện và loại ${specification.removed} dòng đặc tả AI không hoàn chỉnh; hệ thống sẽ kiểm tra tổng điểm và yêu cầu sửa nếu thiếu.`);
  const matrixMissing = !Array.isArray(unwrapped.matrix) || unwrapped.matrix.length === 0;
  const matrix = matrixMissing ? matrixSkeletonFromSpecification(specification.rows) : unwrapped.matrix;
  if (matrixMissing && Array.isArray(matrix) && matrix.length) warnings.push("AI bỏ mảng ma trận; hệ thống đã dựng khung từ đặc tả và sẽ đối soát lại từng ô, điểm, tỉ lệ.");
  const normalizedExam = fillOpenAnswers(unwrapped.exam);
  if (normalizedExam.filled) warnings.push(`Đã dùng rubric làm đáp án chấm cho ${normalizedExam.filled} câu mở/thực hành bị AI để trống trường đáp án.`);
  if (detectedDomain && selectedDomain && detectedDomain !== selectedDomain && detectedDomain !== "mixed" && selectedDomain !== "mixed") {
    warnings.push(`Nguồn được nhận diện là ${detectedDomain === "technology" ? "Công nghệ" : "Tin học"} lớp 3 nhưng môn đang chọn là ${input.subject}; không được dùng đầu ra trước khi sửa đúng môn.`);
  }
  return {
    ...unwrapped,
    mode: input.mode,
    framework: input.framework,
    matrix,
    specification: specification.rows,
    exam: normalizedExam.exam,
    metadata: {
      ...metadata,
      subject: input.subject,
      grade: input.grade,
      duration: input.duration,
      totalScore: 10,
      assessmentPeriod: input.assessmentPeriod,
      bookSeries: input.bookSeries || "",
      regulations: policy.regulations,
      policyVersion: POLICY_VERSION,
      curriculumProfile: curriculumProfile?.id ?? "general",
    },
    warnings,
  };
}

function requestError(error: unknown): string {
  if (error && typeof error === "object" && "issues" in error && Array.isArray(error.issues)) {
    return error.issues.slice(0, 5).map((issue: { path?: unknown[]; message?: string }) => `${issue.path?.join(".") || "dữ liệu"}: ${issue.message}`).join("; ");
  }
  return error instanceof Error ? error.message : "Lỗi không xác định";
}

async function runStructured(
  runAi: (model: string, options: Record<string, unknown>) => Promise<unknown>,
  options: Record<string, unknown>,
  input: GenerateRequest,
): Promise<{ result: ReturnType<typeof finalizeResult>; model: string }> {
  let lastError: unknown;
  for (const model of modelOrder(input)) {
    try {
      const modelOptions = { ...options };
      if (model.includes("llama-3.3")) delete modelOptions.reasoning_effort;
      const response = await runAi(model, modelOptions);
      const result = finalizeResult(parseGenerationResult(normalizeAiResult(readAiResponse(response), input)));
      return { result, model };
    }
    catch (error) { lastError = error; console.warn(JSON.stringify({ message: "model_fallback", model, error: requestError(error) })); }
  }
  throw lastError;
}

async function rateLimit(request: Request, env: Env): Promise<boolean> {
  const clientId = request.headers.get("x-client-id")?.slice(0, 80);
  const fallback = request.headers.get("cf-connecting-ip") || "anonymous";
  const key = clientId && /^[a-zA-Z0-9-]{16,80}$/.test(clientId) ? `device:${clientId}` : `network:${fallback}`;
  const result = await env.RATE_LIMITER.limit({ key });
  return result.success;
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") return json({ status: "ok", service: "khao-thi-studio", models: ALL_MODELS, policyVersion: POLICY_VERSION });
    if (url.pathname !== "/api/generate") return json({ error: "Không tìm thấy API." }, 404);
    if (request.method !== "POST") return json({ error: "Chỉ hỗ trợ POST." }, 405, { Allow: "POST" });
    if (!(await rateLimit(request, env))) return json({ error: "Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ khoảng một phút rồi thử lại." }, 429, { "Retry-After": "60" });
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > 500_000) return json({ error: "Yêu cầu vượt quá giới hạn kích thước." }, 413);

    const requestId = crypto.randomUUID();
    try {
      const input = generateRequestSchema.parse(await request.json()) as GenerateRequest;
      console.log(JSON.stringify({ message: "generation_started", requestId, framework: input.framework, mode: input.mode, sourceLength: input.sourceText.length }));
      const messages = buildPrompt(input);
      const responseSchema = buildGenerationJsonSchema(input);
      const runAi = env.AI.run.bind(env.AI) as unknown as (model: string, options: Record<string, unknown>) => Promise<unknown>;
      const options = { response_format: { type: "json_schema", json_schema: responseSchema }, temperature: 0.15, reasoning_effort: "low", max_tokens: 4500 };
      let inference = await runStructured(runAi, { messages, ...options }, input);
      let result = inference.result;
      const firstIssues = structuralIssues(result);
      if (firstIssues.length) {
        console.warn(JSON.stringify({ message: "generation_repair_started", requestId, issues: firstIssues }));
        inference = await runStructured(runAi, {
          messages: [...messages, { role: "assistant", content: JSON.stringify(result) }, {
            role: "user",
            content: `Bản trên chưa qua kiểm định: ${firstIssues.join(" | ")}. Sửa toàn bộ JSON. Giữ đủ dòng/câu, tự giải lại đáp án, ánh xạ từng câu và bảo đảm mọi tổng điểm bằng 10. Chỉ trả JSON.`,
          }],
          ...options,
          temperature: 0.05,
        }, input);
        result = inference.result;
      }
      console.log(JSON.stringify({ message: "generation_completed", requestId, model: inference.model, audit: result.audit?.status, matrixRows: result.matrix.length, specificationRows: result.specification.length }));
      return json({ requestId, result });
    } catch (error) {
      const message = requestError(error);
      console.error(JSON.stringify({ message: "generation_failed", requestId, error: message }));
      return json({ requestId, error: message }, 422);
    }
  },
} satisfies ExportedHandler<Env>;
