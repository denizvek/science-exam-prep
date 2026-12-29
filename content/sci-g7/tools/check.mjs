// Checks the course: counts (30 per topic exam, 4 × 24 with 6 of each topic), pictures, answers, repeats, and that the right option is not always the longest.
import { data } from "../build.mjs";
const D = data(), err = [], P = Object.keys(D.ILL), n = s => String(s).replace(/<[^>]+>/g, "").replace(/[^א-ת0-9]/g, "");
const need = (c, m) => { if (!c) err.push(m); }, pic = (k, w) => need(!k || P.includes(k), `${w}: no picture ${k}`);
const L = D.WORLDS.filter(w => !w.exams); need(L.length === 4 && D.WORLDS.length === 5, "4 topics + summary section");
const used = new Set(); for (const k of P) { const s = D.ILL[k](); need(/^<svg/.test(s) && !/undefined|NaN/.test(s), `picture ${k}`); }
for (const w of D.WORLDS) { pic(w.art, w.id); used.add(w.art); for (const l of w.lessons) { [l.img, l.img2].forEach(k => { pic(k, l.id); used.add(k); }); need(l.pts.length >= 5, l.id + " points"); need(l.check.o.length === 4 && new Set(l.check.o).size === 4, l.id + " check"); need(D.QB.filter(q => q.les === l.id).length >= 4, l.id + ": few practice questions"); } }
for (const w of L) { need(D.QB.filter(q => q.w === w.id).length >= 30, w.id + " practice " + D.QB.filter(q => q.w === w.id).length); need(D.CARDS[w.id].length >= 14, w.id + " cards"); need(D.LIKE.FILL[w.id], w.id + " LIKE"); }
for (const [k, f] of Object.entries(D.LIKE.FILL)) f.items.forEach(i => need(f.bank.includes(i[1]), `${k} bank ${i[1]}`));
const lesIds = new Set(L.flatMap(w => w.lessons.map(l => l.id))), T = D.EXAMS.filter(e => !e.sum), Z = D.EXAMS.filter(e => e.sum);
need(T.length === 4 && Z.length === 4, "4 + 4 exams"); T.forEach(e => need(e.s.questions.length === 30 && new Set(e.s.questions.map(q => q.dim)).size === 1, `${e.key}: ${e.s.questions.length}`));
Z.forEach(e => { need(e.s.questions.length === 24, `${e.key}: ${e.s.questions.length}`); for (const d of Object.keys(D.dims)) need(e.s.questions.filter(q => q.dim === d).length === 6, `${e.key} ${d}`); });
const all = [...D.QB.map(q => ({ ...q, type: "mc", right: q.o[q.a] })), ...D.EXAMS.flatMap(e => e.s.questions)], seen = {}; let mc = 0, long = 0; const types = {};
D.QB.forEach(q => need(lesIds.has(q.les), q.id + " lesson"));
for (const q of all) { const k = n(q.q) + (q.type === "cloze" ? n(q.text) : ""); need(!seen[k] || q.type === "mc" && n(seen[k].o || "") !== n(q.o || ""), `repeat ${q.id} / ${seen[k] && seen[k].id}: ${q.q}`); seen[k] = q; types[q.type] = (types[q.type] || 0) + 1; pic(q.img, q.id); if (q.img) used.add(q.img);
  const strs = JSON.stringify([q.q, q.o, q.items, q.text, q.blanks, q.e].filter(x => x !== undefined)); need(!/undefined|null|\*/.test(strs), q.id + " text");
  if (q.type === "mc") { need(new Set(q.o).size === q.o.length && (q.tf ? q.o.length === 2 : q.o.length === 4), q.id + " options"); need(q.e, q.id + " explanation"); if (!q.tf) { mc++; const r = q.o[0].length; const m = Math.max(...q.o.slice(1).map(x => x.length)); if (m < r) { long++; if (process.argv[2]) console.log(q.id, r - m, JSON.stringify(q.o)); } } }
  if (q.type === "multi") { need(q.k >= 2 && q.o.length >= 4 && new Set(q.o).size === q.o.length, q.id + " multi"); need(q.q.includes(`סמנו ${q.k}`), q.id + " number to tick"); }
  if (q.type === "order") need(q.items.length >= 4 && new Set(q.items).size === q.items.length, q.id + " order");
  if (q.type === "cloze") { need((q.text.match(/\{\d+\}/g) || []).length === q.blanks.length, q.id + " blanks"); q.blanks.forEach(b => need(b.length >= 2 && new Set(b).size === b.length, q.id + " blank options")); } }
