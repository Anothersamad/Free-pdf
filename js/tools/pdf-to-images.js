import { el, icons, dropzone, downloadBlob, setMessage, clearMessage } from "../util.js";
import { loadDocument, renderPage } from "../render.js";

export default {
  id: "pdf-to-images",
  name: "PDF to Images",
  desc: "Render each page of a PDF to a high-resolution PNG you can download.",
  icon: icons.topng,
  render(panel) {
    let doc = null;
    let baseName = "page";
    const grid = el("div", { class: "thumbs" });

    const dz = dropzone({
      accept: "application/pdf,.pdf",
      multiple: false,
      label: "Choose a PDF or drag & drop",
      hint: "One PDF file",
      onFiles: async (picked) => {
        clearMessage(panel);
        grid.innerHTML = "";
        const file = picked[0];
        baseName = file.name.replace(/\.pdf$/i, "") || "page";
        setMessage(panel, "Rendering pages…", "info");
        try {
          const bytes = await file.arrayBuffer();
          doc = await loadDocument(bytes);
          for (let n = 1; n <= doc.numPages; n++) {
            const canvas = await renderPage(doc, n, 480);
            grid.appendChild(cardFor(canvas, n));
          }
          setMessage(panel, `Rendered ${doc.numPages} page(s). Click a page to download its PNG.`, "ok");
        } catch (err) {
          console.error(err);
          setMessage(panel, `Could not open PDF: ${err.message}`, "err");
        }
      },
    });

    function cardFor(canvas, pageNum) {
      const card = el("div", { class: "thumb" }, [
        canvas,
        el("span", { class: "pg-label", text: String(pageNum) }),
        el("div", { class: "pg-tools" }, [
          el("button", { type: "button", title: "Download PNG", onclick: () => downloadCanvas(canvas, pageNum) }, ["⬇"]),
        ]),
      ]);
      card.style.cursor = "pointer";
      card.addEventListener("click", (e) => { if (!e.target.closest("button")) downloadCanvas(canvas, pageNum); });
      return card;
    }

    async function downloadCanvas(thumbCanvas, pageNum) {
      // Re-render at higher resolution for a crisp export.
      try {
        const hi = await renderPage(doc, pageNum, 1400);
        hi.toBlob((blob) => downloadBlob(blob, `${baseName}-p${pageNum}.png`, "image/png"), "image/png");
      } catch {
        thumbCanvas.toBlob((blob) => downloadBlob(blob, `${baseName}-p${pageNum}.png`, "image/png"), "image/png");
      }
    }

    panel.append(dz, grid);
  },
};
