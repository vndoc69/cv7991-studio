import { describe, expect, it } from "vitest";
import { auditResult, parseGenerationResult, reconcileResult, structuralIssues } from "../src/lib/result";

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
    expect(structuralIssues(result)).toHaveLength(2);
  });

  it("reconciles matrix cells and points from the specification", () => {
    const result = reconcileResult(parseGenerationResult(base));
    expect(result.matrix[0].cells.er_vd).toContain("B1: Giải");
    expect(result.matrix[0].cells.sa_b).toBe("");
    expect(result.matrix[0].points).toBe(8);
    expect(result.matrix[0].percentage).toBe(80);
  });
});

