import mammoth from "mammoth";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = pdfWorker;

const MAX_FILE_SIZE = 15 * 1024 * 1024;

async function extractPdf(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const pdf = await getDocument({ data: new Uint8Array(buffer) }).promise;
  const pages: string[] = [];
  for (let index = 1; index <= pdf.numPages; index += 1) {
    const page = await pdf.getPage(index);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean)
      .join(" ");
    pages.push(`--- Trang ${index} ---\n${text}`);
  }
  return pages.join("\n\n");
}

async function extractDocx(file: File): Promise<string> {
  const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return value;
}

export async function extractFileText(file: File): Promise<string> {
  if (file.size > MAX_FILE_SIZE) throw new Error(`${file.name}: tệp vượt quá 15 MB.`);
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension === "pdf") return extractPdf(file);
  if (extension === "docx") return extractDocx(file);
  if (["txt", "md"].includes(extension ?? "")) return file.text();
  throw new Error(`${file.name}: chỉ hỗ trợ DOCX, PDF, TXT và Markdown.`);
}

export async function extractFiles(files: File[]): Promise<string> {
  const chunks: string[] = [];
  for (const file of files) {
    const text = await extractFileText(file);
    chunks.push(`===== TỆP: ${file.name} =====\n${text.trim()}`);
  }
  return chunks.join("\n\n");
}

