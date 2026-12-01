// Copies dist/hebrew-g5.js into index.html, between /* HEBREW_G5:START */ and /* HEBREW_G5:END */.
// Content edits: edit src/ → node content/hebrew-g5/tools/build.mjs → node content/hebrew-g5/tools/inline-hebrew.mjs
import fs from "node:fs"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
const dist = fs.readFileSync(path.join(here, "..", "dist", "hebrew-g5.js"), "utf8")
  .replace(/\nif \(typeof module !== "undefined"\) module\.exports = HEBREW_G5;\n?$/, "\n")
  .replace(/<\/script/gi, "<\\/script");
const file = path.resolve(here, "..", "..", "..", "index.html");
const html = fs.readFileSync(file, "utf8");
const A = "/* HEBREW_G5:START */", B = "/* HEBREW_G5:END */";
const i = html.indexOf(A), j = html.indexOf(B);
if (i < 0 || j < i) { console.error("markers not found in index.html"); process.exit(1); }
fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + dist + html.slice(j));
console.log(`inlined ${dist.length} chars into ${path.relative(process.cwd(), file)}`);
