import { strFromU8, unzipSync } from "fflate";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import type { PDFPageProxy } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { ExtractionResult } from "../types";

GlobalWorkerOptions.workerSrc = pdfWorker;
const MAX_FILE_SIZE = 15 * 1024 * 1024;

export function sanitizeTextUpload(text: string, fileName = "tệp"): { text: string; warnings: string[] } {
  let embeddedImages = 0;
  const cleaned = text.replace(/data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+/gi, () => {
    embeddedImages += 1;
    return `[ẢNH NHÚNG ĐÃ LƯỢC BỎ TRONG ${fileName}]`;
  });
  const warnings: string[] = [];
  if (embeddedImages) {
    warnings.push(`${fileName}: đã lược bỏ ${embeddedImages} ảnh base64 nhúng để tránh gửi dữ liệu ảnh thô; cần đối chiếu ảnh gốc.`);
    if (cleaned.replace(/\[ẢNH NHÚNG[^\]]+\]|[#*_>`|\s-]/g, "").length < 200) {
      warnings.push(`${fileName}: tài liệu Markdown gần như chỉ chứa ảnh; hãy tải bản PDF/DOCX có OCR hoặc dán phần chữ cần dùng.`);
    }
  }
  return { text: cleaned, warnings };
}

function xmlText(node: Element): string {
  return Array.from(node.getElementsByTagNameNS("*", "t")).map((item) => item.textContent ?? "").join("").replace(/\s+/g, " ").trim();
}

export function extractDocxXml(xml: string): string {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("DOCX có XML nội dung không hợp lệ.");
  const body = Array.from(doc.getElementsByTagNameNS("*", "body"))[0];
  if (!body) return "";
  const blocks: string[] = [];
  for (const child of Array.from(body.children)) {
    if (child.localName === "p") {
      const text = xmlText(child);
      if (text) blocks.push(text);
    } else if (child.localName === "tbl") {
      for (const row of Array.from(child.getElementsByTagNameNS("*", "tr"))) {
        const cells = Array.from(row.children).filter((item) => item.localName === "tc").map(xmlText);
        if (cells.length) blocks.push(`| ${cells.join(" | ")} |`);
      }
    }
  }
  return blocks.join("\n");
}

async function extractDocx(file: File): Promise<{ text: string; warnings: string[] }> {
  const zip = unzipSync(new Uint8Array(await file.arrayBuffer()));
  const documentXml = zip["word/document.xml"];
  if (!documentXml) throw new Error(`${file.name}: không tìm thấy word/document.xml.`);
  const text = extractDocxXml(strFromU8(documentXml));
  const mediaCount = Object.keys(zip).filter((key) => key.startsWith("word/media/") && !key.endsWith("/")).length;
  const warnings = mediaCount ? [`${file.name}: có ${mediaCount} hình/đối tượng nhúng; hãy kiểm tra lại nội dung hình sau khi tạo.`] : [];
  if (/<m:oMath/i.test(strFromU8(documentXml))) warnings.push(`${file.name}: có công thức Office Math; nội dung chữ đã lấy nhưng cần đối chiếu trình bày công thức.`);
  return { text, warnings };
}

type PositionedText = { str: string; transform?: number[]; width?: number };
function layoutText(items: PositionedText[]): string {
  const positioned = items.filter((item) => item.str.trim()).map((item) => ({
    text: item.str.trim(), x: item.transform?.[4] ?? 0, y: item.transform?.[5] ?? 0, width: item.width ?? 0,
  })).sort((a, b) => Math.abs(b.y - a.y) > 2.5 ? b.y - a.y : a.x - b.x);
  const lines: Array<{ y: number; parts: typeof positioned }> = [];
  for (const item of positioned) {
    const line = lines.find((candidate) => Math.abs(candidate.y - item.y) <= 2.5);
    if (line) line.parts.push(item); else lines.push({ y: item.y, parts: [item] });
  }
  return lines.sort((a, b) => b.y - a.y).map((line) => line.parts.sort((a, b) => a.x - b.x).map((item) => item.text).join(" ")).join("\n");
}

async function ocrPage(page: PDFPageProxy): Promise<string> {
  const viewport = page.getViewport({ scale: 1.7 });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return "";
  await page.render({ canvas, canvasContext: context, viewport }).promise;
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(["vie", "eng"]);
  try { return (await worker.recognize(canvas)).data.text.trim(); } finally { await worker.terminate(); }
}

async function extractPdf(file: File): Promise<{ text: string; warnings: string[]; pages: number; ocrPages: number }> {
  const pdf = await getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages: string[] = []; const warnings: string[] = []; let ocrPages = 0;
  for (let index = 1; index <= pdf.numPages; index += 1) {
    const page = await pdf.getPage(index);
    const content = await page.getTextContent();
    let text = layoutText(content.items.filter((item): item is typeof item & PositionedText => "str" in item) as PositionedText[]);
    if (text.replace(/\s/g, "").length < 40) {
      try {
        const ocr = await ocrPage(page);
        if (ocr) { text = ocr; ocrPages += 1; warnings.push(`${file.name}, trang ${index}: đã dùng OCR; cần đối chiếu số liệu và công thức.`); }
      } catch { warnings.push(`${file.name}, trang ${index}: ít văn bản và OCR không hoàn tất; cần nhập/kiểm tra thủ công trang này.`); }
    }
    pages.push(`--- Trang ${index} ---\n${text}`);
  }
  return { text: pages.join("\n\n"), warnings, pages: pdf.numPages, ocrPages };
}

export async function extractFiles(files: File[]): Promise<ExtractionResult> {
  const chunks: string[] = []; const warnings: string[] = []; const fileReports: ExtractionResult["fileReports"] = [];
  for (const file of files) {
    if (file.size > MAX_FILE_SIZE) throw new Error(`${file.name}: tệp vượt quá 15 MB.`);
    const extension = file.name.split(".").pop()?.toLowerCase();
    let text = ""; let pages: number | undefined; let ocrPages = 0; let fileWarnings: string[] = [];
    if (extension === "pdf") {
      const output = await extractPdf(file); ({ text, pages, ocrPages } = output); fileWarnings = output.warnings;
    } else if (extension === "docx") {
      const output = await extractDocx(file); text = output.text; fileWarnings = output.warnings;
    } else if (["txt", "md"].includes(extension ?? "")) {
      const output = sanitizeTextUpload(await file.text(), file.name); text = output.text; fileWarnings = output.warnings;
    }
    else throw new Error(`${file.name}: chỉ hỗ trợ DOCX, PDF, TXT và Markdown.`);
    if (!text.trim()) fileWarnings.push(`${file.name}: không trích xuất được nội dung chữ.`);
    chunks.push(`===== TỆP: ${file.name} =====\n${text.trim()}`);
    warnings.push(...fileWarnings);
    fileReports.push({ name: file.name, pages, characters: text.length, ocrPages });
  }
  return { text: chunks.join("\n\n"), warnings, fileReports };
}
