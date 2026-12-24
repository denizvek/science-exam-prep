// Copies the literature course (story.js, art.js, lit-g7.js) into index.html, between /* LIT_G7:START */ and /* LIT_G7:END */.
// Edit content/lit-g7/*.js → node content/lit-g7/tools/check.mjs → node content/lit-g7/inline-lit-g7.mjs
import fs from "node:fs"; import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname), rd = f => fs.readFileSync(path.join(here, f), "utf8");
const wrap = f => `(()=>{const module={};\n${rd(f).trim()}\nreturn module.exports})()`;
const src = `const LIT_G7=${wrap("lit-g7.js")}(${wrap("story.js")},${wrap("art.js")});\nif(typeof ILL!=="undefined")Object.assign(ILL,LIT_G7.ILL);\n`.replace(/<\/script/gi, "<\\/script")
  .replace(/([?!])״/g, "$1\\u2060״");   // word joiner: a closing ״ after ? or ! never starts the next line
const file = path.resolve(here, "..", "..", "index.html"); let html = fs.readFileSync(file, "utf8");
const A = "/* LIT_G7:START */", B = "/* LIT_G7:END */";
if (!html.includes(A)) { const k = html.indexOf("/* GEO_G5:END */") + "/* GEO_G5:END */".length; html = html.slice(0, k) + "\n" + A + "\n" + B + html.slice(k); }
const i = html.indexOf(A), j = html.indexOf(B);
fs.writeFileSync(file, html.slice(0, i + A.length) + "\n" + src + html.slice(j));
console.log(`inlined ${src.length} chars`);
