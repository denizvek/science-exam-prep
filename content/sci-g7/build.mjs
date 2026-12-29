// Puts the four topic files into sci-g7.js and returns the source (used by the check and the inline script).
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const here = path.dirname(new URL(import.meta.url).pathname), rd = f => fs.readFileSync(path.join(here, f), "utf8");
export function source() {
  const S = "/*TOPICS*//*TOPICS*/", topics = ["particles.js", "matter.js", "heat.js", "states.js"].map(f => rd(f).trim().replace(/^\/\*[\s\S]*?\*\/\s*/, "")).join(",\n");
  const src = rd("sci-g7.js"); if (!src.includes(S)) throw new Error("TOPICS slot not found");
  return src.replace(S, () => topics);
}
export function data() { const m = { exports: {} }; vm.runInNewContext(source(), { module: m, console }); return m.exports; }
