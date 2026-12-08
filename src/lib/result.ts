import type { GenerationResult, MatrixCellKey, SpecificationRow } from "../types";

export const MATRIX_KEYS: MatrixCellKey[] = [
  "mc_b", "mc_h", "mc_vd",
  "tf_b", "tf_h", "tf_vd",
  "sa_b", "sa_h", "sa_vd",
  "er_b", "er_h", "er_vd",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseGenerationResult(value: unknown): GenerationResult {
  if (!isRecord(value)) throw new Error("AI không trả về đối tượng JSON hợp lệ.");
  if (value.mode !== "exam-to-matrix" && value.mode !== "matrix-to-exam") {
    throw new Error("Kết quả thiếu chế độ xử lý.");
  }
  if (typeof value.title !== "string" || !Array.isArray(value.matrix) || !Array.isArray(value.specification)) {
    throw new Error("Kết quả AI thiếu tiêu đề, ma trận hoặc bảng đặc tả.");
  }
  if (!isRecord(value.metadata) || typeof value.metadata.totalScore !== "number") {
    throw new Error("Kết quả AI thiếu thông tin tổng điểm.");
  }
  return value as unknown as GenerationResult;
}

function comparable(value: string): string {
  return value.trim().toLocaleLowerCase("vi-VN").replace(/\s+/g, " ");
}

function cellKeyFor(row: SpecificationRow): MatrixCellKey {
  const format = row.format.toLowerCase() as "mc" | "tf" | "sa" | "er";
  const level = row.level === "VD" ? "vd" : row.level.toLowerCase();
  return `${format}_${level}` as MatrixCellKey;
}

export function reconcileResult(result: GenerationResult): GenerationResult {
  const totalScore = Number(result.metadata.totalScore) || 10;
  const matrix = result.matrix.map((row) => {
    const topic = comparable(row.topic);
    const unit = comparable(row.unit);
    const related = result.specification.filter((spec) => (
      (comparable(spec.topic) === topic && comparable(spec.unit) === unit) || spec.no === row.no
    ));
    if (!related.length) return row;
    const cells = Object.fromEntries(MATRIX_KEYS.map((key) => [key, ""])) as Record<MatrixCellKey, string>;
    for (const spec of related) {
      const key = cellKeyFor(spec);
      const label = `${spec.questionIds}: ${spec.requirement}`.trim();
      cells[key] = cells[key] ? `${cells[key]}; ${label}` : label;
    }
    const points = related.reduce((sum, spec) => sum + Number(spec.points || 0), 0);
    return { ...row, cells, points, percentage: totalScore ? (points / totalScore) * 100 : 0 };
  });
  const exam = result.exam ? {
    ...result.exam,
    sections: result.exam.sections.map((section) => ({
      ...section,
      points: section.questions.reduce((sum, question) => sum + Number(question.points || 0), 0),
    })),
  } : undefined;
  return { ...result, matrix, exam };
}

export function structuralIssues(result: GenerationResult): string[] {
  const warnings: string[] = [];
  const matrixTotal = result.matrix.reduce((sum, row) => sum + Number(row.points || 0), 0);
  const specTotal = result.specification.reduce((sum, row) => sum + Number(row.points || 0), 0);
  if (Math.abs(matrixTotal - result.metadata.totalScore) > 0.05) {
    warnings.push(`Tổng điểm ma trận (${matrixTotal.toFixed(2)}) chưa khớp tổng điểm đề (${result.metadata.totalScore.toFixed(2)}).`);
  }
  if (Math.abs(specTotal - result.metadata.totalScore) > 0.05) {
    warnings.push(`Tổng điểm bảng đặc tả (${specTotal.toFixed(2)}) chưa khớp tổng điểm đề (${result.metadata.totalScore.toFixed(2)}).`);
  }
  if (result.mode === "matrix-to-exam" && !result.exam?.sections?.length) {
    warnings.push("Chưa sinh được phần nội dung đề thi.");
  }
  if (result.exam?.sections?.length) {
    const examTotal = result.exam.sections.reduce((sum, section) => (
      sum + section.questions.reduce((questionSum, question) => questionSum + Number(question.points || 0), 0)
    ), 0);
    if (Math.abs(examTotal - result.metadata.totalScore) > 0.05) {
      warnings.push(`Tổng điểm các câu trong đề (${examTotal.toFixed(2)}) chưa khớp tổng điểm quy định (${result.metadata.totalScore.toFixed(2)}).`);
    }
  }
  return [...new Set(warnings)];
}

export function auditResult(result: GenerationResult): string[] {
  return [...new Set([...(result.warnings ?? []), ...structuralIssues(result)])];
}

