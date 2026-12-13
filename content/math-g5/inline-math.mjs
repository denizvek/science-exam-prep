// Copies math-g5.js into index.html, between /* MATH_G5:START */ and /* MATH_G5:END */.
// Edit content/math-g5/math-g5.js → node content/math-g5/inline-math.mjs
import fs from "node:fs"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
const src = fs.readFileSync(path.join(here, "math-g5.js"), "utf8").replace(/\nif\(typeof module!=="undefined"\)module\.exports=MATH_G5;\n?$/, "\n").replace(/<\/script/gi, "<\\/script");
const file = path.resolve(here, "..", "..", "index.html"), html = fs.readFileSync(file, "utf8");
const A = "/* MATH_G5:START */", B = "/* MATH_G5:END */", i = html.indexOf(A), j = html.indexOf(B);
if (i < 0 || j < i) { console.error("markers not found in index.html"); process.exit(1); }
fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j));
console.log(`inlined ${src.length} chars`);
