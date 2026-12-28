// Copies the course (sci2-g5.js + plastic.js, man.js, env.js) into index.html, between /* SCI2_G5:START */ and /* SCI2_G5:END */.
// Edit the sources → node content/sci2-g5/tools/check.mjs && node content/sci2-g5/inline-sci2-g5.mjs
import fs from "node:fs"; import path from "node:path"; import { source } from "./build.mjs";
const here = path.dirname(new URL(import.meta.url).pathname), file = path.resolve(here, "..", "..", "index.html");
const src = source().replace(/\nif\(typeof module!=="undefined"\)module\.exports=SCI2_G5;\n?$/, "\n").replace(/<\/script/gi, "<\\/script");
let html = fs.readFileSync(file, "utf8"); const A = "/* SCI2_G5:START */", B = "/* SCI2_G5:END */", P = "/* GEO_G5:END */";
if (!html.includes(A)) { const k = html.indexOf(P) + P.length; html = html.slice(0, k) + "\n" + A + "\n" + B + html.slice(k); }
const i = html.indexOf(A), j = html.indexOf(B); fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j)); console.log(`inlined ${src.length} chars`);