const un = P.filter(k => !used.has(k) && k !== "spElecQ"); need(!un.length, "unused pictures " + un);
const tf = all.filter(q => q.tf); console.log(`questions ${all.length} (practice ${D.QB.length}, exams ${all.length - D.QB.length})`, types, `tf ${tf.length}, "נכון" ${tf.filter(q => q.right === "נכון").length}`, `right option longest: ${Math.round(long / mc * 100)}% of ${mc}`, `pictures ${P.length}`);
/* written questions: the model passes all 3 checks; sample answers of children get what they deserve (html must hold the engine) */
import fs from "node:fs"; import path from "node:path";
const html = fs.readFileSync(path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../../index.html"), "utf8"), a = html.indexOf("const hNorm="), b = html.indexOf("\n", html.indexOf("return q.keys.map(c=>", a));
const { hAuto } = new Function("HPAS", html.slice(a, b) + "\nreturn {hAuto}")({}), au = (id, t) => hAuto(D.OPEN.find(q => q.id === id), t).map(x => x ? 1 : 0).join("");
need(D.OPEN.length === 20 && new Set(D.OPEN.map(q => q.id)).size === 20, "20 written questions");
for (const q of D.OPEN) { need(q.rubric.length === 3 && q.keys.length === 3 && lesIds.has(q.tip), q.id + " rubric / lesson"); need(au(q.id, q.model) === "111", `${q.id} model ${au(q.id, q.model)}`); need(au(q.id, "לא יודע, אולי ככה זה תמיד בטבע") === "000", q.id + " empty answer " + au(q.id, "לא יודע, אולי ככה זה תמיד בטבע")); }
const KID = [
  ["ca1", "בגז החלקיקים רחוקים אז הם מתפזרים מהר, בנוזל הם יותר קרובים ולכן זה לאט", "110"], ["ca2", "באוויר יש מקום ריק אז אפשר לדחוס ובמים החלקיקים צמודים", "111"], ["ca2", "כי מים זה כבד", "000"],
  ["ca3", "זה מתח פנים, החלקיקים של המים מושכים אחד את השני", "110"], ["ca4", "החלקיקים של הגז זזים כל הזמן והריח מתפשט", "111"], ["ca5", "במוצק הם מסודרים ובגז לא", "100"],
  ["cb-o1", "שמים מים במשורה ומכניסים את האבן ורואים כמה עלה", "110"], ["cb-o2", "המסה נשארה אותו דבר והמשקל ירד", "110"], ["cb-o2", "המשקל לא השתנה", "000"], ["cb-o3", "באונייה יש הרבה אוויר בפנים", "001"],
  ["cb-o4", "87 לחלק ל־10 זה 8.7 אז זה ברונזה", "111"], ["cb-o4", "זהב כי הוא זהוב", "000"], ["cb-o5", "שוקלים כוס ריקה, אחר כך שוקלים שוב עם המיץ ועושים פחות", "111"],
  ["cc-o1", "ביום חם המתכת מתפשטת וצריך לה מקום", "011"], ["cc-o2", "החלקיקים התחילו לזוז מהר והלחץ עלה", "101"], ["cc-o3", "כשמחממים דבש הוא פחות צמיג", "101"], ["cc-o4", "נכנס יותר אוויר והלחץ גדל עד שהגומי נקרע", "111"], ["cc-o5", "הנפח גדל, המסה לא השתנתה", "110"],
  ["cd-o1", "זה חום כמוס, הוא הופך את הקרח לנוזל", "101"], ["cd-o2", "רתיחה היא רק ב־100 מעלות והתאדות קורית בכל טמפרטורה", "101"], ["cd-o3", "אדי המים שבאוויר נגעו בבקבוק הקר והתעבו", "111"], ["cd-o4", "340 גרם. הנפח גדל", "101"], ["cd-o5", "לבדיל יש נקודת התכה נמוכה אז קל להתיך אותו", "101"]];
for (const [id, t, want] of KID) need(au(id, t) === want, `child ${id}: got ${au(id, t)}, want ${want} | ${t}`);
console.log(err.length ? "ERRORS\n" + err.join("\n") : "ALL OK"); process.exit(err.length ? 1 : 0);
