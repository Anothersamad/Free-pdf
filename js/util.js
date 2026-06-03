// Shared helpers used by all tools.

/** Create an element with attributes/children. */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === "dataset") {
      Object.assign(node.dataset, v);
    } else {
      node.setAttribute(k, v);
    }
  }
  for (const child of [].concat(children)) {
    if (child == null) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
}

export function readAsArrayBuffer(file) {
  return file.arrayBuffer();
}

/** Trigger a browser download for a Blob or byte array. */
export function downloadBlob(data, filename, type = "application/pdf") {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const url = URL.createObjectURL(blob);
  const a = el("a", { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return blob;
}

let toastTimer;
export function toast(message, kind = "") {
  const node = document.getElementById("toast");
  if (!node) return;
  node.textContent = message;
  node.className = `toast ${kind}`.trim();
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 3200);
}

/** Inline SVG icons keyed by name. */
export const icons = {
  merge: '<svg viewBox="0 0 24 24"><path d="M8 6H5a2 2 0 0 0-2 2v3"/><path d="M16 6h3a2 2 0 0 1 2 2v3"/><path d="M3 13v3a2 2 0 0 0 2 2h6"/><path d="M21 13v3a2 2 0 0 1-2 2h-6"/><path d="M12 9v9"/><path d="m9 15 3 3 3-3"/></svg>',
  split: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6"/><path d="M10 20H4v-6"/><path d="m20 4-7 7"/><path d="m4 20 7-7"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.5-3.5a2 2 0 0 0-3 0L5 21"/></svg>',
  rotate: '<svg viewBox="0 0 24 24"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>',
  organize: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  topng: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><circle cx="10" cy="13" r="2"/><path d="m20 17-3-3-5 5"/></svg>',
  compress: '<svg viewBox="0 0 24 24"><path d="m21 8-4-4M3 16l4 4"/><path d="M21 3v5h-5M3 21v-5h5"/><path d="M8 12h8"/></svg>',
};

/** Build a drag-and-drop file picker. Returns {root, onfiles setter}. */
export function dropzone({ accept, multiple, label, hint, onFiles }) {
  const input = el("input", { type: "file", accept, multiple: multiple ? "" : null });
  const zone = el("label", { class: "dropzone", tabindex: "0", role: "button" }, [
    el("div", { class: "dz-icon", "aria-hidden": "true", text: "⬆" }),
    el("p", { text: label || "Click to choose files or drag & drop" }),
    el("small", { text: hint || "" }),
    input,
  ]);

  const handle = (files) => {
    const list = Array.from(files || []);
    if (list.length) onFiles(list);
    input.value = "";
  };
  input.addEventListener("change", () => handle(input.files));
  zone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); }
  });
  ["dragenter", "dragover"].forEach((ev) =>
    zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add("dragover"); }));
  ["dragleave", "drop"].forEach((ev) =>
    zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove("dragover"); }));
  zone.addEventListener("drop", (e) => handle(e.dataTransfer.files));
  return zone;
}

/** Show a status message inside a tool panel. */
export function setMessage(container, text, kind = "info", { node } = {}) {
  let msg = container.querySelector(".msg");
  if (!msg) {
    msg = el("div", { class: "msg" });
    container.appendChild(msg);
  }
  msg.className = `msg ${kind}`;
  msg.innerHTML = "";
  if (node) msg.appendChild(node);
  else msg.textContent = text;
  return msg;
}

export function clearMessage(container) {
  const msg = container.querySelector(".msg");
  if (msg) msg.remove();
}

/** A timestamped output filename. */
export function stamp(base, ext = "pdf") {
  return `${base}-${Date.now()}.${ext}`;
}
