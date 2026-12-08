import {
  AlignmentType, BorderStyle, Document, HeadingLevel, Packer, PageOrientation, Paragraph,
  Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType,
} from "docx";
import { PRIMARY_KEYS, SECONDARY_KEYS } from "../policy";
import type { GenerationResult, MatrixCellKey } from "../types";

const blue = "1F4E78";
const lightBlue = "D9EAF2";
const border = { style: BorderStyle.SINGLE, size: 1, color: "808080" };

function cell(text: string, options: { bold?: boolean; shade?: string; size?: number; columnSpan?: number; rowSpan?: number; align?: typeof AlignmentType[keyof typeof AlignmentType] } = {}): TableCell {
  return new TableCell({
    columnSpan: options.columnSpan, rowSpan: options.rowSpan, verticalAlign: VerticalAlign.CENTER,
    shading: options.shade ? { fill: options.shade } : undefined,
    borders: { top: border, bottom: border, left: border, right: border },
    children: [new Paragraph({
      alignment: options.align ?? AlignmentType.CENTER,
      children: [new TextRun({ text: text || "–", bold: options.bold, size: options.size ?? 14, color: options.shade === blue ? "FFFFFF" : "000000", font: "Times New Roman" })],
    })],
  });
}

const matrixLabels: Record<MatrixCellKey, string> = {
  mc_b: "B", mc_h: "H", mc_vd: "VD", tf_b: "B", tf_h: "H", tf_vd: "VD",
  sa_b: "B", sa_h: "H", sa_vd: "VD", er_b: "B", er_h: "H", er_vd: "VD",
  tn_m1: "M1", tn_m2: "M2", tn_m3: "M3", tl_m1: "M1", tl_m2: "M2", tl_m3: "M3",
};

function buildMatrix(result: GenerationResult): Table {
  const primary = result.framework === "primary-tt27";
  const keys = primary ? PRIMARY_KEYS : SECONDARY_KEYS;
  const top = primary
    ? [cell("TT", { bold: true, shade: blue, rowSpan: 2 }), cell("Chủ đề/mạch", { bold: true, shade: blue, rowSpan: 2 }), cell("Nội dung/YCCĐ", { bold: true, shade: blue, rowSpan: 2 }), cell("Trắc nghiệm/khách quan", { bold: true, shade: blue, columnSpan: 3 }), cell("Tự luận/thực hành", { bold: true, shade: blue, columnSpan: 3 }), cell("Điểm", { bold: true, shade: blue, rowSpan: 2 }), cell("Tỉ lệ", { bold: true, shade: blue, rowSpan: 2 })]
    : [cell("TT", { bold: true, shade: blue, rowSpan: 2 }), cell("Chủ đề", { bold: true, shade: blue, rowSpan: 2 }), cell("Nội dung/đơn vị kiến thức", { bold: true, shade: blue, rowSpan: 2 }), cell("Nhiều lựa chọn", { bold: true, shade: blue, columnSpan: 3 }), cell("Đúng – Sai", { bold: true, shade: blue, columnSpan: 3 }), cell("Trả lời ngắn", { bold: true, shade: blue, columnSpan: 3 }), cell("Tự luận", { bold: true, shade: blue, columnSpan: 3 }), cell("Điểm", { bold: true, shade: blue, rowSpan: 2 }), cell("Tỉ lệ", { bold: true, shade: blue, rowSpan: 2 })];
  const headers = [new TableRow({ tableHeader: true, children: top }), new TableRow({ tableHeader: true, children: keys.map((key) => cell(matrixLabels[key], { bold: true, shade: lightBlue, size: 12 })) })];
  const rows = result.matrix.map((row) => new TableRow({ children: [
    cell(String(row.no)), cell(row.topic), cell(row.unit, { align: AlignmentType.LEFT }),
    ...keys.map((key) => cell(row.cells[key] || "")), cell(formatNumber(row.points)), cell(`${formatNumber(row.percentage)}%`),
  ] }));
  const totalPoints = result.matrix.reduce((sum, row) => sum + row.points, 0);
  rows.push(new TableRow({ children: [cell("Tổng", { bold: true, shade: lightBlue, columnSpan: 3 }), ...keys.map((key) => cell(result.matrix.filter((row) => row.cells[key]).length ? String(result.matrix.filter((row) => row.cells[key]).length) : "", { bold: true, shade: lightBlue })), cell(formatNumber(totalPoints), { bold: true, shade: lightBlue }), cell("100%", { bold: true, shade: lightBlue })] }));
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [...headers, ...rows] });
}

function buildSpecification(result: GenerationResult): Table {
  const header = new TableRow({ tableHeader: true, children: ["TT", "Chủ đề/mạch", "Nội dung", "Yêu cầu cần đạt", "Năng lực", "Dạng", "Mức", "Câu/Bài", "Điểm", "Căn cứ nguồn"].map((label) => cell(label, { bold: true, shade: blue, size: 12 })) });
  const rows = result.specification.map((row) => new TableRow({ children: [
    cell(String(row.no)), cell(row.topic), cell(row.unit, { align: AlignmentType.LEFT }), cell(row.requirement, { align: AlignmentType.LEFT }),
    cell(row.competency, { align: AlignmentType.LEFT }), cell(row.format), cell(row.level), cell(row.questionIds), cell(formatNumber(row.points)), cell(row.sourceEvidence || "Cần đối chiếu", { align: AlignmentType.LEFT }),
  ] }));
  rows.push(new TableRow({ children: [cell("Tổng", { bold: true, shade: lightBlue, columnSpan: 8 }), cell(formatNumber(result.specification.reduce((sum, row) => sum + row.points, 0)), { bold: true, shade: lightBlue }), cell("", { shade: lightBlue })] }));
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [header, ...rows] });
}

