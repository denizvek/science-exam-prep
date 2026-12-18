// Copies math-g2.js into index.html, between /* MATH_G2:START */ and /* MATH_G2:END */.
// Edit content/math-g2/math-g2.js → node content/math-g2/inline-math-g2.mjs
import fs from "node:fs"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
const src = fs.readFileSync(path.join(here, "math-g2.js"), "utf8").replace(/\nif\(typeof module!=="undefined"\)module\.exports=MATH_G2;\n?$/, "\n").replace(/<\/script/gi, "<\\/script");
const file = path.resolve(here, "..", "..", "index.html"), html = fs.readFileSync(file, "utf8");
const A = "/* MATH_G2:START */", B = "/* MATH_G2:END */", i = html.indexOf(A), j = html.indexOf(B);
if (i < 0 || j < i) { console.error("markers not found in index.html"); process.exit(1); }
fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j));
console.log(`inlined ${src.length} chars`);
