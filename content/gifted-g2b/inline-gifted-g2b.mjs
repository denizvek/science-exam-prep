// Copies gifted-g2b.js into index.html, between /* GIFTED_G2B:START */ and /* GIFTED_G2B:END */.
// Edit content/gifted-g2b/gifted-g2b.js (the public stub of the locked course) → node content/gifted-g2b/inline-gifted-g2b.mjs
import fs from "node:fs"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
const src = fs.readFileSync(path.join(here, "gifted-g2b.js"), "utf8").replace(/\nif\(typeof module!=="undefined"\)module\.exports=GIFTED_G2B;\n?$/, "\n").replace(/<\/script/gi, "<\\/script");
const file = path.resolve(here, "..", "..", "index.html"), html = fs.readFileSync(file, "utf8");
const A = "/* GIFTED_G2B:START */", B = "/* GIFTED_G2B:END */", i = html.indexOf(A), j = html.indexOf(B);
if (i < 0 || j < i) { console.error("markers not found in index.html"); process.exit(1); }
fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j));
console.log(`inlined ${src.length} chars`);
