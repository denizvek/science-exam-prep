// Copies geo-g5.js (with the maps of maps.json) into index.html, between /* GEO_G5:START */ and /* GEO_G5:END */.
// Maps: NODE_PATH=<dir with world-atlas, topojson-client, topojson-simplify, d3-geo> node content/geo-g5/tools/build-maps.mjs
// Edit content/geo-g5/geo-g5.js → node content/geo-g5/inline-geo-g5.mjs
import fs from "node:fs"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
const maps = fs.readFileSync(path.join(here, "maps.json"), "utf8").trim();
let src = fs.readFileSync(path.join(here, "geo-g5.js"), "utf8").replace(/\nif\(typeof module!=="undefined"\)module\.exports=GEO_G5;\n?$/, "\n");
if (!src.includes("/*MAPS*/{}/*MAPS*/")) { console.error("MAPS slot not found"); process.exit(1); }
src = src.replace("/*MAPS*/{}/*MAPS*/", () => maps).replace(/<\/script/gi, "<\\/script");
const file = path.resolve(here, "..", "..", "index.html"); let html = fs.readFileSync(file, "utf8");
const A = "/* GEO_G5:START */", B = "/* GEO_G5:END */";
if (!html.includes(A)) { const k = html.indexOf("/* MATH_G2:END */") + "/* MATH_G2:END */".length; html = html.slice(0, k) + "\n" + A + "\n" + B + html.slice(k); }
const i = html.indexOf(A), j = html.indexOf(B);
fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j));
console.log(`inlined ${src.length} chars`);
