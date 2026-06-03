import { el, icons, dropzone, downloadBlob, formatBytes, setMessage, clearMessage, stamp } from "../util.js";

export default {
  id: "images-to-pdf",
  name: "Images to PDF",
  desc: "Turn JPG and PNG images into a single PDF. Drag to reorder pages.",
  icon: icons.image,
  render(panel) {
    const items = []; // {file, url}
    const grid = el("div", { class: "thumbs" });
    const btn = el("button", { class: "btn", type: "button", disabled: "" }, ["Create PDF"]);

    const pageSizeSel = el("select", {}, [
      el("option", { value: "fit", text: "Fit page to each image" }),
      el("option", { value: "a4", text: "A4 (portrait)" }),
      el("option", { value: "letter", text: "Letter (portrait)" }),
    ]);
    const controls = el("div", { class: "controls" }, [
      el("div", { class: "field" }, [el("label", { text: "Page size" }), pageSizeSel]),
    ]);

    const refresh = () => {
      grid.innerHTML = "";
      items.forEach((it, i) => grid.appendChild(thumbFor(it, i)));
      btn.disabled = items.length === 0;
    };

    function thumbFor(it, index) {
      const card = el("div", { class: "thumb", draggable: "true", dataset: { index } }, [
        el("img", { src: it.url, alt: it.file.name }),
        el("span", { class: "pg-label", text: String(index + 1) }),
        el("div", { class: "pg-tools" }, [
          el("button", { type: "button", title: "Remove", onclick: () => { items.splice(index, 1); refresh(); } }, ["✕"]),
        ]),
      ]);
      card.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", index); card.classList.add("dragging"); });
      card.addEventListener("dragend", () => card.classList.remove("dragging"));
      card.addEventListener("dragover", (e) => { e.preventDefault(); card.classList.add("drop-target"); });
      card.addEventListener("dragleave", () => card.classList.remove("drop-target"));
      card.addEventListener("drop", (e) => {
        e.preventDefault();
        card.classList.remove("drop-target");
        const from = Number(e.dataTransfer.getData("text/plain"));
        if (Number.isNaN(from) || from === index) return;
        const [m] = items.splice(from, 1);
        items.splice(index, 0, m);
        refresh();
      });
      return card;
    }

    const dz = dropzone({
      accept: "image/png,image/jpeg,.png,.jpg,.jpeg",
      multiple: true,
      label: "Choose images or drag & drop",
      hint: "JPG and PNG supported",
      onFiles: (picked) => {
        clearMessage(panel);
        for (const f of picked) {
          if (/image\/(png|jpe?g)/.test(f.type) || /\.(png|jpe?g)$/i.test(f.name)) {
            items.push({ file: f, url: URL.createObjectURL(f) });
          }
        }
        refresh();
      },
    });

    btn.addEventListener("click", async () => {
      btn.disabled = true;
      const original = btn.textContent;
      btn.innerHTML = '<span class="spinner"></span> Building…';
      try {
        const { PDFDocument } = window.PDFLib;
        const pdf = await PDFDocument.create();
        const SIZES = { a4: [595.28, 841.89], letter: [612, 792] };
        for (const it of items) {
          const bytes = await it.file.arrayBuffer();
          const isPng = /png/.test(it.file.type) || /\.png$/i.test(it.file.name);
          const img = isPng ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
          const mode = pageSizeSel.value;
          if (mode === "fit") {
            const page = pdf.addPage([img.width, img.height]);
            page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
          } else {
            const [pw, ph] = SIZES[mode];
            const page = pdf.addPage([pw, ph]);
            const margin = 24;
            const scale = Math.min((pw - margin * 2) / img.width, (ph - margin * 2) / img.height);
            const w = img.width * scale;
            const h = img.height * scale;
            page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
          }
        }
        const out = await pdf.save();
        const blob = downloadBlob(out, stamp("images"));
        setMessage(panel, `Created a ${items.length}-page PDF (${formatBytes(blob.size)}). Download started.`, "ok");
      } catch (err) {
        console.error(err);
        setMessage(panel, `Could not create PDF: ${err.message}`, "err");
      } finally {
        btn.disabled = items.length === 0;
        btn.textContent = original;
      }
    });

    panel.append(dz, controls, grid, el("div", { class: "actions" }, [btn]));
  },
};
