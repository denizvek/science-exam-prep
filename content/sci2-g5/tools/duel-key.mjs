// Prints the duel_key rows of the course (course 'ה:sci2', qid = question id, answer = the right option text).
// node content/sci2-g5/tools/duel-key.mjs → run it in Supabase, and keep the block at the end of supabase-duels.sql
import { data } from "../build.mjs";
const esc = s => s.replace(/'/g, "''"), rows = data().QB.map(q => `(${q.id}, '${esc(q.o[q.a])}', 'ה:sci2')`);
console.log(`
-- grade ה · מדעים (rows "<id>~sci2"), qids 7000+: every practice question (mc and true/false).
-- Regenerate when the questions change: node content/sci2-g5/tools/duel-key.mjs
delete from public.duel_key where course = 'ה:sci2';
insert into public.duel_key (qid, answer, course) values
${rows.join(",\n")}
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;`);
