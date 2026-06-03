import { el, icons, dropzone, downloadBlob, formatBytes, setMessage, clearMessage, stamp } from "../util.js";
import { loadDocument, renderPage } from "../render.js";

export default {
  id: "organize",
  name: "Organize Pages",
  desc: "Reorder pages by dragging, delete the ones you don't need, then save.",
  icon: icons.organize,
  render(panel) {
    // pages: [{ origIndex, rotation, deleted }]
    let pages = [];
    let srcBytes = null;
    let fileName = "document.pdf";
    const grid = el("div", { class: "thumbs" });
    const btn = el("button", { class: "btn", type: "button", disabled: "" }, ["Save PDF"]);

    const renderGrid = () => {
      grid.innerHTML = "";
      pages.forEach((p, i) => grid.appendChild(cardFor(p, i)));
      btn.disabled = pages.every((p) => p.deleted) || pages.length === 0;
    };

    function cardFor(p, index) {
      const card = el("div", { class: `thumb${p.deleted ? " deleted" : ""}`, draggable: "true", dataset: { index } }, [
        p.canvas,
        el("span", { class: "pg-label", text: `${index + 1}` }),
        el("div", { class: "pg-tools" }, [
          el("button", { type: "button", title: p.deleted ? "Restore" : "Delete page",
            onclick: () => { p.deleted = !p.deleted; renderGrid(); } }, [p.deleted ? "↺" : "🗑"]),
        ]),
      ]);
      if (p.deleted) return card;
      card.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", index); card.classList.add("dragging"); });
      card.addEventListener("dragend", () => card.classList.remove("dragging"));
      card.addEventListener("dragover", (e) => { e.preventDefault(); card.classList.add("drop-target"); });
      card.addEventListener("dragleave", () => card.classList.remove("drop-target"));
      card.addEventListener("drop", (e) => {
        e.preventDefault();
        card.classList.remove("drop-target");
        const from = Number(e.dataTransfer.getData("text/plain"));
        if (Number.isNaN(from) || from === index) return;
        const [m] = pages.splice(from, 1);
        pages.splice(index, 0, m);
        renderGrid();
      });
      return card;
    }

    const dz = dropzone({
      accept: "application/pdf,.pdf",
      multiple: false,
      label: "Choose a PDF or drag & drop",
      hint: "One PDF file",
      onFiles: async (picked) => {
        clearMessage(panel);
        const file = picked[0];
        fileName = file.name;
        grid.innerHTML = "";
        setMessage(panel, "Rendering pages…", "info");
        try {
          srcBytes = await file.arrayBuffer();
          const doc = await loadDocument(srcBytes.slice(0));
          pages = [];
          for (let n = 1; n <= doc.numPages; n++) {
            const canvas = await renderPage(doc, n, 160);
            pages.push({ origIndex: n - 1, deleted: false, canvas });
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
      btn.innerHTML = '<span class="spinner"></span> Saving…';
      try {
        const { PDFDocument } = window.PDFLib;
        const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
        const out = await PDFDocument.create();
        const keep = pages.filter((p) => !p.deleted);
        const copied = await out.copyPages(src, keep.map((p) => p.origIndex));
        copied.forEach((pg) => out.addPage(pg));
        const bytes = await out.save();
        const blob = downloadBlob(bytes, stamp("organized"));
        setMessage(panel, `Saved ${keep.length} page(s), ${formatBytes(blob.size)}. Download started.`, "ok");
      } catch (err) {
        console.error(err);
        setMessage(panel, `Could not save: ${err.message}`, "err");
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    });

    panel.append(dz, el("p", { class: "hint", text: "Drag thumbnails to reorder · use the trash icon to remove pages." }), grid, el("div", { class: "actions" }, [btn]));
  },
};
