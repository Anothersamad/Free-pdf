// Thin wrapper around pdf.js for rendering page thumbnails to <canvas>.

let configured = false;
function pdfjs() {
  const lib = window.pdfjsLib;
  if (!lib) throw new Error("pdf.js failed to load");
  if (!configured) {
    lib.GlobalWorkerOptions.workerSrc = "js/vendor/pdf.worker.min.js";
    configured = true;
  }
  return lib;
}

/** Load a pdf.js document from bytes. Pass a *copy* of the ArrayBuffer if you reuse it elsewhere. */
export async function loadDocument(bytes) {
  const lib = pdfjs();
  return lib.getDocument({ data: bytes }).promise;
}

/** Render a single page to a canvas sized to fit maxWidth. Returns the canvas. */
export async function renderPage(pdfDoc, pageNumber, maxWidth = 180) {
  const page = await pdfDoc.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const scale = maxWidth / base.width;
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const ctx = canvas.getContext("2d");
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas;
}
