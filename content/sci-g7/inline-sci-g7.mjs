// Copies the course (sci-g7.js + the topic files) into index.html, between /* SCI_G7:START */ and /* SCI_G7:END */.
// Edit the sources → node content/sci-g7/tools/check.mjs && node content/sci-g7/inline-sci-g7.mjs
import fs from "node:fs"; import path from "node:path"; import { source } from "./build.mjs";
const here = path.dirname(new URL(import.meta.url).pathname), file = path.resolve(here, "..", "..", "index.html");
const src = source().replace(/\nif\(typeof module!=="undefined"\)module\.exports=SCI_G7;\n?$/, "\n").replace(/<\/script/gi, "<\\/script");
let html = fs.readFileSync(file, "utf8"); const A = "/* SCI_G7:START */", B = "/* SCI_G7:END */", P = "/* SCI2_G5:END */";
if (!html.includes(A)) { const k = html.indexOf(P) + P.length; html = html.slice(0, k) + "\n" + A + "\n" + B + html.slice(k); }
const i = html.indexOf(A), j = html.indexOf(B); fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j)); console.log(`inlined ${src.length} chars`);
