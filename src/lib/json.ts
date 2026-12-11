import { jsonrepair } from "jsonrepair";

export function parseAiJsonText(value: string): unknown {
  const cleaned = value.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const candidates = [...new Set([
    cleaned,
    start >= 0 && end > start ? cleaned.slice(start, end + 1) : "",
  ].filter(Boolean))];
  for (const candidate of candidates) {
    try { return JSON.parse(candidate); } catch { /* thử sửa cú pháp ở bước kế tiếp */ }
    try { return JSON.parse(jsonrepair(candidate)); } catch { /* thử ứng viên kế tiếp */ }
  }
  throw new Error("AI không trả về JSON có thể đọc hoặc sửa cú pháp an toàn.");
}
