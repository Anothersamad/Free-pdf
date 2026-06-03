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

export async function convertVideo(
  file: File,
  outputFormat: string,
  onProgress: (p: number) => void
): Promise<Blob> {
  onProgress(5);
  const ff = await getFFmpeg(onProgress);
  onProgress(15);

  const inputExt = file.name.split(".").pop() ?? "mp4";
  const inputName = `input.${inputExt}`;
  const outputName = `output.${outputFormat}`;

  await ff.writeFile(inputName, await fetchFile(file));

  const args = ["-i", inputName];

  if (outputFormat === "mp4") {
    args.push("-codec:v", "libx264", "-preset", "fast", "-crf", "23",
              "-codec:a", "aac", "-b:a", "128k");
  } else if (outputFormat === "webm") {
    args.push("-codec:v", "libvpx", "-crf", "30", "-b:v", "0",
              "-codec:a", "libvorbis");
  } else if (outputFormat === "gif") {
    args.push("-vf", "fps=12,scale=480:-1:flags=lanczos", "-loop", "0");
  } else if (outputFormat === "avi") {
    args.push("-codec:v", "mpeg4", "-q:v", "5", "-codec:a", "mp3");
  }

  args.push(outputName);

  await ff.exec(args);

  const data = await ff.readFile(outputName);
  onProgress(100);

  const mimeMap: Record<string, string> = {
    mp4: "video/mp4",
    webm: "video/webm",
    gif: "image/gif",
    avi: "video/x-msvideo",
  };

  await ff.deleteFile(inputName);
  await ff.deleteFile(outputName);

  const buf = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  return new Blob([buf], { type: mimeMap[outputFormat] ?? "video/mp4" });
}
