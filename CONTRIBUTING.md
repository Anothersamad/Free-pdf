# Contributing to Free PDF

Thanks for your interest in improving Free PDF! This is a zero-build static site, so
getting started is quick.

## Getting started

```bash
git clone https://github.com/Anothersamad/Free-pdf.git
cd Free-pdf
npm start          # or: python3 -m http.server 8080
```

Open <http://localhost:8080> and start hacking. There is no bundler or transpiler — edit a
file and refresh the browser.

## Validate before committing

CI runs a small dependency-free check. Run it locally first:

```bash
npm run validate
```

It verifies that required files exist, that every project JS file parses, and that
`index.html` references the expected entry points.

## Adding a new tool

Each tool is a self-contained ES module in [`js/tools/`](js/tools) that exports a default
object:

```js
import { el, icons, dropzone, downloadBlob, setMessage } from "../util.js";

export default {
  id: "my-tool",                 // unique, URL-safe (used in #/tool/my-tool)
  name: "My Tool",
  desc: "Short description shown on the card and tool header.",
  icon: icons.merge,             // reuse an icon or add one to util.js `icons`
  render(panel) {
    // Build your UI inside `panel` (an empty <div>).
    // Use the helpers in util.js for dropzones, downloads and status messages.
  },
};
```

Then register it in [`js/app.js`](js/app.js):

```js
import myTool from "./tools/my-tool.js";
const TOOLS = [/* … */, myTool];
```

Add it to `scripts/validate.mjs`'s `required` list and the README tools table.

## Conventions

- Vanilla JS + ES modules. No frameworks, no build step.
- Keep all PDF processing **client-side** — never add an upload/server step.
- Prefer the shared helpers in `util.js` over re-implementing dropzones/downloads.
- Match the existing code style (small, focused functions; terse comments only where useful).

## Reporting bugs

Open an issue with steps to reproduce and, if possible, a sample PDF (with no sensitive
content). Because everything runs locally, browser/OS details are helpful.
