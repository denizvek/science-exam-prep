// Copies the course (tanakh-g7.js + the chapter files) into index.html, between /* TANAKH_G7:START */ and /* TANAKH_G7:END */.
// Edit the sources → node content/tanakh-g7/tools/check.mjs && node content/tanakh-g7/inline-tanakh-g7.mjs
import fs from "node:fs"; import path from "node:path"; import { source } from "./build.mjs";
const here = path.dirname(new URL(import.meta.url).pathname), file = path.resolve(here, "..", "..", "index.html");
const src = source().replace(/\nif\(typeof module!=="undefined"\)module\.exports=TANAKH_G7;\n?$/, "\n").replace(/<\/script/gi, "<\\/script");
let html = fs.readFileSync(file, "utf8"); const A = "/* TANAKH_G7:START */", B = "/* TANAKH_G7:END */", P = "/* SCI_G7:END */";
if (!html.includes(A)) { const k = html.indexOf(P) + P.length; html = html.slice(0, k) + "\n" + A + "\n" + B + html.slice(k); }
const i = html.indexOf(A), j = html.indexOf(B); fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j)); console.log(`inlined ${src.length} chars`);
