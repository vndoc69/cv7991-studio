import { buildPrompt, GENERATION_JSON_SCHEMA } from "./prompt";
import { auditResult, parseGenerationResult, reconcileResult, structuralIssues } from "./lib/result";
import type { GenerateRequest } from "./types";

const MODEL = "@cf/qwen/qwen3.8-27b";
const MAX_TEXT_LENGTH = 45_000;

function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function parseJsonText(value: string): unknown {
  const cleaned = value.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error("AI không trả về JSON có thể đọc được.");
  }
}

function readAiResponse(value: unknown): unknown {
  if (typeof value === "string") return parseJsonText(value);
  if (typeof value === "object" && value !== null && "response" in value) {
    const response = (value as { response: unknown }).response;
    return typeof response === "string" ? parseJsonText(response) : response;
  }
  if (typeof value === "object" && value !== null && "choices" in value) {
    const choices = (value as { choices: unknown }).choices;
    if (Array.isArray(choices) && choices.length && isRecord(choices[0]) && isRecord(choices[0].message)) {
      const content = choices[0].message.content;
      return typeof content === "string" ? parseJsonText(content) : content;
    }
  }
  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeAiResult(value: unknown, input: GenerateRequest): unknown {
  const unwrapped = isRecord(value) && isRecord(value.result) ? value.result : value;
  if (!isRecord(unwrapped)) return unwrapped;
  const metadata = isRecord(unwrapped.metadata) ? unwrapped.metadata : {};
  return {
    ...unwrapped,
    mode: input.mode,
    metadata: {
      ...metadata,
      subject: typeof metadata.subject === "string" ? metadata.subject : input.subject,
      grade: typeof metadata.grade === "string" ? metadata.grade : input.grade,
      duration: Number(metadata.duration) || input.duration,
      totalScore: Number(metadata.totalScore) || 10,
    },
    warnings: Array.isArray(unwrapped.warnings) ? unwrapped.warnings : [],
  };
}

function validateRequest(value: unknown): GenerateRequest {
  if (typeof value !== "object" || value === null) throw new Error("Dữ liệu gửi lên không hợp lệ.");
  const body = value as Partial<GenerateRequest>;
  if (body.mode !== "exam-to-matrix" && body.mode !== "matrix-to-exam") throw new Error("Chế độ xử lý không hợp lệ.");
  if (typeof body.sourceText !== "string" || body.sourceText.trim().length < 100) throw new Error("Tài liệu nguồn quá ngắn hoặc chưa được trích xuất.");
  if (body.sourceText.length > MAX_TEXT_LENGTH) throw new Error(`Văn bản vượt quá ${MAX_TEXT_LENGTH.toLocaleString("vi-VN")} ký tự.`);
  if (typeof body.subject !== "string" || typeof body.grade !== "string") throw new Error("Thiếu môn học hoặc lớp.");
  const duration = Number(body.duration);
  if (!Number.isFinite(duration) || duration < 15 || duration > 240) throw new Error("Thời lượng phải từ 15 đến 240 phút.");
  return { ...body, duration } as GenerateRequest;
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") return json({ status: "ok", service: "cv7991-studio", model: MODEL });
    if (url.pathname !== "/api/generate") return json({ error: "Không tìm thấy API." }, 404);
    if (request.method !== "POST") return json({ error: "Chỉ hỗ trợ POST." }, 405);
    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > 500_000) return json({ error: "Yêu cầu vượt quá giới hạn kích thước." }, 413);
    const requestId = crypto.randomUUID();
    try {
      const input = validateRequest(await request.json());
      console.log(JSON.stringify({ message: "generation_started", requestId, mode: input.mode, sourceLength: input.sourceText.length }));
      const messages = buildPrompt(input);
      const runAi = env.AI.run.bind(env.AI) as unknown as (model: string, options: Record<string, unknown>) => Promise<unknown>;
      let response = await runAi(MODEL, {
        messages,
        response_format: { type: "json_schema", json_schema: GENERATION_JSON_SCHEMA },
        temperature: 0.2,
        reasoning_effort: "low",
        max_tokens: 4500,
      });
      let result = reconcileResult(parseGenerationResult(normalizeAiResult(readAiResponse(response), input)));
      const firstIssues = structuralIssues(result);
      if (firstIssues.length) {
        console.warn(JSON.stringify({ message: "generation_repair_started", requestId, issues: firstIssues }));
        response = await runAi(MODEL, {
          messages: [
            ...messages,
            { role: "assistant", content: JSON.stringify(result) },
            {
              role: "user",
              content: `Kết quả trên chưa đạt kiểm tra bắt buộc: ${firstIssues.join(" | ")}. Hãy sửa và trả lại TOÀN BỘ JSON. Không được bỏ bất kỳ dòng đặc tả hoặc câu hỏi nào; tự giải và kiểm chứng lại mọi đáp án; tổng điểm từng bảng và đề phải đúng 10.`,
            },
          ],
          response_format: { type: "json_schema", json_schema: GENERATION_JSON_SCHEMA },
          temperature: 0.1,
          reasoning_effort: "low",
          max_tokens: 4500,
        });
        result = reconcileResult(parseGenerationResult(normalizeAiResult(readAiResponse(response), input)));
      }
      result.warnings = auditResult(result);
      console.log(JSON.stringify({ message: "generation_completed", requestId, matrixRows: result.matrix.length, specificationRows: result.specification.length }));
      return json({ requestId, result });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Lỗi không xác định";
      console.error(JSON.stringify({ message: "generation_failed", requestId, error: message }));
      return json({ requestId, error: message }, 422);
    }
  },
} satisfies ExportedHandler<Env>;

