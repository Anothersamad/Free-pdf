<div align="center">

# Free PDF

**A fast, private, 100% in-browser PDF toolkit.**

Merge, split, compress, rotate, organize, and convert PDFs — without uploading a single file.

[Open the app](#-running-locally) · [Tools](#-tools) · [How it works](#-how-it-works) · [Contributing](CONTRIBUTING.md)

</div>

---

## Why Free PDF?

Most "free" online PDF tools upload your documents to a server. Free PDF does **everything in your browser** — your files never leave your device.

- **Private** — no uploads, no servers, no tracking. Great for contracts, IDs, and anything confidential.
- **Free** — no sign-up, no watermarks, no page limits.
- **Fast** — processing starts instantly; there's no upload/download round-trip.
- **Offline** — once the page has loaded, the tools keep working with no connection.
- **No build step** — plain HTML, CSS and JavaScript with vendored libraries.

## 🧰 Tools

| Tool | What it does |
| --- | --- |
| **Merge PDF** | Combine multiple PDFs into one. Drag to reorder before merging. |
| **Split / Extract** | Pull specific pages or ranges (e.g. `1-3, 5, 8-10`) into a new file. |
| **Organize Pages** | Visually reorder and delete pages, then save. |
| **Rotate PDF** | Rotate all or individual pages by 90°. |
| **Compress PDF** | Shrink large/scanned PDFs by re-rendering pages as compressed images. |
| **Images to PDF** | Turn JPG/PNG images into a single PDF (fit, A4, or Letter). |
| **PDF to Images** | Render each page to a high-resolution PNG. |

## 🚀 Running locally

No build tooling is required — it's a static site. Use any static file server:

```bash
# Option 1 — Node (no install needed)
npm start                 # serves on http://localhost:8080

# Option 2 — Python
python3 -m http.server 8080

# Option 3 — VS Code "Live Server" extension, etc.
```

Then open <http://localhost:8080>.

> Opening `index.html` directly via `file://` will not work because the app uses
> ES modules and a Web Worker, which browsers restrict on the `file://` protocol.
> Always serve it over HTTP (the commands above).

## 🌐 Deployment

The site is fully static, so it can be hosted anywhere (GitHub Pages, Netlify, Vercel, Cloudflare Pages, S3…).

A [GitHub Pages workflow](.github/workflows/deploy-pages.yml) is included. To enable it:

1. Go to **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
3. Push to `main` — the site deploys automatically.

## 🏗 How it works

Each file you pick is read into memory with the [File API](https://developer.mozilla.org/docs/Web/API/File), processed locally, and handed back as a download via a [Blob URL](https://developer.mozilla.org/docs/Web/API/URL/createObjectURL_static). Two open-source libraries do the heavy lifting:

- **[pdf-lib](https://github.com/Hopding/pdf-lib)** — create and modify PDF documents (merge, copy pages, rotate, embed images).
- **[pdf.js](https://github.com/mozilla/pdf.js)** — render PDF pages to a `<canvas>` for thumbnails and image export.

Both are **vendored** under [`js/vendor/`](js/vendor) so the app has no runtime CDN dependency.

## 📁 Project structure

```
Free-pdf/
├── index.html              # App shell + hero, hash-routed views
├── css/styles.css          # All styling
├── js/
│   ├── app.js              # Tool registry + hash router
│   ├── util.js             # Shared helpers (dropzone, download, toast, icons)
│   ├── render.js           # pdf.js thumbnail rendering wrapper
│   ├── tools/              # One module per tool
│   │   ├── merge.js
│   │   ├── split.js
│   │   ├── organize.js
│   │   ├── rotate.js
│   │   ├── compress.js
│   │   ├── images-to-pdf.js
│   │   └── pdf-to-images.js
│   └── vendor/             # pdf-lib + pdf.js (vendored, no CDN)
├── assets/favicon.svg
├── scripts/validate.mjs    # Dependency-free CI validation
└── .github/workflows/      # CI + GitHub Pages deploy
```

## 🤝 Contributing

Contributions are welcome! Adding a new tool is intentionally simple — create a module in
`js/tools/` exporting `{ id, name, desc, icon, render(panel) }` and register it in
`js/app.js`. See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 🔒 Privacy

Free PDF performs all processing locally in your browser. No file contents, metadata, or
analytics are ever transmitted. There is no backend.

## 📄 License

[MIT](LICENSE) © Free PDF contributors. Bundled libraries (pdf-lib, pdf.js) retain their
own permissive licenses.
