// Prints the duel_key rows of the course (course 'ז:sci7', qid = question id, answer = the right option text).
// node content/sci-g7/tools/duel-key.mjs → run it in Supabase, and keep the block at the end of supabase-duels.sql
import { data } from "../build.mjs";
const esc = s => s.replace(/'/g, "''"), rows = data().QB.map(q => `(${q.id}, '${esc(q.o[q.a])}', 'ז:sci7')`);
console.log(`
-- grade ז · מדעים (rows "<id>~sci7"), qids 8000+: every practice question (mc and true/false).
-- Regenerate when the questions change: node content/sci-g7/tools/duel-key.mjs
delete from public.duel_key where course = 'ז:sci7';
insert into public.duel_key (qid, answer, course) values
${rows.join(",\n")}
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;`);
