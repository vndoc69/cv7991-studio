import type { GenerationResult, MatrixCellKey } from "../types";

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
  return value as unknown as GenerationResult;
}

export function auditResult(result: GenerationResult): string[] {
  const warnings = [...(result.warnings ?? [])];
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
  return [...new Set(warnings)];
}

