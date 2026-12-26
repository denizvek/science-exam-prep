// Copies verbal.txt (as G6_VERBAL) and gifted-g6.js into index.html, between /* GIFTED_G6:START */ and /* GIFTED_G6:END */.
// Edit content/gifted-g6/*, then: node content/gifted-g6/check.mjs && node content/gifted-g6/inline-gifted-g6.mjs
import fs from "node:fs"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname), rd = f => fs.readFileSync(path.join(here, f), "utf8");
const verbal = rd("verbal.txt").split("\n").filter(l => l.trim() && !/^# /.test(l)).map(l => l.replace(/^(## \w+).*/, "$1")).join("\n");
if (/[`\\]|\$\{/.test(verbal)) throw new Error("verbal.txt: no backticks or backslashes");
const src = "const G6_VERBAL=`" + verbal + "`;\n" + rd("gifted-g6.js").replace(/\nif\(typeof module!=="undefined"\)module\.exports=GIFTED_G6;\n?$/, "\n").replace(/<\/script/gi, "<\\/script");
const file = path.resolve(here, "..", "..", "index.html"), html = fs.readFileSync(file, "utf8");
const A = "/* GIFTED_G6:START */", B = "/* GIFTED_G6:END */", i = html.indexOf(A), j = html.indexOf(B);
if (i < 0 || j < i) { console.error("markers not found in index.html"); process.exit(1); }
fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j));
console.log(`inlined ${src.length} chars`);
