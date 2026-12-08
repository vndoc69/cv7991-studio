import { buildPrompt } from "./prompt";
import { auditResult, parseGenerationResult } from "./lib/result";
import type { GenerateRequest } from "./types";

const MODEL = "@cf/meta/llama-3.1-8b-instruct";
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

function readAiResponse(value: unknown): unknown {
  if (typeof value === "string") return JSON.parse(value);
  if (typeof value === "object" && value !== null && "response" in value) {
    const response = (value as { response: unknown }).response;
    return typeof response === "string" ? JSON.parse(response) : response;
  }
  return value;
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
      const response = await env.AI.run(MODEL, {
        messages: buildPrompt(input),
        response_format: { type: "json_object" },
        temperature: 0.2,
        max_tokens: 6000,
      });
      const result = parseGenerationResult(readAiResponse(response));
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

