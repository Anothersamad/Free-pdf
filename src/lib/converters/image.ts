export async function convertImage(
  file: File,
  outputFormat: string,
  onProgress: (p: number) => void
): Promise<Blob> {
  onProgress(10);

  const bitmap = await createImageBitmap(file);
  onProgress(40);

  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  onProgress(60);

  const mimeMap: Record<string, string> = {
    png: "image/png",
    jpeg: "image/jpeg",
    jpg: "image/jpeg",
    webp: "image/webp",
    bmp: "image/bmp",
    gif: "image/gif",
  };

  const mime = mimeMap[outputFormat] ?? "image/png";
  const quality = mime === "image/png" ? undefined : 0.92;
  const blob = await canvas.convertToBlob({ type: mime, quality });
  onProgress(100);

  return blob;
}
