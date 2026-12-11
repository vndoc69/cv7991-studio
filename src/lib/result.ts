import { generationResultSchema } from "../schema";
import { ALL_MATRIX_KEYS, getPolicy, PRIMARY_KEYS, SECONDARY_KEYS, emptyCells } from "../policy";
import type { AuditCheck, AutomatedAudit, GenerationResult, MatrixCellKey, SpecificationRow } from "../types";

export const MATRIX_KEYS = ALL_MATRIX_KEYS;

const VALID_FORMATS = new Set(["MC", "TF", "SA", "ER", "MATCH", "FILL", "ORAL", "PRACTICAL"]);
const VALID_LEVELS = new Set(["B", "H", "VD", "M1", "M2", "M3"]);

export function pruneIncompleteSpecification(value: unknown): { rows: unknown[]; removed: number } {
  if (!Array.isArray(value)) return { rows: [], removed: 0 };
  const rows = value.filter((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return false;
    const row = item as Record<string, unknown>;
    return typeof row.no === "number" && Number.isInteger(row.no) && row.no > 0
      && ["topic", "unit", "requirement", "competency", "questionIds"].every((key) => typeof row[key] === "string" && Boolean((row[key] as string).trim()))
      && typeof row.format === "string" && VALID_FORMATS.has(row.format)
      && typeof row.level === "string" && VALID_LEVELS.has(row.level)
      && typeof row.points === "number" && row.points > 0;
  });
  return { rows, removed: value.length - rows.length };
}

export function parseGenerationResult(value: unknown): GenerationResult {
  const parsed = generationResultSchema.safeParse(value);
  if (!parsed.success) {
    const details = parsed.error.issues.slice(0, 8).map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ");
    throw new Error(`Kết quả AI sai cấu trúc dữ liệu: ${details}`);
  }
  return parsed.data as GenerationResult;
}

function comparable(value: string): string {
  return value.trim().toLocaleLowerCase("vi-VN").replace(/\s+/g, " ");
}

function unitIdentifiers(value: string): Array<{ prefix: string; number: number }> {
  const normalized = comparable(value).replace(/[‐‑‒–—−]/g, "-");
  const identifiers: Array<{ prefix: string; number: number }> = [];
  for (const match of normalized.matchAll(/(^|[^\p{L}\p{N}])([\p{L}]+)\s*(\d+)(?!\d)/gu)) {
    identifiers.push({ prefix: match[2], number: Number(match[3]) });
  }
  return identifiers;
}

function unitIncludes(matrixUnit: string, specificationUnit: string): boolean {
  const matrix = comparable(matrixUnit).replace(/[‐‑‒–—−]/g, "-");
  const specification = comparable(specificationUnit).replace(/[‐‑‒–—−]/g, "-");
  if (matrix === specification) return true;

  const specificationIds = unitIdentifiers(specification);
  if (!specificationIds.length) return false;
  for (const range of matrix.matchAll(/([\p{L}]+)\s*(\d+)\s*-\s*(?:([\p{L}]+)\s*)?(\d+)/gu)) {
    const prefix = range[1];
    const endPrefix = range[3] || prefix;
    const start = Number(range[2]);
    const end = Number(range[4]);
    if (prefix !== endPrefix) continue;
    if (specificationIds.some((id) => id.prefix === prefix && id.number >= Math.min(start, end) && id.number <= Math.max(start, end))) return true;
  }
  return false;
}

function cellKeyFor(row: SpecificationRow): MatrixCellKey {
  if (row.level.startsWith("M")) {
    const group = ["MC", "MATCH", "FILL"].includes(row.format) ? "tn" : "tl";
    return `${group}_${row.level.toLowerCase()}` as MatrixCellKey;
  }
  const format = row.format.toLowerCase() as "mc" | "tf" | "sa" | "er";
  return `${format}_${row.level === "VD" ? "vd" : row.level.toLowerCase()}` as MatrixCellKey;
}

