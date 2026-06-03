import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile } from "@ffmpeg/util";

let ffmpeg: FFmpeg | null = null;

async function getFFmpeg(onProgress: (p: number) => void): Promise<FFmpeg> {
  if (ffmpeg && ffmpeg.loaded) return ffmpeg;

  ffmpeg = new FFmpeg();

  ffmpeg.on("progress", ({ progress }) => {
    onProgress(Math.min(Math.round(progress * 80) + 15, 95));
  });

  const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm";
  await ffmpeg.load({
    coreURL: `${baseURL}/ffmpeg-core.js`,
    wasmURL: `${baseURL}/ffmpeg-core.wasm`,
  });

  return ffmpeg;
}

export async function convertAudio(
  file: File,
  outputFormat: string,
  onProgress: (p: number) => void
): Promise<Blob> {
  onProgress(5);
  const ff = await getFFmpeg(onProgress);
  onProgress(15);

  const inputName = `input.${file.name.split(".").pop() ?? "mp3"}`;
  const outputName = `output.${outputFormat}`;

  await ff.writeFile(inputName, await fetchFile(file));

  const args = ["-i", inputName];

  if (outputFormat === "mp3") {
    args.push("-codec:a", "libmp3lame", "-q:a", "2");
  } else if (outputFormat === "aac") {
    args.push("-codec:a", "aac", "-b:a", "192k");
  } else if (outputFormat === "ogg") {
    args.push("-codec:a", "libvorbis", "-q:a", "5");
  } else if (outputFormat === "flac") {
    args.push("-codec:a", "flac");
  } else if (outputFormat === "wav") {
    args.push("-codec:a", "pcm_s16le");
  }

  args.push(outputName);

  await ff.exec(args);

  const data = await ff.readFile(outputName);
  onProgress(100);

  const mimeMap: Record<string, string> = {
    mp3: "audio/mpeg",
    wav: "audio/wav",
    ogg: "audio/ogg",
    aac: "audio/aac",
    flac: "audio/flac",
  };

  await ff.deleteFile(inputName);
  await ff.deleteFile(outputName);

  const buf = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  return new Blob([buf], { type: mimeMap[outputFormat] ?? "audio/mpeg" });
}
