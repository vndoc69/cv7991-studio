import { describe, expect, it } from "vitest";
import { auditResult, parseGenerationResult } from "../src/lib/result";

const base = {
  mode: "exam-to-matrix",
  title: "Kiểm tra",
  sourceSummary: "Tóm tắt",
  metadata: { subject: "Toán", grade: "Lớp 9", duration: 90, totalScore: 10 },
  matrix: [{ no: 1, topic: "Đại số", unit: "Hệ", cells: {}, points: 9, percentage: 90 }],
  specification: [{ no: 1, topic: "Đại số", unit: "Hệ", requirement: "Giải", competency: "GQVĐ", format: "ER", level: "VD", questionIds: "B1", points: 8 }],
  warnings: [],
};

describe("generation result", () => {
  it("rejects malformed payloads", () => {
    expect(() => parseGenerationResult({ title: "Thiếu" })).toThrow();
  });

  it("adds total-score warnings", () => {
    const result = parseGenerationResult(base);
    expect(auditResult(result)).toHaveLength(2);
  });
});

