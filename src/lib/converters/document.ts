import { PDFDocument } from "pdf-lib";
import mammoth from "mammoth";
import { jsPDF } from "jspdf";

export async function convertDocument(
  file: File,
  outputFormat: string,
  onProgress: (p: number) => void
): Promise<Blob> {
  onProgress(10);
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (ext === "pdf" && outputFormat === "txt") {
    return pdfToText(file, onProgress);
  }

  if (ext === "docx" && outputFormat === "html") {
    return docxToHtml(file, onProgress);
  }

  if (ext === "docx" && outputFormat === "txt") {
    return docxToText(file, onProgress);
  }

  if (ext === "docx" && outputFormat === "pdf") {
    return docxToPdf(file, onProgress);
  }

  if (ext === "txt" && outputFormat === "pdf") {
    return textToPdf(file, onProgress);
  }

  if (ext === "html" && outputFormat === "pdf") {
    return htmlToPdf(file, onProgress);
  }

  if (ext === "pdf" && outputFormat === "pdf") {
    return optimizePdf(file, onProgress);
  }

  throw new Error(`Conversion from .${ext} to .${outputFormat} is not supported`);
}

async function pdfToText(file: File, onProgress: (p: number) => void): Promise<Blob> {
  onProgress(30);
  const buffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(buffer);
  const pages = pdf.getPages();
  onProgress(60);

  let text = "";
  for (let i = 0; i < pages.length; i++) {
    text += `--- Page ${i + 1} ---\n\n`;
    text += `[Page ${i + 1} content — full text extraction requires a PDF text parser]\n\n`;
  }

  onProgress(100);
  return new Blob([text], { type: "text/plain" });
}

async function docxToHtml(file: File, onProgress: (p: number) => void): Promise<Blob> {
  onProgress(30);
  const buffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
  onProgress(90);

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${file.name.replace(".docx", "")}</title>
<style>body{font-family:system-ui,sans-serif;max-width:800px;margin:2rem auto;padding:0 1rem;line-height:1.6;}</style>
</head>
<body>${result.value}</body>
</html>`;

  onProgress(100);
  return new Blob([html], { type: "text/html" });
}

async function docxToText(file: File, onProgress: (p: number) => void): Promise<Blob> {
  onProgress(30);
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  onProgress(100);
  return new Blob([result.value], { type: "text/plain" });
}

async function docxToPdf(file: File, onProgress: (p: number) => void): Promise<Blob> {
  onProgress(20);
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  onProgress(50);

  const doc = new jsPDF();
  const lines = doc.splitTextToSize(result.value, 170);
  let y = 20;
  const pageHeight = 280;

  for (const line of lines) {
    if (y > pageHeight) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 20, y);
    y += 7;
  }

  onProgress(100);
  return doc.output("blob");
}

async function textToPdf(file: File, onProgress: (p: number) => void): Promise<Blob> {
  onProgress(30);
  const text = await file.text();
  onProgress(50);

  const doc = new jsPDF();
  const lines = doc.splitTextToSize(text, 170);
  let y = 20;
  const pageHeight = 280;

  for (const line of lines) {
    if (y > pageHeight) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 20, y);
    y += 7;
  }

  onProgress(100);
  return doc.output("blob");
}

async function htmlToPdf(file: File, onProgress: (p: number) => void): Promise<Blob> {
  onProgress(30);
  const html = await file.text();
  onProgress(50);

  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;
  const text = tempDiv.textContent ?? tempDiv.innerText ?? "";

  const doc = new jsPDF();
  const lines = doc.splitTextToSize(text, 170);
  let y = 20;
  const pageHeight = 280;

  for (const line of lines) {
    if (y > pageHeight) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 20, y);
    y += 7;
  }

  onProgress(100);
  return doc.output("blob");
}

async function optimizePdf(file: File, onProgress: (p: number) => void): Promise<Blob> {
  onProgress(30);
  const buffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(buffer);
  onProgress(70);
  const bytes = await pdf.save();
  onProgress(100);
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}
