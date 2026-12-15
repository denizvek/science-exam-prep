// Copies math-g6.js into index.html, between /* MATH_G6:START */ and /* MATH_G6:END */.
// Edit content/math-g6/math-g6.js → node content/math-g6/inline-math-g6.mjs
import fs from "node:fs"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
const src = fs.readFileSync(path.join(here, "math-g6.js"), "utf8").replace(/\nif\(typeof module!=="undefined"\)module\.exports=MATH_G6;\n?$/, "\n").replace(/<\/script/gi, "<\\/script");
const file = path.resolve(here, "..", "..", "index.html"), html = fs.readFileSync(file, "utf8");
const A = "/* MATH_G6:START */", B = "/* MATH_G6:END */", i = html.indexOf(A), j = html.indexOf(B);
if (i < 0 || j < i) { console.error("markers not found in index.html"); process.exit(1); }
fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j));
console.log(`inlined ${src.length} chars`);
