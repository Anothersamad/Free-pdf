// Lightweight, dependency-free repo validation used by CI.
// 1. Ensures required files exist (incl. vendored libraries).
// 2. Syntax-checks every project JS file with the Node parser.
// 3. Sanity-checks that index.html references the expected entry points.

import { readFile, stat } from "node:fs/promises";
import { readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, extname } from "node:path";

const root = new URL("..", import.meta.url).pathname;
let failures = 0;
const fail = (msg) => { console.error(`✗ ${msg}`); failures++; };
const ok = (msg) => console.log(`✓ ${msg}`);

const required = [
  "index.html",
  "css/styles.css",
  "js/app.js",
  "js/util.js",
  "js/render.js",
  "js/tools/merge.js",
  "js/tools/split.js",
  "js/tools/organize.js",
  "js/tools/rotate.js",
  "js/tools/compress.js",
  "js/tools/images-to-pdf.js",
  "js/tools/pdf-to-images.js",
  "js/vendor/pdf-lib.min.js",
  "js/vendor/pdf.min.js",
  "js/vendor/pdf.worker.min.js",
  "assets/favicon.svg",
  "README.md",
  "LICENSE",
];

for (const rel of required) {
  try {
    const s = await stat(join(root, rel));
    if (s.size === 0) fail(`${rel} is empty`);
  } catch {
    fail(`missing required file: ${rel}`);
  }
}
if (!failures) ok(`all ${required.length} required files present`);

// Recursively collect project JS (skip vendored bundles).
function collectJs(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === "vendor" || name === "node_modules") continue;
      out.push(...collectJs(full));
    } else if (extname(name) === ".js" || extname(name) === ".mjs") {
      out.push(full);
    }
  }
  return out;
}

for (const file of collectJs(join(root, "js")).concat(collectJs(join(root, "scripts")))) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
  } catch (e) {
    fail(`syntax error in ${file.replace(root, "")}: ${e.stderr?.toString().trim() || e.message}`);
  }
}
if (!failures) ok("all project JS files parse cleanly");

// index.html should load the vendored libs and the module entry point.
const html = await readFile(join(root, "index.html"), "utf8");
for (const needle of ["js/vendor/pdf-lib.min.js", "js/vendor/pdf.min.js", 'type="module" src="js/app.js"']) {
  if (!html.includes(needle)) fail(`index.html does not reference ${needle}`);
}
if (!failures) ok("index.html references all entry points");

if (failures) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll validation checks passed.");
