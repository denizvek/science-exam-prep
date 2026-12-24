// Checks the literature course: lessons, pictures, questions, and that the automatic check of the open questions works
// (every model answer passes all 3 checks; an empty or off-topic answer does not). node content/lit-g7/tools/check.mjs
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url), here = path.dirname(new URL(import.meta.url).pathname);
const S = require("../story.js"), I = require("../art.js"), L = require("../lit-g7.js")(S, I);
const html = fs.readFileSync(path.resolve(here, "../../../index.html"), "utf8");
const a = html.indexOf("const hNorm=x=>"), b = html.indexOf("const HTIP=");   // the app's own check
const { hAuto } = new Function("HPAS", html.slice(a, b) + "\nreturn {hAuto}")(L.HPAS);
let bad = 0; const err = (...m) => { bad++; console.log("✗", ...m) };
/* lessons */
const les = new Set();
for (const w of L.WORLDS) { if (!I[w.art]) err("world art", w.id);
  for (const l of w.lessons) { if (les.has(l.id)) err("lesson id twice", l.id); les.add(l.id);
    for (const k of [l.img, l.img2]) if (k && !I[k]) err("picture", l.id, k);
    for (const p of [l.pass, ...(l.passAll || [])]) if (p && !S[p]) err("passage", l.id, p);
    if (l.check.o.length !== 4 || new Set(l.check.o).size !== 4) err("check options", l.id); }
  if (!L.CARDS[w.id]) err("cards", w.id); if (!L.LIKE.FILL[w.id]) err("fill", w.id); }
/* questions */
const seen = new Set();
for (const q of [...L.QB, ...L.QB2]) { if (seen.has(q.q)) err("question twice", q.q); seen.add(q.q);
  if (!les.has(q.les)) err("lesson of question", q.id); if (!q.tf && (q.o.length !== 4 || new Set(q.o).size !== 4)) err("options", q.id, q.q); if (!q.e) err("no explanation", q.id);
  if (q.o.some(o => /[?!]״/.test(o))) err("an option ends with ?״ or !״ – the inline script adds a word joiner there, and the answer would differ from duel_key", q.id); }
/* classroom exercises */
for (const [k, f] of Object.entries(L.LIKE.FILL)) { if (new Set(f.bank).size !== f.bank.length) err("bank twice", k); for (const [, w] of f.items) if (!f.bank.includes(w)) err("fill word not in bank", k, w); }
/* open questions */
const opens = [...L.OPEN, ...L.EXAMS.flatMap(e => e.s.questions.filter(q => q.type === "open"))], ids = new Set();
for (const q of opens) { if (ids.has(q.id)) err("open id twice", q.id); ids.add(q.id);
  if (q.rubric.length !== 3 || q.keys.length !== 3) err("rubric", q.id); if (q.tip && !les.has(q.tip)) err("tip lesson", q.id);
  const r = hAuto(q, q.model); if (!r.every(Boolean)) err("model answer fails", q.id, JSON.stringify(r));
  for (const t of ["אני לא יודע מה לכתוב פה", "זה סיפור יפה מאוד ונהניתי לקרוא"]) if (hAuto(q, t).filter(Boolean).length > (q.id === "lo-11" || q.id === "le1-11" ? 1 : 0)) err("an empty answer passes", q.id, JSON.stringify(hAuto(q, t))); }
/* what a child may write: [question, answer, expected] */
const T = JSON.parse(fs.readFileSync(path.join(here, "answers.json"), "utf8"));
for (const [id, t, want] of T) { const q = opens.find(x => x.id === id), r = hAuto(q, t).map(x => x ? 1 : 0).join(""); if (r !== want) err("child answer", id, "got", r, "want", want, "|", t); }
/* exams */
for (const e of L.EXAMS) for (const q of e.s.questions) { if (!L.dims[q.dim]) err("dim", q.id); for (const p of q.p || []) if (!L.HPAS[p]) err("passage", q.id);
  if (q.type === "cloze") { const n = (q.text.match(/\{\d+\}/g) || []).length; if (n !== q.blanks.length) err("blanks", q.id); for (const x of q.blanks) if (new Set(x).size !== x.length) err("blank twice", q.id); }
  if (q.type === "multi" && (q.k < 1 || q.o.length <= q.k)) err("multi", q.id); }
console.log(`${L.WORLDS.length} worlds, ${les.size} lessons, ${Object.values(L.CARDS).flat().length} cards, ${L.QB.length}+${L.QB2.length} questions, ${L.OPEN.length} open, ${L.EXAMS.length} exams, ${T.length} child answers – ${bad ? bad + " problems" : "all good ✓"}`);
process.exit(bad ? 1 : 0);
