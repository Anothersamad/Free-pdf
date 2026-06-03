import { el, icons, dropzone, downloadBlob, formatBytes, setMessage, clearMessage, stamp } from "../util.js";
import { loadDocument, renderPage } from "../render.js";

export default {
  id: "rotate",
  name: "Rotate PDF",
  desc: "Rotate every page or individual pages, then download the fixed PDF.",
  icon: icons.rotate,
  render(panel) {
    let pages = []; // {origIndex, delta(0/90/180/270), canvas, wrap}
    let srcBytes = null;
    const grid = el("div", { class: "thumbs" });
    const btn = el("button", { class: "btn", type: "button", disabled: "" }, ["Apply & download"]);

    const rotateAllBtn = el("button", { class: "btn btn-secondary", type: "button", disabled: "" }, ["Rotate all 90°"]);

    const apply = (p) => {
      p.canvas.style.transform = `rotate(${p.delta}deg)`;
    };

    const renderGrid = () => {
      grid.innerHTML = "";
      pages.forEach((p, i) => grid.appendChild(cardFor(p, i)));
      const has = pages.length > 0;
      btn.disabled = !has;
      rotateAllBtn.disabled = !has;
    };

    function cardFor(p, index) {
      apply(p);
      return el("div", { class: "thumb" }, [
        p.canvas,
        el("span", { class: "pg-label", text: `${index + 1} · ${p.delta}°` }),
        el("div", { class: "pg-tools" }, [
          el("button", { type: "button", title: "Rotate left", onclick: () => { p.delta = (p.delta + 270) % 360; renderGrid(); } }, ["⟲"]),
          el("button", { type: "button", title: "Rotate right", onclick: () => { p.delta = (p.delta + 90) % 360; renderGrid(); } }, ["⟳"]),
        ]),
      ]);
    }

    rotateAllBtn.addEventListener("click", () => {
      pages.forEach((p) => { p.delta = (p.delta + 90) % 360; });
      renderGrid();
    });

    const dz = dropzone({
      accept: "application/pdf,.pdf",
      multiple: false,
      label: "Choose a PDF or drag & drop",
      hint: "One PDF file",
      onFiles: async (picked) => {
        clearMessage(panel);
        const file = picked[0];
        setMessage(panel, "Rendering pages…", "info");
        try {
          srcBytes = await file.arrayBuffer();
          const doc = await loadDocument(srcBytes.slice(0));
          pages = [];
          for (let n = 1; n <= doc.numPages; n++) {
            const canvas = await renderPage(doc, n, 160);
            pages.push({ origIndex: n - 1, delta: 0, canvas });
          }
          clearMessage(panel);
          renderGrid();
        } catch (err) {
          console.error(err);
          setMessage(panel, `Could not open PDF: ${err.message}`, "err");
        }
      },
    });

    btn.addEventListener("click", async () => {
      if (!srcBytes) return;
      btn.disabled = true;
      const original = btn.textContent;
      btn.innerHTML = '<span class="spinner"></span> Applying…';
      try {
        const { PDFDocument, degrees } = window.PDFLib;
        const doc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
        const docPages = doc.getPages();
        pages.forEach((p) => {
          if (p.delta % 360 === 0) return;
          const page = docPages[p.origIndex];
          const current = page.getRotation().angle || 0;
          page.setRotation(degrees((current + p.delta) % 360));
        });
        const bytes = await doc.save();
        const blob = downloadBlob(bytes, stamp("rotated"));
        setMessage(panel, `Rotation applied (${formatBytes(blob.size)}). Download started.`, "ok");
      } catch (err) {
        console.error(err);
        setMessage(panel, `Could not rotate: ${err.message}`, "err");
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    });

    panel.append(dz, el("div", { class: "actions" }, [rotateAllBtn]), grid, el("div", { class: "actions" }, [btn]));
  },
};