function formatNumber(value: number): string { return Number(value.toFixed(2)).toLocaleString("vi-VN"); }

function heading(text: string): Paragraph {
  return new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text, bold: true, size: 28, font: "Times New Roman" })] });
}

function examContent(result: GenerationResult): Paragraph[] {
  if (!result.exam) return [];
  const content: Paragraph[] = [heading(result.exam.heading), ...result.exam.generalInstructions.map((text) => new Paragraph({ text, bullet: { level: 0 } }))];
  for (const section of result.exam.sections) {
    content.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(`${section.title} (${formatNumber(section.points)} điểm)`)] }));
    content.push(new Paragraph({ children: [new TextRun({ text: section.instructions, italics: true })] }));
    for (const question of section.questions) {
      content.push(new Paragraph({ children: [new TextRun({ text: `${question.id}. `, bold: true }), new TextRun(question.prompt)] }));
      question.options?.forEach((option, index) => content.push(new Paragraph({ text: `${String.fromCharCode(65 + index)}. ${option}`, indent: { left: 500 } })));
      question.statements?.forEach((statement, index) => content.push(new Paragraph({ text: `${String.fromCharCode(97 + index)}) ${statement}`, indent: { left: 500 } })));
    }
  }
  content.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun("ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM")] }));
  for (const section of result.exam.sections) for (const question of section.questions) {
    content.push(new Paragraph({ children: [new TextRun({ text: `${question.id}: `, bold: true }), new TextRun(`${question.answer}${question.rubric ? ` — ${question.rubric}` : ""} (${formatNumber(question.points)} điểm)`)] }));
  }
  return content;
}

function reviewContent(result: GenerationResult, teacherApproved: boolean): Paragraph[] {
  const audit = result.audit;
  return [
    new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("PHIẾU KIỂM SOÁT TRƯỚC KHI SỬ DỤNG")] }),
    ...(audit?.checks ?? []).map((item) => new Paragraph({ text: `${item.status === "pass" ? "☒" : "☐"} ${item.label}: ${item.detail}` })),
    new Paragraph({ text: `${teacherApproved ? "☒" : "☐"} Giáo viên đã đối chiếu chương trình/YCCĐ, kiến thức, đáp án, điểm và ngữ liệu gốc.` }),
    new Paragraph({ text: "Người lập: ………………………………     Tổ trưởng chuyên môn: ………………………………     Ngày duyệt: ……/……/………" }),
  ];
}

export async function downloadWord(result: GenerationResult, teacherApproved = false): Promise<void> {
  const regulations = result.metadata.regulations.join("; ");
  const cover: Paragraph[] = [
    heading(result.title),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${result.metadata.subject} – ${result.metadata.grade} – ${result.metadata.assessmentPeriod} – ${result.metadata.duration} phút`, bold: true, size: 22 })] }),
    new Paragraph({ text: `Căn cứ: ${regulations}. Hồ sơ chính sách: ${result.metadata.policyVersion}.` }),
    new Paragraph({ text: `Trạng thái kiểm định tự động: ${result.audit?.status ?? "chưa kiểm định"}. ${teacherApproved ? "Đã xác nhận rà soát chuyên môn." : "BẢN DỰ THẢO — chưa xác nhận chuyên môn."}`, spacing: { before: 200, after: 200 } }),
    ...examContent(result),
    ...reviewContent(result, teacherApproved),
    new Paragraph({ children: [new TextRun({ text: "Kiểm định tự động không thay thế phê duyệt chuyên môn của nhà trường.", italics: true })] }),
  ];
  const matrixChildren: Array<Paragraph | Table> = [heading("1. MA TRẬN ĐỀ/BÀI KIỂM TRA ĐỊNH KÌ"), buildMatrix(result)];
  const specChildren: Array<Paragraph | Table> = [heading("2. BẢN ĐẶC TẢ ĐỀ/BÀI KIỂM TRA ĐỊNH KÌ"), buildSpecification(result), ...reviewContent(result, teacherApproved)];
  const doc = new Document({
    styles: { default: { document: { run: { font: "Times New Roman", size: 20 }, paragraph: { spacing: { line: 276 } } } } },
    sections: [
      { properties: { page: { size: { orientation: PageOrientation.PORTRAIT }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1134 } } }, children: cover },
      { properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 23811, height: 16839 }, margin: { top: 567, right: 425, bottom: 567, left: 425 } } }, children: matrixChildren },
      { properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 23811, height: 16839 }, margin: { top: 567, right: 425, bottom: 567, left: 425 } } }, children: specChildren },
    ],
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${result.framework === "primary-tt27" ? "tieu-hoc-tt27" : "trung-hoc-cv7991"}-${teacherApproved ? "da-duyet" : "du-thao"}.docx`;
  link.click(); URL.revokeObjectURL(url);
}
