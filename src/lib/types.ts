export type FileCategory = "image" | "audio" | "video" | "document";

export interface ConversionFile {
  id: string;
  file: File;
  name: string;
  size: number;
  category: FileCategory;
  inputFormat: string;
  outputFormat: string;
  status: "pending" | "converting" | "done" | "error";
  progress: number;
  outputBlob?: Blob;
  outputUrl?: string;
  error?: string;
}

export interface FormatOption {
  value: string;
  label: string;
  mime: string;
}

export const IMAGE_FORMATS: FormatOption[] = [
  { value: "png", label: "PNG", mime: "image/png" },
  { value: "jpeg", label: "JPEG", mime: "image/jpeg" },
  { value: "webp", label: "WebP", mime: "image/webp" },
  { value: "bmp", label: "BMP", mime: "image/bmp" },
  { value: "gif", label: "GIF", mime: "image/gif" },
];

export const AUDIO_FORMATS: FormatOption[] = [
  { value: "mp3", label: "MP3", mime: "audio/mpeg" },
  { value: "wav", label: "WAV", mime: "audio/wav" },
  { value: "ogg", label: "OGG", mime: "audio/ogg" },
  { value: "aac", label: "AAC", mime: "audio/aac" },
  { value: "flac", label: "FLAC", mime: "audio/flac" },
];

export const VIDEO_FORMATS: FormatOption[] = [
  { value: "mp4", label: "MP4", mime: "video/mp4" },
  { value: "webm", label: "WebM", mime: "video/webm" },
  { value: "gif", label: "GIF", mime: "image/gif" },
  { value: "avi", label: "AVI", mime: "video/x-msvideo" },
];

export const DOCUMENT_FORMATS: FormatOption[] = [
  { value: "pdf", label: "PDF", mime: "application/pdf" },
  { value: "txt", label: "Text", mime: "text/plain" },
  { value: "html", label: "HTML", mime: "text/html" },
];

export const ACCEPTED_TYPES: Record<FileCategory, string> = {
  image: "image/png,image/jpeg,image/webp,image/bmp,image/gif,image/svg+xml,image/tiff",
  audio: "audio/mpeg,audio/wav,audio/ogg,audio/aac,audio/flac,audio/mp4,audio/x-m4a",
  video: "video/mp4,video/webm,video/x-msvideo,video/quicktime,video/x-matroska",
  document:
    "application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/html",
};

export function detectCategory(file: File): FileCategory | null {
  const type = file.type;
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("audio/")) return "audio";
  if (type.startsWith("video/")) return "video";
  if (
    type === "application/pdf" ||
    type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    type === "text/plain" ||
    type === "text/html"
  )
    return "document";

  const ext = file.name.split(".").pop()?.toLowerCase();
  const extMap: Record<string, FileCategory> = {
    png: "image", jpg: "image", jpeg: "image", webp: "image", bmp: "image",
    gif: "image", svg: "image", tiff: "image", tif: "image",
    mp3: "audio", wav: "audio", ogg: "audio", aac: "audio", flac: "audio",
    m4a: "audio", wma: "audio",
    mp4: "video", webm: "video", avi: "video", mov: "video", mkv: "video",
    pdf: "document", docx: "document", txt: "document", html: "document",
  };
  return ext ? extMap[ext] ?? null : null;
}

export function getExtension(file: File): string {
  return file.name.split(".").pop()?.toLowerCase() ?? "";
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}
