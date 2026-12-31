// Puts the four chapter files and the verses into tanakh-g7.js and returns the source (used by the check and the inline script).
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const here = path.dirname(new URL(import.meta.url).pathname), rd = f => fs.readFileSync(path.join(here, f), "utf8"), body = f => rd(f).trim().replace(/^\/\*[\s\S]*?\*\/\s*/, "");
export function source() {
  let src = rd("tanakh-g7.js");
  for (const [slot, txt] of [["/*TOPICS*//*TOPICS*/", ["ch1.js", "ch2.js", "ch3.js", "ch4.js"].map(body).join(",\n")], ["/*TEXT*/{}/*TEXT*/", body("text.js")]]) { if (!src.includes(slot)) throw new Error("slot not found " + slot); src = src.replace(slot, () => txt); }
  return src;
}
export function data() { const m = { exports: {} }; vm.runInNewContext(source(), { module: m, console }); return m.exports; }
