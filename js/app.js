import { el, toast } from "./util.js";
import merge from "./tools/merge.js";
import split from "./tools/split.js";
import imagesToPdf from "./tools/images-to-pdf.js";
import organize from "./tools/organize.js";
import rotate from "./tools/rotate.js";
import pdfToImages from "./tools/pdf-to-images.js";
import compress from "./tools/compress.js";

const TOOLS = [merge, split, organize, rotate, compress, imagesToPdf, pdfToImages];
const byId = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

const views = {
  home: document.getElementById("view-home"),
  tool: document.getElementById("view-tool"),
  about: document.getElementById("view-about"),
};

function buildGrid() {
  const grid = document.getElementById("tool-grid");
  grid.innerHTML = "";
  for (const tool of TOOLS) {
    const card = el("button", {
      class: "tool-card", type: "button", role: "listitem",
      "aria-label": tool.name,
      onclick: () => { location.hash = `#/tool/${tool.id}`; },
    }, [
      el("span", { class: "ti", html: tool.icon }),
      el("h3", { text: tool.name }),
      el("p", { text: tool.desc }),
    ]);
    grid.appendChild(card);
  }
}

function showView(name) {
  for (const [key, node] of Object.entries(views)) {
    node.hidden = key !== name;
  }
  window.scrollTo({ top: 0 });
}

function openTool(id) {
  const tool = byId[id];
  if (!tool) { location.hash = "#/"; return; }
  document.getElementById("tool-icon").innerHTML = tool.icon;
  document.getElementById("tool-title").textContent = tool.name;
  document.getElementById("tool-desc").textContent = tool.desc;
  const panel = document.getElementById("tool-panel");
  panel.innerHTML = "";
  try {
    tool.render(panel);
  } catch (err) {
    console.error(err);
    toast("Something went wrong loading this tool.", "err");
  }
  document.title = `${tool.name} — Free PDF`;
  showView("tool");
}

function router() {
  const hash = location.hash || "#/";
  const toolMatch = hash.match(/^#\/tool\/([\w-]+)$/);
  if (toolMatch) { openTool(toolMatch[1]); return; }
  if (hash === "#/about") { document.title = "About — Free PDF"; showView("about"); return; }
  document.title = "Free PDF — Private, In-Browser PDF Tools";
  showView("home");
}

// Delegate any [data-nav] buttons (e.g. back buttons).
document.addEventListener("click", (e) => {
  const nav = e.target.closest("[data-nav]");
  if (nav) { location.hash = nav.getAttribute("data-nav"); }
});

window.addEventListener("hashchange", router);

function checkLibs() {
  if (!window.PDFLib || !window.pdfjsLib) {
    toast("Failed to load PDF libraries. Check your connection and reload.", "err");
  }
}

buildGrid();
router();
checkLibs();
