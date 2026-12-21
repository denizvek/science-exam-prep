// Prints the duel_key rows of grade ה geography (course 'ה:geo', qid = question id, answer = the right option text).
// node content/geo-g5/tools/duel-key.mjs > /tmp/geo-duel.sql  → run it in Supabase, and keep the block in supabase-duels.sql
import { createRequire } from "node:module"; const require = createRequire(import.meta.url);
const G = require("../geo-g5.js"), esc = s => s.replace(/'/g, "''");
const rows = [...G.QB, ...G.QB2].map(q => `(${q.id}, '${esc(q.o[q.a])}', 'ה:geo')`);
console.log(`
-- grade ה · גאוגרפיה (rows "<id>~geo"): every question (mc and true/false), qids 5000+.
-- Regenerate when the questions change: node content/geo-g5/tools/duel-key.mjs
delete from public.duel_key where course = 'ה:geo';
insert into public.duel_key (qid, answer, course) values
${rows.join(",\n")}
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;`);
