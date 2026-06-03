import { el, icons, dropzone, downloadBlob, formatBytes, setMessage, clearMessage, stamp } from "../util.js";
import { loadDocument } from "../render.js";

const LEVELS = {
  high:   { scale: 1.5, quality: 0.7,  label: "High quality (light compression)" },
  medium: { scale: 1.2, quality: 0.55, label: "Balanced (recommended)" },
  low:    { scale: 1.0, quality: 0.4,  label: "Strong compression (smallest)" },
};

export default {
  id: "compress",
  name: "Compress PDF",
  desc: "Shrink large or scanned PDFs by re-rendering pages as compressed images.",
  icon: icons.compress,
  render(panel) {
    let file = null;
    let originalSize = 0;

    const info = el("p", { class: "hint" });
    const levelSel = el("select", { disabled: "" },
      Object.entries(LEVELS).map(([k, v]) => el("option", { value: k, text: v.label })));
    levelSel.value = "medium";
    const btn = el("button", { class: "btn", type: "button", disabled: "" }, ["Compress PDF"]);

    const controls = el("div", { class: "controls" }, [
      el("div", { class: "field" }, [
        el("label", { text: "Compression level" }),
        levelSel,
        el("span", { class: "hint", text: "Pages are flattened to images — text is no longer selectable. Best for scans." }),
      ]),
    ]);

    const dz = dropzone({
      accept: "application/pdf,.pdf",
      multiple: false,
      label: "Choose a PDF or drag & drop",
      hint: "One PDF file",
      onFiles: (picked) => {
        clearMessage(panel);
        file = picked[0];
        originalSize = file.size;
        info.textContent = `${file.name} — ${formatBytes(originalSize)}`;
        levelSel.disabled = false;
        btn.disabled = false;
      },
    });

    btn.addEventListener("click", async () => {
      if (!file) return;
      btn.disabled = true;
      const original = btn.textContent;
      btn.innerHTML = '<span class="spinner"></span> Compressing…';
      try {
        const { PDFDocument } = window.PDFLib;
        const cfg = LEVELS[levelSel.value];
        const bytes = await file.arrayBuffer();
        const doc = await loadDocument(bytes.slice(0));
        const out = await PDFDocument.create();

        for (let n = 1; n <= doc.numPages; n++) {
          setMessage(panel, `Compressing page ${n} of ${doc.numPages}…`, "info");
          const page = await doc.getPage(n);
          const viewport = page.getViewport({ scale: cfg.scale });
          const canvas = el("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          const jpegDataUrl = canvas.toDataURL("image/jpeg", cfg.quality);
          const jpeg = await out.embedJpg(jpegDataUrl);
          const base = page.getViewport({ scale: 1 });
          const pdfPage = out.addPage([base.width, base.height]);
          pdfPage.drawImage(jpeg, { x: 0, y: 0, width: base.width, height: base.height });
        }

        const result = await out.save();
        const blob = downloadBlob(result, stamp("compressed"));
        const pct = originalSize ? Math.round((1 - blob.size / originalSize) * 100) : 0;
        const summary = pct > 0
          ? `Compressed from ${formatBytes(originalSize)} to ${formatBytes(blob.size)} (−${pct}%). Download started.`
          : `Result is ${formatBytes(blob.size)} (original was already small at ${formatBytes(originalSize)}). Download started.`;
        setMessage(panel, summary, pct > 0 ? "ok" : "info");
      } catch (err) {
        console.error(err);
        setMessage(panel, `Could not compress: ${err.message}`, "err");
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    });

    panel.append(dz, info, controls, el("div", { class: "actions" }, [btn]));
  },
};
