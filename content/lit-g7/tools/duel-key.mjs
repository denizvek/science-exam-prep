// Prints the duel_key rows of grade ז literature (course 'ז:lit', qid = question id, answer = the right option text).
// node content/lit-g7/tools/duel-key.mjs > /tmp/lit-duel.sql  → run it in Supabase, and keep the block in supabase-duels.sql
import { createRequire } from "node:module"; const require = createRequire(import.meta.url);
const L = require("../lit-g7.js")(require("../story.js"), {}), esc = s => s.replace(/'/g, "''");
const rows = [...L.QB, ...L.QB2].map(q => `(${q.id}, '${esc(q.o[q.a])}', 'ז:lit')`);
console.log(`
-- grade ז · ספרות (rows "<id>"): every question (mc and true/false), qids 6000+.
-- Regenerate when the questions change: node content/lit-g7/tools/duel-key.mjs
delete from public.duel_key where course = 'ז:lit';
insert into public.duel_key (qid, answer, course) values
${rows.join(",\n")}
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;`);
