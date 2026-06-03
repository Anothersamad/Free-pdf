import { el, icons, dropzone, downloadBlob, formatBytes, setMessage, clearMessage, stamp } from "../util.js";

export default {
  id: "merge",
  name: "Merge PDF",
  desc: "Combine several PDFs into one document. Drag to reorder before merging.",
  icon: icons.merge,
  render(panel) {
    const files = []; // {file}
    const listEl = el("ul", { class: "file-list" });
    const btn = el("button", { class: "btn", type: "button", disabled: "" }, ["Merge PDFs"]);

    const refresh = () => {
      listEl.innerHTML = "";
      files.forEach((entry, i) => listEl.appendChild(rowFor(entry, i)));
      btn.disabled = files.length < 2;
    };

    function rowFor(entry, index) {
      const row = el("li", { class: "file-row", draggable: "true", dataset: { index } }, [
        el("span", { class: "grip", title: "Drag to reorder", text: "⋮⋮" }),
        el("div", { class: "fi" }, [
          el("strong", { text: entry.file.name }),
          el("small", { text: formatBytes(entry.file.size) }),
        ]),
        el("div", { class: "row-btns" }, [
          el("button", { class: "icon-btn", title: "Move up", type: "button", disabled: index === 0 ? "" : null,
            onclick: () => { swap(index, index - 1); } }, ["↑"]),
          el("button", { class: "icon-btn", title: "Move down", type: "button", disabled: index === files.length - 1 ? "" : null,
            onclick: () => { swap(index, index + 1); } }, ["↓"]),
          el("button", { class: "icon-btn", title: "Remove", type: "button",
            onclick: () => { files.splice(index, 1); refresh(); } }, ["✕"]),
        ]),
      ]);
      // native drag reorder
      row.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", index); row.classList.add("dragging"); });
      row.addEventListener("dragend", () => row.classList.remove("dragging"));
      row.addEventListener("dragover", (e) => e.preventDefault());
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        const from = Number(e.dataTransfer.getData("text/plain"));
        if (!Number.isNaN(from)) move(from, index);
      });
      return row;
    }

    function swap(a, b) {
      if (b < 0 || b >= files.length) return;
      [files[a], files[b]] = [files[b], files[a]];
      refresh();
    }
    function move(from, to) {
      const [item] = files.splice(from, 1);
      files.splice(to, 0, item);
      refresh();
    }

    const dz = dropzone({
      accept: "application/pdf,.pdf",
      multiple: true,
      label: "Choose PDF files or drag & drop",
      hint: "Add 2 or more PDFs",
      onFiles: (picked) => {
        for (const f of picked) {
          if (f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")) files.push({ file: f });
        }
        clearMessage(panel);
        refresh();
      },
    });

    btn.addEventListener("click", async () => {
      btn.disabled = true;
      const original = btn.textContent;
      btn.innerHTML = '<span class="spinner"></span> Merging…';
      try {
        const { PDFDocument } = window.PDFLib;
        const out = await PDFDocument.create();
        let totalPages = 0;
        for (const { file } of files) {
          const bytes = await file.arrayBuffer();
          const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const pages = await out.copyPages(src, src.getPageIndices());
          pages.forEach((p) => out.addPage(p));
          totalPages += pages.length;
        }
        const merged = await out.save();
        const blob = downloadBlob(merged, stamp("merged"));
        setMessage(panel, "", "ok", {
          node: el("span", {}, [
            `Merged ${files.length} files (${totalPages} pages) into ${formatBytes(blob.size)}. `,
            el("span", { text: "Download started." }),
          ]),
        });
      } catch (err) {
        console.error(err);
        setMessage(panel, `Could not merge: ${err.message}`, "err");
      } finally {
        btn.disabled = files.length < 2;
        btn.textContent = original;
      }
    });

    panel.append(dz, listEl, el("div", { class: "actions" }, [btn]));
  },
};
