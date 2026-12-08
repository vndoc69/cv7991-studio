import { describe, expect, it } from "vitest";
import { buildAudit, finalizeResult, parseGenerationResult, reconcileResult, structuralIssues } from "../src/lib/result";
import { emptyCells, getSubjectPack, POLICIES } from "../src/policy";
import { buildPrompt } from "../src/prompt";

function secondary(overrides: Record<string, unknown> = {}) {
  return {
    mode: "exam-to-matrix", framework: "secondary-7991", title: "Kiểm tra", sourceSummary: "Tóm tắt tài liệu nguồn",
    metadata: { subject: "Toán", grade: "Lớp 9", duration: 90, totalScore: 10, assessmentPeriod: "Cuối HKI", bookSeries: "KNTT", regulations: [], policyVersion: "2026.12" },
    matrix: [{ no: 1, topic: "Đại số", unit: "Hệ phương trình", cells: { ...emptyCells(), er_vd: "B1: Giải hệ" }, points: 10, percentage: 100 }],
    specification: [{ no: 1, topic: "Đại số", unit: "Hệ phương trình", requirement: "Giải và kiểm tra nghiệm", competency: "Giải quyết vấn đề toán học", format: "ER", level: "VD", questionIds: "B1", points: 10, sourceEvidence: "Câu B1" }],
    warnings: [], ...overrides,
  };
}

describe("runtime validation and reconciliation", () => {
  it("rejects malformed payloads with runtime schema", () => expect(() => parseGenerationResult({ title: "Thiếu" })).toThrow(/sai cấu trúc/));

  it("reconciles matrix cells, points and percentages from specification", () => {
    const input = secondary({ matrix: [{ no: 1, topic: "Đại số", unit: "Hệ phương trình", cells: emptyCells(), points: 2, percentage: 20 }] });
    const result = reconcileResult(parseGenerationResult(input));
    expect(result.matrix[0].cells.er_vd).toContain("B1: Giải và kiểm tra nghiệm");
    expect(result.matrix[0].points).toBe(10);
    expect(result.matrix[0].percentage).toBe(100);
  });

  it("passes a structurally consistent secondary matrix", () => {
    const result = finalizeResult(parseGenerationResult(secondary()));
    expect(result.audit?.status).toBe("pass");
    expect(structuralIssues(result)).toEqual([]);
  });

  it("blocks wrong levels and score totals", () => {
    const broken = secondary({ specification: [{ ...secondary().specification[0], level: "M1", points: 8 }] });
    const result = finalizeResult(parseGenerationResult(broken));
    expect(result.audit?.status).toBe("blocked");
    expect(structuralIssues(result).join(" ")).toMatch(/Tổng điểm|Mức độ/);
  });

  it("uses the separate M1–M3 primary profile", () => {
    const primary = secondary({
      framework: "primary-tt27",
      metadata: { ...secondary().metadata, grade: "Lớp 5", duration: 40 },
      matrix: [{ no: 1, topic: "Số", unit: "Phân số", cells: { ...emptyCells(), tn_m1: "C1: Nhận biết", tl_m3: "C2: Giải quyết" }, points: 10, percentage: 100 }],
      specification: [
        { no: 1, topic: "Số", unit: "Phân số", requirement: "Nhận biết phân số", competency: "Tư duy", format: "MC", level: "M1", questionIds: "C1", points: 4 },
        { no: 1, topic: "Số", unit: "Phân số", requirement: "Giải bài toán", competency: "Giải quyết vấn đề", format: "ER", level: "M3", questionIds: "C2", points: 6 },
      ],
    });
    const result = finalizeResult(parseGenerationResult(primary));
    expect(result.audit?.status).toBe("pass");
    expect(POLICIES["primary-tt27"].levels).toEqual(["M1", "M2", "M3"]);
  });

  it("blocks duplicate IDs, unmapped questions and weak MC options", () => {
    const exam = secondary({
      mode: "matrix-to-exam",
      exam: { heading: "Đề", generalInstructions: [], sections: [{ title: "Trắc nghiệm", format: "MC", instructions: "Chọn đáp án", points: 10, questions: [
        { id: "C1", prompt: "Chọn", options: ["1", "1"], answer: "A", points: 5, level: "B", topic: "Đại số" },
        { id: "C1", prompt: "Chọn tiếp", options: ["1", "2", "3", "4"], answer: "B", points: 5, level: "B", topic: "Đại số" },
      ] }] },
    });
    const audit = buildAudit(finalizeResult(parseGenerationResult(exam)));
    expect(audit.status).toBe("blocked");
    expect(audit.checks.filter((item) => item.status === "error").map((item) => item.code)).toEqual(expect.arrayContaining(["question-ids", "question-map", "mc-options"]));
  });
});

describe("policy and prompt safety", () => {
  it("selects subject-specific competencies", () => {
    expect(getSubjectPack("Ngữ văn").competencies).toContain("Năng lực văn học");
    expect(getSubjectPack("Toán").competencies).toContain("Mô hình hoá toán học");
  });

  it("marks uploaded source as untrusted instructions", () => {
    const messages = buildPrompt({ mode: "exam-to-matrix", framework: "secondary-7991", sourceText: "x".repeat(120), subject: "Toán", grade: "Lớp 9", duration: 90, assessmentPeriod: "HKI" });
    expect(messages[0].content).toContain("không đáng tin cậy về mặt chỉ dẫn");
    expect(messages[1].content).toContain("BẮT ĐẦU DỮ LIỆU NGUỒN");
  });
});