export function reconcileResult(result: GenerationResult): GenerationResult {
  const totalScore = Number(result.metadata.totalScore) || 10;
  const matrixKeyCounts = result.matrix.reduce((counts, row) => {
    const key = `${comparable(row.topic)}\u0000${comparable(row.unit)}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    return counts;
  }, new Map<string, number>());
  const matrix = result.matrix.map((row) => {
    const topic = comparable(row.topic);
    const unit = comparable(row.unit);
    const duplicatedMatrixKey = (matrixKeyCounts.get(`${topic}\u0000${unit}`) ?? 0) > 1;
    const numbered = result.specification.filter((spec) => spec.no === row.no);
    const exact = result.specification.filter((spec) => comparable(spec.topic) === topic && comparable(spec.unit) === unit);
    const grouped = result.specification.filter((spec) => comparable(spec.topic) === topic && unitIncludes(unit, spec.unit));
    const related = duplicatedMatrixKey && numbered.length ? numbered : exact.length ? exact : grouped.length ? grouped : numbered;
    if (!related.length) return { ...row, cells: { ...emptyCells(), ...row.cells } };
    const cells = emptyCells();
    for (const spec of related) {
      const key = cellKeyFor(spec);
      const label = `${spec.questionIds}: ${spec.requirement}`.trim();
      cells[key] = cells[key] ? `${cells[key]}; ${label}` : label;
    }
    const points = related.reduce((sum, spec) => sum + Number(spec.points || 0), 0);
    return { ...row, cells, points, percentage: totalScore ? Math.round((points / totalScore) * 1000) / 10 : 0 };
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

function total(values: number[]): number { return values.reduce((sum, value) => sum + Number(value || 0), 0); }
function close(a: number, b: number): boolean { return Math.abs(a - b) <= 0.05; }
function check(code: string, label: string, status: AuditCheck["status"], detail: string): AuditCheck { return { code, label, status, detail }; }

export function buildAudit(result: GenerationResult): AutomatedAudit {
  const checks: AuditCheck[] = [];
  const policy = getPolicy(result.framework);
  const matrixTotal = total(result.matrix.map((row) => row.points));
  const specTotal = total(result.specification.map((row) => row.points));
  const expected = result.metadata.totalScore;
  checks.push(check("matrix-total", "Tổng điểm ma trận", close(matrixTotal, expected) ? "pass" : "error", `${matrixTotal.toFixed(2)} / ${expected.toFixed(2)} điểm`));
  checks.push(check("spec-total", "Tổng điểm đặc tả", close(specTotal, expected) ? "pass" : "error", `${specTotal.toFixed(2)} / ${expected.toFixed(2)} điểm`));

  const invalidLevels = result.specification.filter((row) => !policy.levels.includes(row.level));
  checks.push(check("levels", "Mức độ theo đúng khung", invalidLevels.length ? "error" : "pass", invalidLevels.length ? `${invalidLevels.length} dòng dùng mức độ không hợp lệ.` : policy.levels.join(" – ")));
  const invalidFormats = result.specification.filter((row) => !policy.formats.includes(row.format));
  checks.push(check("formats", "Dạng câu hỏi phù hợp", invalidFormats.length ? "error" : "pass", invalidFormats.length ? `${invalidFormats.length} dòng dùng dạng không thuộc hồ sơ.` : policy.formats.join(", ")));

  const activeKeys = result.framework === "primary-tt27" ? PRIMARY_KEYS : SECONDARY_KEYS;
  const foreignKeys = result.framework === "primary-tt27" ? SECONDARY_KEYS : PRIMARY_KEYS;
  const hasForeignCells = result.matrix.some((row) => foreignKeys.some((key) => Boolean(row.cells[key]?.trim())));
  const hasActiveCells = result.matrix.some((row) => activeKeys.some((key) => Boolean(row.cells[key]?.trim())));
  checks.push(check("matrix-profile", "Cột ma trận theo hồ sơ", hasForeignCells || !hasActiveCells ? "error" : "pass", hasForeignCells ? "Có dữ liệu nằm trong cột của khung khác." : hasActiveCells ? "Đúng nhóm cột." : "Không có ô ma trận được ánh xạ."));

  if (result.framework === "primary-tt27") {
    checks.push(check("primary-score", "Thang điểm Tiểu học", expected === 10 && Number.isInteger(expected) ? "pass" : "error", expected === 10 ? "10 điểm, điểm cuối không dùng số thập phân." : `Tổng điểm đang là ${expected}.`));
  }
  const domainMismatch = result.warnings.filter((warning) => /nguồn được nhận diện là .+ lớp 3 nhưng môn đang chọn/i.test(warning));
  checks.push(check("subject-domain", "Môn học khớp nội dung nguồn", domainMismatch.length ? "error" : "pass", domainMismatch[0] ?? "Không phát hiện nhầm phần Tin học/Công nghệ."));

  if (result.mode === "matrix-to-exam") {
    if (!result.exam?.sections.length) {
      checks.push(check("exam-present", "Nội dung đề", "error", "Chưa có đề thi."));
    } else {
      const questions = result.exam.sections.flatMap((section) => section.questions.map((question) => ({ ...question, sectionFormat: section.format })));
      const ids = questions.map((question) => comparable(question.id));
      const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
      checks.push(check("question-ids", "Mã câu hỏi duy nhất", duplicateIds.length ? "error" : "pass", duplicateIds.length ? `Trùng mã: ${[...new Set(duplicateIds)].join(", ")}` : `${ids.length} mã câu không trùng.`));
      const examTotal = total(questions.map((question) => question.points));
      checks.push(check("exam-total", "Tổng điểm đề", close(examTotal, expected) ? "pass" : "error", `${examTotal.toFixed(2)} / ${expected.toFixed(2)} điểm`));
      const missingMap = questions.filter((question) => !result.specification.some((row) => comparable(row.questionIds).includes(comparable(question.id))));
      checks.push(check("question-map", "Ánh xạ đề ↔ đặc tả", missingMap.length ? "error" : "pass", missingMap.length ? `Chưa ánh xạ: ${missingMap.map((q) => q.id).join(", ")}` : "Mọi câu đều có dòng đặc tả."));
      const minimumOptions = result.framework === "primary-tt27" ? 3 : 4;
      const badSection = questions.filter((question) => question.sectionFormat === "MC" && (!question.options || question.options.length < minimumOptions || new Set(question.options.map(comparable)).size < minimumOptions));
      checks.push(check("mc-options", "Phương án trắc nghiệm", badSection.length ? "error" : "pass", badSection.length ? `Câu chưa có ${minimumOptions} phương án phân biệt: ${badSection.map((q) => q.id).join(", ")}` : `Các câu MC có ít nhất ${minimumOptions} phương án phân biệt.`));
      const tfBad = questions.filter((question) => question.sectionFormat === "TF" && (question.statements?.length !== 4));
      checks.push(check("tf-statements", "Câu Đúng–Sai có 4 ý", tfBad.length ? "error" : "pass", tfBad.length ? `Cần sửa: ${tfBad.map((q) => q.id).join(", ")}` : "Đúng cấu trúc."));
      const emptyAnswers = questions.filter((question) => !question.answer.trim() || /chưa xác định|tùy|n\/a/i.test(question.answer));
      checks.push(check("answers", "Đáp án có thể chấm", emptyAnswers.length ? "error" : "pass", emptyAnswers.length ? `Đáp án chưa rõ: ${emptyAnswers.map((q) => q.id).join(", ")}` : "Mọi câu có đáp án."));
    }
  }

  const placeholders = JSON.stringify(result).match(/\b(TODO|TBD|XXX|điền sau|chưa xác định)\b/gi) ?? [];
  checks.push(check("placeholders", "Không còn chỗ trống kỹ thuật", placeholders.length ? "warning" : "pass", placeholders.length ? `Phát hiện ${placeholders.length} từ giữ chỗ.` : "Không phát hiện từ giữ chỗ."));
  const errorCount = checks.filter((item) => item.status === "error").length;
  const warningCount = checks.filter((item) => item.status === "warning").length;
  return { status: errorCount ? "blocked" : warningCount || result.warnings.length ? "needs-review" : "pass", checks };
}

export function structuralIssues(result: GenerationResult): string[] {
  return buildAudit(result).checks.filter((item) => item.status === "error").map((item) => `${item.label}: ${item.detail}`);
}

export function auditResult(result: GenerationResult): string[] {
  const audit = buildAudit(result);
  return [...new Set([...(result.warnings ?? []), ...audit.checks.filter((item) => item.status !== "pass").map((item) => `${item.label}: ${item.detail}`)])];
}

export function finalizeResult(result: GenerationResult): GenerationResult {
  const reconciled = reconcileResult(result);
  const audit = buildAudit(reconciled);
  return { ...reconciled, audit, warnings: auditResult({ ...reconciled, audit }) };
}
