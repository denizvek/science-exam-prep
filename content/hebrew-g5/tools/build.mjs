// Builds hebrew-g5.js from src/ and validates the content.
import fs from "node:fs"; import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = p => JSON.parse(fs.readFileSync(path.join(root, "src", p), "utf8"));
const plan = src("plan.json");
const srcRaw = day => { const f = path.join(root, "src", "extra", `day${String(day).padStart(2, "0")}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}; };
const DIMS = Object.keys(plan.dims);
const errs = []; const err = m => errs.push(m);
const ids = new Set();
// automatic keyword check of open answers (src/keys.json), kept apart from the questions
const KEYS = fs.existsSync(path.join(root, "src", "keys.json")) ? src("keys.json") : {}; const keyUsed = new Set();
function checkQ(q, passIds, where) {
  if (ids.has(q.id)) err(`${where}: duplicate id ${q.id}`); ids.add(q.id);
  if (!DIMS.includes(q.dim)) err(`${q.id}: bad dim ${q.dim}`);
  q.p = q.p == null ? [] : Array.isArray(q.p) ? q.p : String(q.p).split(",").map(s => s.trim());
  q.p.forEach(p => { if (!passIds.has(p)) err(`${q.id}: unknown passage ${p}`) });
  if (q.type === "mc") {
    if (!Array.isArray(q.o) || q.o.length < 3) err(`${q.id}: needs >=3 options`);
    if (new Set(q.o).size !== q.o.length) err(`${q.id}: duplicate options`);
    if (!q.e) err(`${q.id}: missing explanation`);
    q.a = 0; // the correct option is written first; the app shuffles
  } else if (q.type === "multi") {   // choose k: the k correct options are written first
    if (!Array.isArray(q.o) || q.o.length < 4 || !(q.k >= 2 && q.k < q.o.length)) err(`${q.id}: multi needs o[>=4] and k`);
    if (!q.e) err(`${q.id}: missing explanation`);
  } else if (q.type === "order") {   // items in the right order
    if (!Array.isArray(q.items) || q.items.length < 4) err(`${q.id}: order needs >=4 items`);
  } else if (q.type === "cloze") {   // text with {0},{1}…; each blank: [right, wrong…] (2+ options, e.g. כן/לא)
    const n = (q.text || "").match(/\{\d+\}/g) || [];
    if (!Array.isArray(q.blanks) || n.length !== q.blanks.length || q.blanks.some(b => b.length < 2)) err(`${q.id}: cloze blanks do not match the text`);
  } else if (q.type === "fill") {    // a short form; each field: label + accepted answers
    if (!Array.isArray(q.fields) || q.fields.some(f => !f.l || !f.a?.length)) err(`${q.id}: fill needs fields {l, a[]}`);
  } else if (q.type === "open") {
    if (!q.model || !Array.isArray(q.rubric) || q.rubric.length !== 3) err(`${q.id}: open needs model + 3 rubric items`);
    const k = KEYS[q.id];
    if (!k) err(`${q.id}: open question has no keywords in keys.json`);
    else if (!Array.isArray(k) || k.length !== 3 || k.some(c => !(c.n >= 1) || !Array.isArray(c.g) || c.g.length < c.n)) err(`${q.id}: keys need 3 checks {n, g[>=n]}`);
    else { q.keys = k; keyUsed.add(q.id); }
  } else err(`${q.id}: bad type ${q.type}`);
  if (!q.q) err(`${q.id}: missing question text`);
}
const sims = {};
for (const d of plan.days.filter(d => d.type === "sim")) {
  const s = src(`sims/${d.sim}.json`); const pids = new Set(s.passages.map(p => p.id));
  s.questions.forEach(q => checkQ(q, pids, d.sim));
  const per = Object.fromEntries(DIMS.map(k => [k, s.questions.filter(q => q.dim === k).length]));
  if (DIMS.some(k => per[k] < 4)) err(`${d.sim}: each dim needs >=4 questions ${JSON.stringify(per)}`);
  sims[d.sim] = s;
}
const days = {};
let prev = null; const perDate = {};
for (const d of plan.days) {
  const dt = new Date(d.date + "T00:00:00Z");
  // the plan moves forward one calendar day at a time; two plan days may share a date (a compressed plan)
  if (prev && ![0, 1].includes((dt - prev) / 864e5)) err(`day ${d.day}: dates not consecutive`); prev = dt;
  perDate[d.date] = (perDate[d.date] || 0) + 1; if (perDate[d.date] > 2) err(`${d.date}: more than 2 plan days`);
  if (d.type !== "learn") continue;
  const f = `days/day${String(d.day).padStart(2, "0")}.json`;
  if (!fs.existsSync(path.join(root, "src", f))) { err(`missing ${f}`); continue; }
  const c = src(f); const pids = new Set(c.passages.map(p => p.id));
  if (c.day !== d.day) err(`${f}: day mismatch`);
  if (c.words?.length !== 3) err(`${f}: needs 3 words`);
  if (!c.lesson?.pts?.length || !c.lesson.example) err(`${f}: lesson incomplete`);
  c.questions.forEach(q => checkQ(q, pids, f));
  const pr = c.questions.filter(q => q.role === "practice"), ch = c.questions.filter(q => q.role === "challenge");
  if (pr.length < 5 || ch.length !== 3) err(`${f}: needs >=5 practice and 3 challenge`);
  if (!pr.some(q => q.type === "open")) err(`${f}: practice needs an open question`);
  // optional extra reading for the day (src/extra/dayNN.json): a second short text + questions on the same skill
  const xf = `extra/day${String(d.day).padStart(2, "0")}.json`;
  if (fs.existsSync(path.join(root, "src", xf))) {
    const x = src(xf); const xp = new Set(x.passages.map(p => p.id));
    x.questions.forEach(q => { checkQ(q, xp, xf); if (q.type !== "mc") err(`${q.id}: extra questions are mc`); });
    c.extra = { passages: x.passages, questions: x.questions };
    if (x.review && !Array.isArray(x.review)) err(`${xf}: review is a list of earlier words`);
    if (x.words) { if (x.words.some(w => !w.w || !w.m || !w.ex)) err(`${xf}: words need w, m, ex`); c.extra.words = x.words; }
  }
  days[d.day] = c;
}
// practice exams in the national-test format (src/exams) and grammar sets (src/lashon): outside the plan
const exams = {}, lashon = {};
const dirOf = d => fs.existsSync(path.join(root, "src", d)) ? fs.readdirSync(path.join(root, "src", d)).filter(f => f.endsWith(".json")).sort() : [];
for (const f of dirOf("exams")) { const e = src("exams/" + f); const pids = new Set(e.passages.map(p => p.id));
  if (!e.id || !e.title || !e.minutes || !e.intro) err(`exams/${f}: needs id, title, minutes, intro`);
  e.questions.forEach(q => checkQ(q, pids, "exams/" + f)); exams[e.id] = e; }
for (const f of dirOf("lashon")) { const l = src("lashon/" + f);
  l.questions.forEach(q => { checkQ(q, new Set(), "lashon/" + f); if (q.type !== "mc") err(`${q.id}: grammar questions are mc`); }); lashon[l.id] = l; }
Object.keys(KEYS).filter(k => k !== "_doc" && !keyUsed.has(k)).forEach(k => err(`keys.json: unknown open question ${k}`));
// the day text (the extra file): the day's 5 words + words of earlier days appear in it, highlighted; vocabulary questions from its sentences
const NQ = t => String(t).replace(/[\u0591-\u05C7]/g, "");
const SYN = fs.existsSync(path.join(root, "src", "syn.json")) ? src("syn.json") : {};   // word -> {syn: short meaning, alt: 3 close but less fitting}
for (const c of Object.values(days)) for (const w of [...c.words, ...(c.extra?.words || [])]) { const s = SYN[NQ(w.w)];
  if (!s) err(`syn.json: no close options for ${NQ(w.w)}`); else { w.syn = s.syn; w.alt = s.alt; if (new Set([s.syn, ...s.alt]).size !== 4) err(`syn.json: repeated option for ${NQ(w.w)}`); } }
const LEX = {};   // word -> {w, m, day}
for (const [d, c] of Object.entries(days)) for (const w of [...c.words, ...(c.extra?.words || [])]) if (!LEX[NQ(w.w)]) LEX[NQ(w.w)] = { ...w, day: +d };
const allMeanings = Object.values(LEX).map(w => w.m);
let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
for (const [d, c] of Object.entries(days)) {
  const x = c.extra; if (!x) continue;
  const raw = srcRaw(+d), text = x.passages.flatMap(p => p.paras.filter(z => typeof z === "string")).join(" ");
  const own = [...c.words, ...(x.words || [])], rev = (raw.review || []).map(k => LEX[k] || (err(`day ${d}: review word ${k} is not a word of an earlier day`), null)).filter(Boolean);
  if (own.length !== 10) err(`day ${d}: needs 10 words and expressions (3 + 7 in the extra file)`);
  rev.forEach(w => { if (w.day >= +d) err(`day ${d}: review word ${w.w} is not from an earlier day`); });
  const forms = raw.forms || {}, hl = [];
  for (const w of [...own, ...rev]) { const f = forms[NQ(w.w)] || NQ(w.w);
    if (!text.includes(f)) err(`day ${d}: the word ${NQ(w.w)} (as ״${f}״) is not in the day text`); else hl.push({ f, w: NQ(w.w), d: w.w, m: w.m.replace(/\s*\(כאן:[^)]*\)/, ""), old: rev.includes(w) }); }
  x.hl = hl; x.review = rev.map(w => ({ w: w.w, m: w.m, ex: w.ex, day: w.day, syn: w.syn, alt: w.alt, kind: w.kind }));
  const sentences = text.split(/(?<=[.!?])\s+/);
  const pick = [own[0], own[3], own[8], rev[0]].filter(Boolean);
  x.vocab = pick.map((w, k) => { const h = hl.find(z => z.w === NQ(w.w)); if (!h) return null;
    const sen = sentences.find(z => z.includes(h.f)) || "";
    const X = w.kind === "expr";
    return { id: `v${String(d).padStart(2, "0")}-${k + 1}`, dim: "implied", type: "mc", p: [x.passages[0].id], vocab: true,
      q: `בטקסט כתוב: ״${sen.trim().replace(/[.]$/, "")}״. ${X ? `מה הכוונה ב״${h.f}״` : `מה הכי קרוב במשמעותו ל״${h.f}״`} במשפט הזה?`,
      o: [w.syn, ...w.alt], e: `״${NQ(w.w)}״ = ${w.m.replace(/\s*\(כאן:[^)]*\)/, "")}` }; }).filter(Boolean);
  x.vocab.forEach(q => { if (ids.has(q.id)) err(`duplicate ${q.id}`); ids.add(q.id); });
}
if (errs.length) { console.error("ERRORS:\n" + errs.join("\n")); process.exit(1); }
const out = { version: 1, ...plan, content: days, sims, exams, lashon };
fs.mkdirSync(path.join(root, "dist"), { recursive: true });
const banner = "/* HEBREW_G5: content for the grade-5 Hebrew (שפה) test prep module.\n   Generated by tools/build.mjs from src/. Do not edit by hand: edit src/ and rebuild.\n   Every mc question: the correct option is o[0] (a:0); shuffle options at display time. */\n";
fs.writeFileSync(path.join(root, "dist", "hebrew-g5.js"), banner + "const HEBREW_G5 = " + JSON.stringify(out, null, 1) + ";\nif (typeof module !== \"undefined\") module.exports = HEBREW_G5;\n");
const allQ = [...Object.values(days).flatMap(c => c.questions), ...Object.values(sims).flatMap(s => s.questions)];
const extraQ = Object.values(days).flatMap(c => c.extra ? c.extra.questions : []);
const words = Object.values(days).reduce((n, c) => n + c.passages.flatMap(p => p.paras).filter(x => typeof x === "string").join(" ").split(/\s+/).length, 0);
console.log(`OK: ${Object.keys(days).length} learning days, ${Object.keys(sims).length} sims, ${allQ.length} questions (${allQ.filter(q => q.type === "open").length} open), ~${words} words of daily passages`);
console.log(`extra reading: ${Object.values(days).filter(c => c.extra).length} days, ${extraQ.length} questions`);
console.log(`practice exams: ${Object.values(exams).map(e => `${e.id} (${e.questions.length} q, ${e.passages.map(p => p.paras.filter(x => typeof x === "string").join(" ").split(/\s+/).length).join("+")} words)`).join(", ")}; grammar: ${Object.values(lashon).map(l => l.questions.length).join("+")} q; exam words: ${Object.values(days).reduce((n, c) => n + (c.extra?.words?.length || 0), 0)}`);
console.log("by dim:", JSON.stringify(Object.fromEntries(DIMS.map(k => [k, allQ.filter(q => q.dim === k).length]))));
