// Checks the course: every question has one right answer among different options, an explanation and a hint that does not give the answer;
// no question appears twice; the typed form fits the answer. node content/gifted-g6/check.mjs
import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const here = path.dirname(new URL(import.meta.url).pathname);
globalThis.G6_VERBAL = fs.readFileSync(path.join(here, "verbal.txt"), "utf8");
const G = createRequire(import.meta.url)("./gifted-g6.js"); G.init();
const bad = [], seen = new Map(), all = [];
G.days.forEach(d => { if (!d.title || d.learn.length !== 3 || d.list.length !== 12) bad.push("day " + d.day); d.list.forEach(({ q }) => all.push([q.id, q])); d.learn.forEach((x, k) => all.push([`example ${d.day}/${k + 1}`, { ...x, e: x.how.join(" ") }])) });
Object.entries(G.exams).forEach(([k, e]) => { if (e.questions.length !== 24) bad.push(k); e.questions.forEach(q => { if (q.inp) bad.push(q.id + " typed in a simulation"); all.push([q.id, q]) }) });
for (const [id, q] of all) {
  const no = t => bad.push(`${id} (${q.topic}): ${t}`), key = q.topic + (q.x || q.svg || "") + (q.topic === "wodd" ? [...q.o].sort() : "") + (["word", "rate", "speed"].includes(q.topic) ? q.q : "");
  if (seen.has(key)) no("same as " + seen.get(key)); seen.set(key, id);
  if (new Set(q.o).size !== q.o.length || q.o.length < 4 || q.o.length > 6) no("options " + q.o);
  if (q.o.filter(o => o === q.right).length !== 1) no("right answer");
  if (q.os && new Set(q.os).size !== q.os.length) no("two drawings are the same");
  if (!q.e || /undefined|NaN|null/.test([q.q, q.x, q.e, q.hint, q.svg, ...q.o].join())) no("text");
  if (!q.os && q.hint && q.right.length > 3 && q.hint.includes(q.right)) no("the hint gives the answer");
  if (q.inp && q.inp.k === "n" && String(q.inp.a).replace("-", "−") !== q.right) no("typed " + q.inp.a);
}
for (const [t, L] of Object.entries(G.V)) L.forEach((l, i) => { if (l.length !== (t === "nonsense" ? 7 : 6) || !l.at(-1).includes(" // ")) bad.push(`${t} ${i + 1}: format`); if (G.used[t] !== L.length) bad.push(`${t}: ${L.length} written, ${G.used[t]} used`) });
for (const t of Object.keys(G.TITLES)) if (!G.L[t] || !G.HINT[t] || !G.L[t].ex.steps.length) bad.push("lesson " + t);
console.log(`${G.days.length} days, ${G.days.length * 12} daily questions, ${G.days.length * 3} examples, ${Object.keys(G.exams).length} simulations × 24 – ${all.length} questions`);
console.log(bad.length ? "✗ " + [...new Set(bad)].join("\n  ") : "✓"); process.exit(bad.length ? 1 : 0);
