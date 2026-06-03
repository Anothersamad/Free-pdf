# FreeConvert — Privacy-First File Converter

Convert images, documents, audio, and video entirely in your browser. **No uploads, no servers, no tracking.** Powered by WebAssembly.

> Think "Squoosh, but for everything."

## Features

- **Images**: PNG ↔ JPEG ↔ WebP ↔ BMP ↔ GIF (via Canvas API)
- **Documents**: DOCX → PDF / HTML / Text, TXT → PDF, PDF optimization (via pdf-lib, mammoth, jsPDF)
- **Audio**: MP3 ↔ WAV ↔ OGG ↔ AAC ↔ FLAC (via ffmpeg.wasm)
- **Video**: MP4 ↔ WebM ↔ GIF ↔ AVI (via ffmpeg.wasm)
- **Dark / Light mode** with system preference detection
- **Drag & drop** + click-to-browse
- **Batch processing** — convert multiple files at once
- **Download all** converted files in one click

## Privacy

All conversions run client-side using WebAssembly. Your files are processed in your browser's memory and are never sent to any server. No analytics, no cookies, no tracking.

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router, static export)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [ffmpeg.wasm](https://ffmpegwasm.netlify.app/) — audio & video conversion
- [pdf-lib](https://pdf-lib.js.org/) — PDF manipulation
- [mammoth](https://github.com/mwilliamson/mammoth.js) — DOCX parsing
- [jsPDF](https://github.com/parallax/jsPDF) — PDF generation

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

Produces a static export in `out/` — deploy anywhere (Vercel, Netlify, GitHub Pages, S3, etc.).

## License

MIT
