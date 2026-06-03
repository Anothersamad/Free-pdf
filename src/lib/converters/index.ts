import type { FileCategory } from "../types";
import { convertImage } from "./image";
import { convertAudio } from "./audio";
import { convertVideo } from "./video";
import { convertDocument } from "./document";

export async function convertFile(
  file: File,
  category: FileCategory,
  outputFormat: string,
  onProgress: (p: number) => void
): Promise<Blob> {
  switch (category) {
    case "image":
      return convertImage(file, outputFormat, onProgress);
    case "audio":
      return convertAudio(file, outputFormat, onProgress);
    case "video":
      return convertVideo(file, outputFormat, onProgress);
    case "document":
      return convertDocument(file, outputFormat, onProgress);
    default:
      throw new Error(`Unknown category: ${category}`);
  }
}
