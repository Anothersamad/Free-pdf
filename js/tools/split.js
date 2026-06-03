import { el, icons, dropzone, downloadBlob, formatBytes, setMessage, clearMessage, stamp } from "../util.js";

/** Parse a page-range string like "1-3, 5, 8-10" into a 0-based index list. */
export function parseRanges(input, pageCount) {
  const result = [];
  const parts = String(input).split(",").map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      let a = parseInt(m[1], 10);
      let b = parseInt(m[2], 10);
      if (a > b) [a, b] = [b, a];
      for (let i = a; i <= b; i++) if (i >= 1 && i <= pageCount) result.push(i - 1);
    } else if (/^\d+$/.test(part)) {
      const n = parseInt(part, 10);
      if (n >= 1 && n <= pageCount) result.push(n - 1);
    } else {
      throw new Error(`Invalid range: "${part}"`);
    }
  }
  if (!result.length) throw new Error("No valid pages selected.");
  return result;
}

export default {
  id: "split",
  name: "Split / Extract",
  desc: "Pull specific pages or page ranges out of a PDF into a new file.",
  icon: icons.split,
  render(panel) {
    let current = null; // {file, doc, pageCount}

    const info = el("p", { class: "hint" });
    const rangeInput = el("input", { type: "text", placeholder: "e.g. 1-3, 5, 8-10", disabled: "" });
    const btn = el("button", { class: "btn", type: "button", disabled: "" }, ["Extract pages"]);

    const controls = el("div", { class: "controls" }, [
      el("div", { class: "field" }, [
        el("label", { text: "Pages to keep" }),
        rangeInput,
        el("span", { class: "hint", text: "Comma-separated pages and ranges. Order is preserved." }),
      ]),
    ]);

    const dz = dropzone({
      accept: "application/pdf,.pdf",
      multiple: false,
      label: "Choose a PDF or drag & drop",
      hint: "One PDF file",
      onFiles: async (picked) => {
        clearMessage(panel);
        const file = picked[0];
        try {
          const { PDFDocument } = window.PDFLib;
          const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
          current = { file, doc, pageCount: doc.getPageCount() };
          info.textContent = `${file.name} — ${current.pageCount} pages (${formatBytes(file.size)})`;
          rangeInput.disabled = false;
          rangeInput.value = `1-${current.pageCount}`;
          btn.disabled = false;
        } catch (err) {
          current = null;
          setMessage(panel, `Could not open PDF: ${err.message}`, "err");
        }
      },
    });

    btn.addEventListener("click", async () => {
      if (!current) return;
      btn.disabled = true;
      const original = btn.textContent;
      btn.innerHTML = '<span class="spinner"></span> Extracting…';
      try {
        const { PDFDocument } = window.PDFLib;
        const indices = parseRanges(rangeInput.value, current.pageCount);
        const out = await PDFDocument.create();
        const pages = await out.copyPages(current.doc, indices);
        pages.forEach((p) => out.addPage(p));
        const bytes = await out.save();
        downloadBlob(bytes, stamp("extracted"));
        setMessage(panel, `Extracted ${indices.length} page(s). Download started.`, "ok");
      } catch (err) {
        console.error(err);
        setMessage(panel, err.message, "err");
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    });

    panel.append(dz, info, controls, el("div", { class: "actions" }, [btn]));
  },
};
