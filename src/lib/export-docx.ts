import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  PageOrientation,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { GenerationResult, MatrixCellKey } from "../types";
import { MATRIX_KEYS } from "./result";

const blue = "1F4E78";
const border = { style: BorderStyle.SINGLE, size: 1, color: "808080" };

function cell(text: string, bold = false, shade?: string, size = 14): TableCell {
  return new TableCell({
    shading: shade ? { fill: shade } : undefined,
    borders: { top: border, bottom: border, left: border, right: border },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: text || "–", bold, size, color: shade ? "FFFFFF" : "000000", font: "Times New Roman" })],
    })],
  });
}

const matrixLabels: Record<MatrixCellKey, string> = {
  mc_b: "MC-B", mc_h: "MC-H", mc_vd: "MC-VD",
  tf_b: "Đ/S-B", tf_h: "Đ/S-H", tf_vd: "Đ/S-VD",
  sa_b: "TLN-B", sa_h: "TLN-H", sa_vd: "TLN-VD",
  er_b: "TL-B", er_h: "TL-H", er_vd: "TL-VD",
};

function buildMatrix(result: GenerationResult): Table {
  const header = new TableRow({
    tableHeader: true,
    children: ["TT", "Chủ đề", "Nội dung/Đơn vị kiến thức", ...MATRIX_KEYS.map((k) => matrixLabels[k]), "Điểm", "Tỉ lệ"]
      .map((label) => cell(label, true, blue, 12)),
  });
  const rows = result.matrix.map((row) => new TableRow({
    children: [
      cell(String(row.no)), cell(row.topic), cell(row.unit),
      ...MATRIX_KEYS.map((key) => cell(row.cells?.[key] || "–")),
      cell(row.points.toFixed(2).replace(".", ",")),
      cell(`${row.percentage.toFixed(1).replace(".", ",")}%`),
    ],
  }));
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [header, ...rows] });
}

function buildSpecification(result: GenerationResult): Table {
  const header = new TableRow({
    tableHeader: true,
    children: ["TT", "Chủ đề", "Nội dung", "Yêu cầu cần đạt", "Năng lực", "Dạng", "Mức", "Câu/Bài", "Điểm"]
      .map((label) => cell(label, true, blue, 13)),
  });
  const rows = result.specification.map((row) => new TableRow({
    children: [
      cell(String(row.no)), cell(row.topic), cell(row.unit), cell(row.requirement), cell(row.competency),
      cell(row.format), cell(row.level), cell(row.questionIds), cell(row.points.toFixed(2).replace(".", ",")),
    ],
  }));
  return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [header, ...rows] });
}

function examContent(result: GenerationResult): Array<Paragraph | Table> {
  if (!result.exam) return [];
  const content: Array<Paragraph | Table> = [
    new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(result.exam.heading)] }),
    ...result.exam.generalInstructions.map((text) => new Paragraph({ text, bullet: { level: 0 } })),
  ];
  for (const section of result.exam.sections) {
    content.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(`${section.title} (${section.points} điểm)`)] }));
    content.push(new Paragraph({ children: [new TextRun({ text: section.instructions, italics: true })] }));
    for (const question of section.questions) {
      content.push(new Paragraph({ children: [new TextRun({ text: `${question.id}. `, bold: true }), new TextRun(question.prompt)] }));
      question.options?.forEach((option, index) => content.push(new Paragraph({ text: `${String.fromCharCode(65 + index)}. ${option}`, indent: { left: 500 } })));
    }
  }
  content.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM")] }));
  for (const section of result.exam.sections) {
    for (const question of section.questions) {
      content.push(new Paragraph({ children: [
        new TextRun({ text: `${question.id}: `, bold: true }),
        new TextRun(`${question.answer}${question.rubric ? ` — ${question.rubric}` : ""} (${question.points} điểm)`),
      ] }));
    }
  }
  return content;
}

export async function downloadWord(result: GenerationResult): Promise<void> {
  const children: Array<Paragraph | Table> = [
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: result.title, bold: true, size: 30, font: "Times New Roman" })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${result.metadata.subject} – ${result.metadata.grade} – ${result.metadata.duration} phút`, bold: true, size: 22, font: "Times New Roman" })] }),
    new Paragraph({ text: "Cấu trúc tham chiếu Phụ lục Công văn số 7991/BGDĐT-GDTrH ngày 17/12/2024." }),
  ];
  if (result.mode === "matrix-to-exam") children.push(...examContent(result));
  children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("1. MA TRẬN ĐỀ KIỂM TRA ĐỊNH KÌ")] }));
  children.push(buildMatrix(result));
  children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun("2. BẢN ĐẶC TẢ ĐỀ KIỂM TRA ĐỊNH KÌ")] }));
  children.push(buildSpecification(result));
  if (result.warnings.length) {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Lưu ý rà soát")] }));
    result.warnings.forEach((warning) => children.push(new Paragraph({ text: warning, bullet: { level: 0 } })));
  }
  children.push(new Paragraph({ children: [new TextRun({ text: "Tài liệu được hỗ trợ bởi AI. Giáo viên chịu trách nhiệm duyệt nội dung, đáp án, điểm số và phạm vi chương trình trước khi sử dụng.", italics: true })] }));

  const doc = new Document({
    styles: { default: { document: { run: { font: "Times New Roman", size: 20 } } } },
    sections: [{
      properties: {
        page: { size: { orientation: PageOrientation.LANDSCAPE, width: 23811, height: 16839 }, margin: { top: 720, right: 567, bottom: 720, left: 567 } },
      },
      children,
    }],
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${result.mode === "exam-to-matrix" ? "ma-tran-dac-ta" : "de-thi-cv7991"}.docx`;
  link.click();
  URL.revokeObjectURL(url);
}

