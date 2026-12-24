-- Live duels between two children who are online (applied to the live project).
-- Run after supabase.sql. The answer key (duel_key) must match the app's question bank:
-- regenerate its rows whenever questions in index.html change (qid = question id, answer = the right option text).

alter table public.results add column if not exists wins int not null default 0;

create table if not exists public.duel_key (
  qid int primary key,
  answer text not null
);
alter table public.duel_key enable row level security;
revoke all on public.duel_key from anon, authenticated;

create table if not exists public.duels (
  id uuid primary key default gen_random_uuid(),
  a_id text not null, b_id text not null,
  a_name text, b_name text, a_av text, b_av text, a_cls text, b_cls text,
  status text not null default 'invited',          -- invited, active, done, declined, cancelled, expired
  qs int[] not null,
  q_index int not null default 0,
  q_started_at timestamptz,
  a_score int not null default 0, b_score int not null default 0,
  locked_a boolean not null default false, locked_b boolean not null default false,
  last_point text, last_qid int,
  a_seen timestamptz, b_seen timestamptz,
  winner text,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists duels_a on public.duels (a_id, status);
create index if not exists duels_b on public.duels (b_id, status);
alter table public.duels enable row level security;
revoke all on public.duels from anon, authenticated;

-- the class table gets wins (never losses) and an opaque handle to invite someone without exposing ids
create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated,
         case when attempts > 0 then greatest(covered, 24) else 0 end as covered,
         minutes,
         case when attempts > 0 then greatest(correct, round(coalesce(best, 0) * 0.24)::int) else 0 end as correct,
         coalesce(last_seen > now() - interval '2 minutes', false) as online,
         greatest(updated, coalesce(last_seen, updated)) as active_at,
         greatest(
           case when today_date = (now() at time zone 'Asia/Jerusalem')::date then today_minutes else 0 end,
           case when day_base_date = (now() at time zone 'Asia/Jerusalem')::date then greatest(minutes - day_base_minutes, 0) else 0 end
         ) as today_minutes,
         wins,
         substr(md5('duel:' || id), 1, 12) as handle
  from public.results
  where not hidden and not is_parent;
grant select on public.results_public to anon;

-- internal: end a duel; a win goes to the winner (losses are never stored)
create or replace function public.duel_finish(p_duel uuid, p_winner text) returns void
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype;
begin
  select * into d from duels where id = p_duel for update;
  if d.status <> 'active' then return; end if;
  update duels set status = 'done', winner = p_winner, finished_at = now() where id = p_duel;
  if p_winner = 'a' then update results set wins = wins + 1 where id = d.a_id;
  elsif p_winner = 'b' then update results set wins = wins + 1 where id = d.b_id; end if;
end $$;
revoke all on function public.duel_finish(uuid, text) from public;

-- internal: close the current question ('a' / 'b' scored, or 'none') and move on; first to 5 wins
create or replace function public.duel_next(p_duel uuid, p_by text) returns void
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype; target int := 5;
begin
  select * into d from duels where id = p_duel for update;
  if d.status <> 'active' then return; end if;
  if p_by = 'a' then d.a_score := d.a_score + 1; elsif p_by = 'b' then d.b_score := d.b_score + 1; end if;
  update duels set a_score = d.a_score, b_score = d.b_score, last_point = p_by, last_qid = d.qs[d.q_index + 1],
    q_index = d.q_index + 1, locked_a = false, locked_b = false, q_started_at = now() where id = p_duel;
  if d.a_score >= target then perform duel_finish(p_duel, 'a');
  elsif d.b_score >= target then perform duel_finish(p_duel, 'b');
  elsif d.q_index + 1 >= array_length(d.qs, 1) then
    perform duel_finish(p_duel, case when d.a_score > d.b_score then 'a' when d.b_score > d.a_score then 'b' else 'draw' end);
  end if;
end $$;
revoke all on function public.duel_next(uuid, text) from public;

-- invite a child who is online now (by the handle shown in the table)
create or replace function public.duel_invite(p_me text, p_handle text) returns json
language plpgsql security definer set search_path = public as $$
declare me results%rowtype; them results%rowtype; new_id uuid;
begin
  select * into me from results where id = left(p_me, 40);
  if not found or me.is_parent then return json_build_object('ok', false, 'reason', 'not_kid'); end if;
  select * into them from results where substr(md5('duel:' || id), 1, 12) = p_handle and not hidden and not is_parent;
  if not found or them.id = me.id then return json_build_object('ok', false, 'reason', 'not_found'); end if;
  if them.last_seen is null or them.last_seen < now() - interval '2 minutes' then return json_build_object('ok', false, 'reason', 'offline'); end if;
  update duels set status = 'expired' where status = 'invited' and created_at < now() - interval '40 seconds' and (a_id in (me.id, them.id) or b_id in (me.id, them.id));
  if exists (select 1 from duels where status in ('invited', 'active') and (a_id in (me.id, them.id) or b_id in (me.id, them.id))
             and (status = 'invited' or greatest(coalesce(a_seen, created_at), coalesce(b_seen, created_at)) > now() - interval '30 seconds')) then
    return json_build_object('ok', false, 'reason', 'busy');
  end if;
  insert into duels (a_id, b_id, a_name, b_name, a_av, b_av, a_cls, b_cls, qs, a_seen)
    values (me.id, them.id, me.name, them.name, me.av, them.av, me.cls, them.cls,
            array(select qid from duel_key order by random() limit 30), now())
    returning id into new_id;
  return json_build_object('ok', true, 'id', new_id);
end $$;

-- what is waiting for me: an invite to me, or a duel I am in
create or replace function public.duel_inbox(p_me text) returns json
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype;
begin
  select * into d from duels where b_id = left(p_me, 40) and status = 'invited' and created_at > now() - interval '40 seconds' order by created_at desc limit 1;
  if found then return json_build_object('invite', json_build_object('id', d.id, 'name', d.a_name, 'av', d.a_av, 'cls', d.a_cls)); end if;
  select * into d from duels where (a_id = left(p_me, 40) or b_id = left(p_me, 40)) and status = 'active'
    and greatest(coalesce(a_seen, created_at), coalesce(b_seen, created_at)) > now() - interval '30 seconds' order by created_at desc limit 1;
  if found then return json_build_object('active', d.id); end if;
  return '{}'::json;
end $$;

create or replace function public.duel_respond(p_me text, p_duel uuid, p_accept boolean) returns json
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype;
begin
  select * into d from duels where id = p_duel for update;
  if not found or d.b_id <> left(p_me, 40) or d.status <> 'invited' or d.created_at < now() - interval '40 seconds' then
    return json_build_object('ok', false);
  end if;
  if p_accept then
    update duels set status = 'active', q_index = 0, q_started_at = now() + interval '3 seconds', a_seen = now(), b_seen = now() where id = p_duel;
  else
    update duels set status = 'declined' where id = p_duel;
  end if;
  return json_build_object('ok', true);
end $$;

-- the inviter cancels, or a player leaves an active duel (the other one wins)
create or replace function public.duel_leave(p_me text, p_duel uuid) returns void
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype;
begin
  select * into d from duels where id = p_duel for update;
  if not found then return; end if;
  if d.status = 'invited' and d.a_id = left(p_me, 40) then update duels set status = 'cancelled' where id = p_duel;
  elsif d.status = 'active' and d.a_id = left(p_me, 40) then perform duel_finish(p_duel, 'b');
  elsif d.status = 'active' and d.b_id = left(p_me, 40) then perform duel_finish(p_duel, 'a');
  end if;
end $$;

-- state of a duel for one player; also a heartbeat, and it applies the 20-second limits
create or replace function public.duel_state(p_me text, p_duel uuid) returns json
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype; side text; me_id text := left(p_me, 40);
begin
  select * into d from duels where id = p_duel for update;
  if not found then return json_build_object('status', 'gone'); end if;
  if d.a_id = me_id then side := 'a'; elsif d.b_id = me_id then side := 'b'; else return json_build_object('status', 'gone'); end if;
  if side = 'a' then update duels set a_seen = now() where id = p_duel; else update duels set b_seen = now() where id = p_duel; end if;
  if d.status = 'invited' and d.created_at < now() - interval '40 seconds' then update duels set status = 'expired' where id = p_duel; end if;
  if d.status = 'active' then
    if side = 'a' and d.b_seen < now() - interval '20 seconds' then perform duel_finish(p_duel, 'a');
    elsif side = 'b' and d.a_seen < now() - interval '20 seconds' then perform duel_finish(p_duel, 'b');
    elsif d.q_started_at < now() - interval '20 seconds' then perform duel_next(p_duel, 'none');
    end if;
  end if;
  select * into d from duels where id = p_duel;
  return json_build_object(
    'status', d.status, 'side', side,
    'me', json_build_object('name', case when side = 'a' then d.a_name else d.b_name end, 'av', case when side = 'a' then d.a_av else d.b_av end,
                            'score', case when side = 'a' then d.a_score else d.b_score end, 'locked', case when side = 'a' then d.locked_a else d.locked_b end),
    'opp', json_build_object('name', case when side = 'a' then d.b_name else d.a_name end, 'av', case when side = 'a' then d.b_av else d.a_av end,
                             'cls', case when side = 'a' then d.b_cls else d.a_cls end,
                             'score', case when side = 'a' then d.b_score else d.a_score end, 'locked', case when side = 'a' then d.locked_b else d.locked_a end),
    'q_index', d.q_index, 'qid', case when d.status = 'active' then d.qs[d.q_index + 1] end,
    'q_age', extract(epoch from (now() - d.q_started_at)),
    'last_point', case when d.last_point is null then null when d.last_point = 'none' then 'none' when d.last_point = side then 'me' else 'opp' end,
    'last_qid', d.last_qid,
    'winner', case when d.winner is null then null when d.winner = 'draw' then 'draw' when d.winner = side then 'me' else 'opp' end);
end $$;

-- an answer: the first right one gets the point; a wrong one locks that player out of this question
create or replace function public.duel_answer(p_me text, p_duel uuid, p_qid int, p_answer text) returns json
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype; side text; me_id text := left(p_me, 40); ok boolean;
begin
  select * into d from duels where id = p_duel for update;
  if not found then return json_build_object('result', 'gone'); end if;
  if d.a_id = me_id then side := 'a'; elsif d.b_id = me_id then side := 'b'; else return json_build_object('result', 'gone'); end if;
  if d.status <> 'active' or d.qs[d.q_index + 1] is distinct from p_qid or d.q_started_at > now() then return json_build_object('result', 'late'); end if;
  if (side = 'a' and d.locked_a) or (side = 'b' and d.locked_b) then return json_build_object('result', 'locked'); end if;
  select answer = p_answer into ok from duel_key where qid = p_qid;
  if coalesce(ok, false) then
    perform duel_next(p_duel, side);
    return json_build_object('result', 'point');
  end if;
  if side = 'a' then update duels set locked_a = true where id = p_duel; d.locked_a := true;
  else update duels set locked_b = true where id = p_duel; d.locked_b := true; end if;
  if d.locked_a and d.locked_b then perform duel_next(p_duel, 'none'); end if;
  return json_build_object('result', 'wrong');
end $$;

revoke all on function public.duel_invite(text, text) from public;
revoke all on function public.duel_inbox(text) from public;
revoke all on function public.duel_respond(text, uuid, boolean) from public;
revoke all on function public.duel_leave(text, uuid) from public;
revoke all on function public.duel_state(text, uuid) from public;
revoke all on function public.duel_answer(text, uuid, int, text) from public;
grant execute on function public.duel_invite(text, text) to anon;
grant execute on function public.duel_inbox(text) to anon;
grant execute on function public.duel_respond(text, uuid, boolean) to anon;
grant execute on function public.duel_leave(text, uuid) to anon;
grant execute on function public.duel_state(text, uuid) to anon;
grant execute on function public.duel_answer(text, uuid, int, text) to anon;

-- the answer key (135 questions, generated from index.html)
insert into public.duel_key (qid, answer) values
(0, 'כספית'),
(1, 'מוליכות חשמלית'),
(2, 'ברזל'),
(3, 'לא נכון'),
(4, 'אלומיניום קל וחזק'),
(5, 'כסף'),
(6, 'נחושת'),
(7, 'להגנה וציפוי של מתכות'),
(8, 'הנורה כבויה כי המעגל פתוח'),
(9, 'המסמר מוליך'),
(10, 'פלסטיק'),
(11, 'נכון'),
(12, 'סלע שמכיל מתכת'),
(13, 'צריפה'),
(14, 'מתכת שעורבבה עם חומרים אחרים'),
(15, 'נחושת ומעט בדיל'),
(16, 'ברזל ומעט פחמן'),
(17, 'עיבוד שבבי'),
(18, 'חתיכות קטנות שמוסרות מהמתכת בעיבוד'),
(19, 'רידוד מתכת ללוח שטוח'),
(20, 'ערגול – מתכת בין שני גלילים'),
(21, 'יציקה ואחריה עיבוד שבבי'),
(22, 'פסי רכבת עשויים מפלדה – חזקה וזולה'),
(23, 'נחושת לא נמשכת למגנט – צריך ברזל'),
(24, 'השכבה המוצקה העליונה של כדור הארץ'),
(25, 'גאולוגיה'),
(26, 'שורטים אותו במסמר'),
(27, 'תגובה לחומצה'),
(28, 'בנייה'),
(29, 'הם מוליכים חשמל'),
(30, 'מלט, חול, חצץ ומים'),
(31, 'נכון'),
(32, 'נכון'),
(33, 'מהתפוררות סלעים'),
(34, 'מים ואוויר'),
(35, 'טרה רוסה'),
(36, 'רנדזינה'),
(37, 'קוורץ מהתפוררות גרניט'),
(38, 'צנצנת א – המים עברו למטה'),
(39, 'חרסיתית'),
(40, 'חרסיתית'),
(41, 'נכון'),
(42, 'כריתת יערות'),
(43, 'שימוש מוגזם בדשנים וחומרי הדברה'),
(44, 'פגיעה בנוף, זיהום אוויר ורעש'),
(45, 'הוא המקום הנמוך בעולם'),
(46, 'כמעט פי 10'),
(47, 'בולענים'),
(48, 'אשלג'),
(49, 'דשנים לחקלאות'),
(50, 'דשן לחקלאות'),
(51, 'הוא מונע התפתחות חיידקים'),
(52, 'המלח'),
(53, 'המים'),
(54, 'אידוי המים'),
(55, 'בריכות אידוי להפקת מלח'),
(56, 'כדי שהמים יתאדו מהר'),
(57, 'נכון'),
(58, 'מזרחן – Phosphorus'),
(59, 'מאובנים של דגים ושיני כרישים'),
(60, 'שריד של יצור קדום שהשתמר בסלע'),
(61, 'בניית עצמות ושיניים'),
(62, 'נכון'),
(63, 'לא נכון'),
(64, 'חומרים לא רצויים שנמצאים בעפרה יחד עם המתכת'),
(65, 'סילוק חומרי הטפל'),
(66, 'סיגים'),
(67, 'כי מחירי הנחושת ירדו'),
(68, 'לא נכון'),
(69, 'היא חזקה יותר ופחות מחלידה'),
(70, 'התכה, ואחריה יציקה וקירור'),
(71, 'ארד חזק יותר ועמיד יותר בשחיקה'),
(72, 'עוגן צריך להיות כבד וחזק, ואלומיניום קל'),
(73, 'לכל מתכת יש תכונה ייחודית שמתאימה למטרה אחרת'),
(74, 'פלטינה'),
(75, 'זהב'),
(76, 'הזרם זורם בקלות ונוצר פחות חום'),
(77, 'כסף, נחושת, זהב, אלומיניום'),
(78, 'כי כסף יקר מאוד'),
(79, 'מוליכות חשמלית'),
(80, 'כ-90 מוכרים, ובכ-15 משתמשים הרבה'),
(81, 'יציקה'),
(82, 'עיבוד שבבי'),
(83, 'פחיות שימורים, דלתות מכונית וגגות'),
(84, 'גליל מרושת מניטינול שפותח עורק סתום'),
(85, 'אי אפשר לקבל כך לוחות כאלה – משתמשים בערגול'),
(86, 'אבן זמינה, זולה ועמידה במזג האוויר'),
(87, 'ירושלים, צפת וטבריה'),
(88, 'היא מאפשרת חדירת אור טבעי'),
(89, 'בעיקר לחיפוי קירות, לריצוף ולתקרות'),
(90, 'אבנים גרוסות (גסות)'),
(91, 'לא נכון'),
(92, 'נכון'),
(93, 'חומר רך מאוד, לבן-אפור וקל לעיבוד'),
(94, 'כוכבים וגלקסיות'),
(95, 'נפט גולמי'),
(96, 'כדי לקחת דגימה של סלע'),
(97, 'עיסתיות'),
(98, 'הגרניט לא מגיב לחומצה כמו הגיר'),
(99, 'גרגירים שנוצרו מסלעים'),
(100, 'סלעים נשברים, משתנים ומתפוררים'),
(101, 'קונכייה'),
(102, 'לא נכון'),
(103, 'באפיקי נחלים'),
(104, 'בחולית גדולים, בחרסיתית זעירים'),
(105, 'לא נכון'),
(106, 'קרקע עם חומרי מזון, יכולת לשמור מים ורווחי אוויר'),
(107, 'הגרגירים מתפרקים והיא נהיית פחות פורייה'),
(108, 'לא נכון'),
(109, 'יצורים חיים כבר לא יכולים לחיות בה'),
(110, 'חרסיתית'),
(111, 'יעל'),
(112, 'לא נכון'),
(113, 'גבישי מלח בצורת פטרייה בחוף ים המלח'),
(114, 'המים מתאדים והמלח נשאר'),
(115, 'נכון'),
(116, 'אנשים טובים במיוחד'),
(117, 'חיילי רומא קיבלו מלח כמשכורת'),
(118, 'לעמוד בפני גורמי מחלות'),
(119, 'חומצת לימון'),
(120, 'מלח בישול'),
(121, 'המזון והחומרים'),
(122, 'מים בלי מלחים'),
(123, 'המים'),
(124, 'התוצר שמתקבל כשחומר מתמוסס בנוזל'),
(125, 'כ-1,500 מטר'),
(126, 'מלח בישול וגם אשלג'),
(127, 'המלחים'),
(128, 'מחרסית וקרטון'),
(129, 'במכרות פתוחים'),
(130, 'לא נכון'),
(131, 'חוטי חשמל'),
(132, 'ערד'),
(133, 'ישראל מוכרת דשנים לארצות רבות'),
(134, 'שלדי דגים וכרישים ששקעו בו יצרו את הסלעים')
on conflict (qid) do update set answer = excluded.answer;

-- Added later: leaving before any point ends the duel with no result (no win);
-- the invite reaching the invited child is recorded so the inviter can be told.
alter table public.duels add column if not exists invite_seen_at timestamptz;

create or replace function public.duel_forfeit(p_duel uuid, p_winner text) returns void
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype;
begin
  select * into d from duels where id = p_duel for update;
  if d.status <> 'active' then return; end if;
  if d.a_score + d.b_score > 0 then perform duel_finish(p_duel, p_winner);
  else update duels set status = 'abandoned', finished_at = now() where id = p_duel; end if;
end $$;
revoke all on function public.duel_forfeit(uuid, text) from public;

create or replace function public.duel_inbox(p_me text) returns json
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype;
begin
  select * into d from duels where b_id = left(p_me, 40) and status = 'invited' and created_at > now() - interval '40 seconds' order by created_at desc limit 1;
  if found then
    update duels set invite_seen_at = coalesce(invite_seen_at, now()) where id = d.id;
    return json_build_object('invite', json_build_object('id', d.id, 'name', d.a_name, 'av', d.a_av, 'cls', d.a_cls));
  end if;
  select * into d from duels where (a_id = left(p_me, 40) or b_id = left(p_me, 40)) and status = 'active'
    and greatest(coalesce(a_seen, created_at), coalesce(b_seen, created_at)) > now() - interval '30 seconds' order by created_at desc limit 1;
  if found then return json_build_object('active', d.id); end if;
  return '{}'::json;
end $$;

create or replace function public.duel_leave(p_me text, p_duel uuid) returns void
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype;
begin
  select * into d from duels where id = p_duel for update;
  if not found then return; end if;
  if d.status = 'invited' and d.a_id = left(p_me, 40) then update duels set status = 'cancelled' where id = p_duel;
  elsif d.status = 'active' and d.a_id = left(p_me, 40) then perform duel_forfeit(p_duel, 'b');
  elsif d.status = 'active' and d.b_id = left(p_me, 40) then perform duel_forfeit(p_duel, 'a');
  end if;
end $$;

create or replace function public.duel_state(p_me text, p_duel uuid) returns json
language plpgsql security definer set search_path = public as $$
declare d duels%rowtype; side text; me_id text := left(p_me, 40);
begin
  select * into d from duels where id = p_duel for update;
  if not found then return json_build_object('status', 'gone'); end if;
  if d.a_id = me_id then side := 'a'; elsif d.b_id = me_id then side := 'b'; else return json_build_object('status', 'gone'); end if;
  if side = 'a' then update duels set a_seen = now() where id = p_duel; else update duels set b_seen = now() where id = p_duel; end if;
  if d.status = 'invited' and d.created_at < now() - interval '40 seconds' then update duels set status = 'expired' where id = p_duel; end if;
  if d.status = 'active' then
    if side = 'a' and d.b_seen < now() - interval '20 seconds' then perform duel_forfeit(p_duel, 'a');
    elsif side = 'b' and d.a_seen < now() - interval '20 seconds' then perform duel_forfeit(p_duel, 'b');
    elsif d.q_started_at < now() - interval '20 seconds' then perform duel_next(p_duel, 'none');
    end if;
  end if;
  select * into d from duels where id = p_duel;
  return json_build_object(
    'status', d.status, 'side', side,
    'invite_age', extract(epoch from (now() - d.created_at)), 'invite_seen', d.invite_seen_at is not null,
    'me', json_build_object('name', case when side = 'a' then d.a_name else d.b_name end, 'av', case when side = 'a' then d.a_av else d.b_av end,
                            'score', case when side = 'a' then d.a_score else d.b_score end, 'locked', case when side = 'a' then d.locked_a else d.locked_b end),
    'opp', json_build_object('name', case when side = 'a' then d.b_name else d.a_name end, 'av', case when side = 'a' then d.b_av else d.a_av end,
                             'cls', case when side = 'a' then d.b_cls else d.a_cls end,
                             'score', case when side = 'a' then d.b_score else d.a_score end, 'locked', case when side = 'a' then d.locked_b else d.locked_a end),
    'q_index', d.q_index, 'qid', case when d.status = 'active' then d.qs[d.q_index + 1] end,
    'q_age', extract(epoch from (now() - d.q_started_at)),
    'last_point', case when d.last_point is null then null when d.last_point = 'none' then 'none' when d.last_point = side then 'me' else 'opp' end,
    'last_qid', d.last_qid,
    'winner', case when d.winner is null then null when d.winner = 'draw' then 'draw' when d.winner = side then 'me' else 'opp' end);
end $$;

-- Added later: a child's own duel history (wins, losses, draws, no-result, and against whom).
-- Only the device holding the child's id can ask for it; losses are shown only there, never in the class table.
create or replace function public.duel_history(p_me text) returns json
language sql security definer set search_path = public as $$
  select coalesce(json_agg(x order by x.at desc), '[]'::json) from (
    select d.finished_at as at,
      case when d.a_id = left(p_me, 40) then d.b_name else d.a_name end as opp_name,
      case when d.a_id = left(p_me, 40) then d.b_cls else d.a_cls end as opp_cls,
      case when d.a_id = left(p_me, 40) then d.b_av else d.a_av end as opp_av,
      case when d.a_id = left(p_me, 40) then d.a_score else d.b_score end as my_score,
      case when d.a_id = left(p_me, 40) then d.b_score else d.a_score end as opp_score,
      case when d.status = 'abandoned' then 'none'
           when d.winner = 'draw' then 'draw'
           when (d.winner = 'a') = (d.a_id = left(p_me, 40)) then 'win' else 'loss' end as result
    from duels d
    where (d.a_id = left(p_me, 40) or d.b_id = left(p_me, 40)) and d.status in ('done', 'abandoned')
    order by d.finished_at desc limit 50) x;
$$;
revoke all on function public.duel_history(text) from public;
grant execute on function public.duel_history(text) to anon;
-- Grades: each grade sees only its own material and its own classmates.
-- The answer key knows which course each question belongs to (grade:subject); duels are only within one grade
-- and draw their questions from that grade's course.
alter table public.duel_key add column if not exists course text not null default 'ה:science';

create or replace function public.duel_invite(p_me text, p_handle text) returns json
language plpgsql security definer set search_path = public as $$
declare me results%rowtype; them results%rowtype; new_id uuid; my_course text;
begin
  select * into me from results where id = left(p_me, 40);
  if not found or me.is_parent then return json_build_object('ok', false, 'reason', 'not_kid'); end if;
  select * into them from results where substr(md5('duel:' || id), 1, 12) = p_handle and not hidden and not is_parent;
  if not found or them.id = me.id then return json_build_object('ok', false, 'reason', 'not_found'); end if;
  if (case when left(me.cls, 1) = 'ו' then 'ו' else 'ה' end) <> (case when left(them.cls, 1) = 'ו' then 'ו' else 'ה' end) then
    return json_build_object('ok', false, 'reason', 'other_grade');
  end if;
  my_course := (case when left(me.cls, 1) = 'ו' then 'ו' else 'ה' end) || ':science';
  if them.last_seen is null or them.last_seen < now() - interval '2 minutes' then return json_build_object('ok', false, 'reason', 'offline'); end if;
  update duels set status = 'expired' where status = 'invited' and created_at < now() - interval '40 seconds' and (a_id in (me.id, them.id) or b_id in (me.id, them.id));
  if exists (select 1 from duels where status in ('invited', 'active') and (a_id in (me.id, them.id) or b_id in (me.id, them.id))
             and (status = 'invited' or greatest(coalesce(a_seen, created_at), coalesce(b_seen, created_at)) > now() - interval '30 seconds')) then
    return json_build_object('ok', false, 'reason', 'busy');
  end if;
  insert into duels (a_id, b_id, a_name, b_name, a_av, b_av, a_cls, b_cls, qs, a_seen)
    values (me.id, them.id, me.name, them.name, me.av, them.av, me.cls, them.cls,
            array(select qid from duel_key where course = my_course order by random() limit 30), now())
    returning id into new_id;
  return json_build_object('ok', true, 'id', new_id);
end $$;
insert into public.duel_key (qid, answer, course) values
(1000, 'מהתרחשות של תופעות', 'ו:science'),
(1001, 'ברק בזמן סערה', 'ו:science'),
(1002, 'טיסה של חללית', 'ו:science'),
(1003, 'נכון', 'ו:science'),
(1004, 'משהו שקורה – תהליך, תופעה או פעולה', 'ו:science'),
(1005, 'מאנרגיית האור של השמש', 'ו:science'),
(1006, 'משרידי גוף של בעלי חיים ששקעו לקרקעית הים לפני שנים רבות', 'ו:science'),
(1007, 'כל היצורים החיים – צמחים, בעלי חיים ובני אדם', 'ו:science'),
(1008, 'תנועה ממקום למקום', 'ו:science'),
(1009, 'הזנה', 'ו:science'),
(1010, 'לא נכון', 'ו:science'),
(1011, 'לגדול ולהתפתח', 'ו:science'),
(1012, 'בכל התחומים – רפואה, תחבורה, חקלאות, תקשורת ותעשייה', 'ו:science'),
(1013, 'פטיש', 'ו:science'),
(1014, 'טענה ונימוקים', 'ו:science'),
(1015, 'נימוק', 'ו:science'),
(1016, 'האנרגיה שמספק הזרם החשמלי', 'ו:science'),
(1017, 'גורם להם להתחמם – לעלות בטמפרטורה', 'ו:science'),
(1018, 'השמש', 'ו:science'),
(1019, 'במעמקי האדמה – הרי געש ונביעות מים חמים', 'ו:science'),
(1020, 'אנרגיה חשמלית', 'ו:science'),
(1021, 'האנרגיה שיש בכל סוגי האור', 'ו:science'),
(1022, 'צמחים ירוקים', 'ו:science'),
(1023, 'בחומרים – במזון ובחומרי דלק', 'ו:science'),
(1024, 'פחם אבן', 'ו:science'),
(1025, 'נכון', 'ו:science'),
(1026, 'נכון', 'ו:science'),
(1027, 'אנרגיית תנועה', 'ו:science'),
(1028, 'אנרגיית קול', 'ו:science'),
(1029, 'אנרגיית תנועה', 'ו:science'),
(1030, 'חום', 'ו:science'),
(1031, 'נכון', 'ו:science'),
(1032, 'אנרגיה עוברת מגוף לגוף, וסוג האנרגיה לא משתנה', 'ו:science'),
(1033, 'המשטח חם – חום עבר מהכוס לשולחן', 'ו:science'),
(1034, 'לא נכון', 'ו:science'),
(1035, 'אנרגיית התנועה של הרוח עוברת לשבשבת', 'ו:science'),
(1036, 'אנרגיה הופכת מסוג אחד לסוג אחר', 'ו:science'),
(1037, 'לאור ולחום', 'ו:science'),
(1038, 'האנרגיה הכימית בשרירים הופכת לאנרגיית התנועה של הגלגלים', 'ו:science'),
(1039, 'אנרגיית התנועה של המנוע', 'ו:science'),
(1040, 'נכון', 'ו:science'),
(1041, 'אנרגיה כימית הופכת לחום ולאור', 'ו:science'),
(1042, 'אנרגיה חשמלית הופכת לאנרגיית תנועה', 'ו:science'),
(1043, 'אנרגיית האור של השמש הופכת לחום שמחמם את המים', 'ו:science'),
(1044, 'מעבר – אנרגיית התנועה של הרוח עוברת לסירה', 'ו:science'),
(1045, 'אנרגיית תנועה (וגם לחום)', 'ו:science'),
(1046, 'אנרגיה חשמלית הופכת לחום', 'ו:science'),
(1047, 'נר דולק', 'ו:science'),
(1048, 'משאבי טבע שמהם מפיקים את סוגי האנרגיה שצריך', 'ו:science'),
(1049, 'מאנרגיית האור של השמש', 'ו:science'),
(1050, 'מאנרגיית התנועה של המים', 'ו:science'),
(1051, 'מהאנרגיה הכימית שבהם', 'ו:science'),
(1052, 'שרירים', 'ו:science'),
(1053, 'רוח', 'ו:science'),
(1054, 'מקור שאפשר להשתמש בו בלי הגבלה – הוא לא נגמר', 'ו:science'),
(1055, 'פחם אבן', 'ו:science'),
(1056, 'שמש, רוח ומים זורמים', 'ו:science'),
(1057, 'נכון', 'ו:science'),
(1058, 'נפט גולמי – בשנת 2050', 'ו:science'),
(1059, 'השמש', 'ו:science'),
(1060, 'דוד שמש, תאים סולריים וייבוש כביסה', 'ו:science'),
(1061, 'השימוש בה אינו מזהם את הסביבה', 'ו:science'),
(1062, 'כי בעלי חיים מתרבים מדור לדור', 'ו:science'),
(1063, 'הפקת חשמל', 'ו:science'),
(1064, 'הם נגמרים בעקבות השימוש בהם', 'ו:science'),
(1065, 'היא הופכת לחום ולאנרגיית אור', 'ו:science'),
(1066, 'הטבעית', 'ו:science'),
(1067, 'אי אפשר לראות אנרגיה – מסיקים עליה מתופעות', 'ו:science'),
(1068, 'משריפה של פחם או נפט', 'ו:science'),
(1069, 'נשימה, הזנה ורבייה', 'ו:science'),
(1070, 'תהליכי החיים שמאפשרים גדילה דורשים אנרגיה', 'ו:science'),
(1071, 'האנרגיה משפרת את איכות החיים בתחומים רבים', 'ו:science'),
(1072, 'נימוקים שמוכיחים אותה', 'ו:science'),
(1073, 'כולם צריכים אנרגיה כדי לפעול', 'ו:science'),
(1074, 'מההפעלה של מכשיר החשמל', 'ו:science'),
(1075, 'אנרגיה חשמלית', 'ו:science'),
(1076, 'נכון', 'ו:science'),
(1077, 'לבעור', 'ו:science'),
(1078, 'האנרגיה הכימית שבמזון', 'ו:science'),
(1079, 'אור, חום, קול ותנועה', 'ו:science'),
(1080, 'אנרגיית תנועה', 'ו:science'),
(1081, 'גוף 1 – הכוס עם המים החמים; גוף 2 – השולחן', 'ו:science'),
(1082, 'מעבר אנרגיה – חום עבר מהיד לידית', 'ו:science'),
(1083, 'לא – היא עוברת לגוף אחר או הופכת לסוג אחר', 'ו:science'),
(1084, 'המרת אנרגיה', 'ו:science'),
(1085, 'מעבר אנרגיה', 'ו:science'),
(1086, 'האנרגיה הכימית בעצים הופכת לחום ולאור', 'ו:science'),
(1087, 'חום עובר אל הקרח', 'ו:science'),
(1088, 'אנרגיית תנועה', 'ו:science'),
(1089, 'אנרגיית תנועה', 'ו:science'),
(1090, 'חשמלית', 'ו:science'),
(1091, 'שרירים', 'ו:science'),
(1092, 'חומרי דלק', 'ו:science'),
(1093, 'רוח', 'ו:science'),
(1094, 'מתכלה', 'ו:science'),
(1095, 'כי המקורות המתכלים ייגמרו, והם גם מזהמים', 'ו:science'),
(1096, 'היא זמינה רק בשעות היום, ויש מעט אמצעים טכנולוגיים לניצולה', 'ו:science'),
(1097, 'מקור: שרירים; סוג: כימית', 'ו:science'),
(1098, 'מקור: רוח; סוג: תנועה', 'ו:science'),
(1099, 'אדי מים חמים מאוד שפורצים מפתח צר', 'ו:science'),
(1100, 'מהמאה ה-18', 'ו:science'),
(1101, 'מחזור המים בטבע', 'ו:science'),
(1102, 'חומרי דלק', 'ו:science'),
(1103, 'מים זורמים', 'ו:science'),
(1104, 'כי לא בכל מקום יש נהרות ומפלים חזקים', 'ו:science')
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;

-- Grade ב (gifted-test preparation): grade_of() maps a class to its grade; duel_invite uses it and the course key 'ב:gifted'.
-- Only questions without a reading passage are in duel_key for grade ב (qids 2000+). Grades with material: ב, ה, ו, ז (Dec 2026).
create or replace function public.grade_of(p_cls text) returns text
language sql immutable as $$ select case when left(p_cls, 1) in ('ב', 'ו', 'ז') then left(p_cls, 1) else 'ה' end $$;
insert into public.duel_key (qid, answer, course) values
(2010, 'עצוב', 'ב:gifted'),
(2011, 'במהירות', 'ב:gifted'),
(2012, 'נמוך', 'ב:gifted'),
(2013, 'גזר', 'ב:gifted'),
(2014, 'המשיכה לנסות', 'ב:gifted'),
(2015, 'שבחוץ קר', 'ב:gifted'),
(2032, '75', 'ב:gifted'),
(2033, '36', 'ב:gifted'),
(2034, '89', 'ב:gifted'),
(2035, '16', 'ב:gifted'),
(2036, '56', 'ב:gifted'),
(2037, '54', 'ב:gifted'),
(2038, '7', 'ב:gifted'),
(2039, '100', 'ב:gifted'),
(2040, '9', 'ב:gifted'),
(2041, '13', 'ב:gifted'),
(2042, '18', 'ב:gifted'),
(2043, '4', 'ב:gifted'),
(2044, '2', 'ב:gifted'),
(2045, '8', 'ב:gifted'),
(2046, '5', 'ב:gifted'),
(2047, '1', 'ב:gifted'),
(2048, '4', 'ב:gifted'),
(2049, '2', 'ב:gifted'),
(2055, '8', 'ב:gifted'),
(2056, '14', 'ב:gifted'),
(2057, '30', 'ב:gifted'),
(2058, '8', 'ב:gifted'),
(2059, '12', 'ב:gifted'),
(2060, '17', 'ב:gifted'),
(2061, '10', 'ב:gifted'),
(2062, '25', 'ב:gifted'),
(2063, '9', 'ב:gifted'),
(2064, '10', 'ב:gifted'),
(2065, '15', 'ב:gifted'),
(2066, '10', 'ב:gifted'),
(2083, '28', 'ב:gifted'),
(2084, '64', 'ב:gifted'),
(2085, '56', 'ב:gifted'),
(2086, '7', 'ב:gifted'),
(2087, '8', 'ב:gifted'),
(2088, '2', 'ב:gifted'),
(2089, '6', 'ב:gifted'),
(2090, '3', 'ב:gifted'),
(2091, '6', 'ב:gifted'),
(2092, '3', 'ב:gifted'),
(2093, '3', 'ב:gifted'),
(2097, '5', 'ב:gifted'),
(2098, '15 שקלים', 'ב:gifted'),
(2099, '19', 'ב:gifted'),
(2100, '120 שקלים', 'ב:gifted'),
(2101, '17 שקלים', 'ב:gifted'),
(2102, '13', 'ב:gifted'),
(2103, '14', 'ב:gifted'),
(2104, '16', 'ב:gifted'),
(2105, '20', 'ב:gifted')
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;
insert into public.duel_key (qid, answer, course) values
(2000, '', 'retired'),
(2001, '', 'retired'),
(2002, '', 'retired'),
(2003, '', 'retired'),
(2004, '', 'retired'),
(2005, '', 'retired'),
(2006, 'הרגיש עצוב כי משהו לא קרה כמו שרצה', 'ב:gifted'),
(2007, 'פזיז', 'ב:gifted'),
(2008, 'תפוח', 'ב:gifted'),
(2009, 'התמדה מביאה הצלחה', 'ב:gifted'),
(2010, '', 'retired'),
(2011, '', 'retired'),
(2012, '', 'retired'),
(2013, '', 'retired'),
(2014, '', 'retired'),
(2015, '', 'retired'),
(2016, '', 'retired'),
(2017, '', 'retired'),
(2018, '', 'retired'),
(2019, '', 'retired'),
(2020, '', 'retired'),
(2021, '', 'retired'),
(2022, '', 'retired'),
(2023, '', 'retired'),
(2024, '85', 'ב:gifted'),
(2025, '27', 'ב:gifted'),
(2026, '64', 'ב:gifted'),
(2027, '63', 'ב:gifted'),
(2028, '88', 'ב:gifted'),
(2029, '9', 'ב:gifted'),
(2030, '3', 'ב:gifted'),
(2031, '4', 'ב:gifted'),
(2032, '7', 'ב:gifted'),
(2033, '7', 'ב:gifted'),
(2034, '4', 'ב:gifted'),
(2035, '20', 'ב:gifted'),
(2036, '10', 'ב:gifted'),
(2037, '4', 'ב:gifted'),
(2038, '2', 'ב:gifted'),
(2039, '7', 'ב:gifted'),
(2040, '4', 'ב:gifted'),
(2041, '5', 'ב:gifted'),
(2042, '4', 'ב:gifted'),
(2043, '9', 'ב:gifted'),
(2044, '', 'retired'),
(2045, '', 'retired'),
(2046, '', 'retired'),
(2047, '', 'retired'),
(2048, '8 ₪', 'ב:gifted'),
(2049, '21', 'ב:gifted'),
(2050, '16', 'ב:gifted'),
(2051, '4', 'ב:gifted'),
(2052, '23', 'ב:gifted'),
(2053, '100 ₪', 'ב:gifted'),
(2054, '32', 'ב:gifted'),
(2055, '16', 'ב:gifted'),
(2056, '14', 'ב:gifted'),
(2057, '36', 'ב:gifted'),
(2058, '18', 'ב:gifted'),
(2059, '25', 'ב:gifted'),
(2060, '+3, −1 לסירוגין', 'ב:gifted'),
(2061, '', 'retired'),
(2062, '', 'retired'),
(2063, '', 'retired'),
(2064, '', 'retired'),
(2065, 'עבד קשה והרבה', 'ב:gifted'),
(2066, 'שקט מאוד', 'ב:gifted'),
(2067, '', 'retired'),
(2068, '', 'retired'),
(2069, '', 'retired'),
(2070, '', 'retired'),
(2071, '', 'retired'),
(2072, '', 'retired'),
(2073, '', 'retired'),
(2074, '', 'retired'),
(2075, '35', 'ב:gifted'),
(2076, '80', 'ב:gifted'),
(2077, '9', 'ב:gifted'),
(2078, '4', 'ב:gifted'),
(2079, '5', 'ב:gifted'),
(2080, '4', 'ב:gifted'),
(2081, '4', 'ב:gifted'),
(2082, '12', 'ב:gifted'),
(2083, '6', 'ב:gifted'),
(2084, '3', 'ב:gifted'),
(2085, '3', 'ב:gifted'),
(2086, '', 'retired'),
(2087, '', 'retired'),
(2088, '', 'retired'),
(2089, '17', 'ב:gifted'),
(2090, '80 ₪', 'ב:gifted'),
(2091, '26', 'ב:gifted'),
(2092, '13', 'ב:gifted'),
(2093, '25', 'ב:gifted'),
(2094, '56', 'ב:gifted'),
(2095, '16', 'ב:gifted'),
(2096, '17', 'ב:gifted'),
(2097, '', 'retired'),
(2098, '', 'retired'),
(2099, '', 'retired'),
(2100, '', 'retired'),
(2101, '', 'retired'),
(2102, '', 'retired'),
(2103, '', 'retired'),
(2104, '', 'retired'),
(2105, '', 'retired')
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;
insert into public.duel_key (qid, answer, course) values
(2200, '58', 'ב:gifted'),
(2201, '24', 'ב:gifted'),
(2202, '49', 'ב:gifted'),
(2203, '66', 'ב:gifted'),
(2204, '35', 'ב:gifted'),
(2205, '49', 'ב:gifted'),
(2206, '70', 'ב:gifted'),
(2207, '57', 'ב:gifted'),
(2208, '42', 'ב:gifted'),
(2209, '72', 'ב:gifted'),
(2210, '49', 'ב:gifted'),
(2211, '81', 'ב:gifted'),
(2212, '60', 'ב:gifted'),
(2213, '36', 'ב:gifted'),
(2214, '64', 'ב:gifted'),
(2215, '36', 'ב:gifted'),
(2216, '27', 'ב:gifted'),
(2217, '35', 'ב:gifted'),
(2218, '9', 'ב:gifted'),
(2219, '6', 'ב:gifted'),
(2220, '45', 'ב:gifted'),
(2221, '7', 'ב:gifted'),
(2222, '43', 'ב:gifted'),
(2223, '9', 'ב:gifted'),
(2224, '2', 'ב:gifted'),
(2225, '29', 'ב:gifted'),
(2226, '15', 'ב:gifted'),
(2227, '29', 'ב:gifted'),
(2228, '34', 'ב:gifted'),
(2229, '16', 'ב:gifted'),
(2230, '57', 'ב:gifted'),
(2231, '37', 'ב:gifted'),
(2232, '19', 'ב:gifted'),
(2233, '6', 'ב:gifted'),
(2234, '7', 'ב:gifted'),
(2235, '23', 'ב:gifted'),
(2236, '23', 'ב:gifted'),
(2237, '2', 'ב:gifted'),
(2238, '3', 'ב:gifted'),
(2239, '4', 'ב:gifted'),
(2240, '9', 'ב:gifted'),
(2241, '4', 'ב:gifted'),
(2242, '7', 'ב:gifted'),
(2243, '6', 'ב:gifted'),
(2244, '4', 'ב:gifted'),
(2245, '6', 'ב:gifted'),
(2246, '5', 'ב:gifted'),
(2247, '4', 'ב:gifted'),
(2248, '5', 'ב:gifted'),
(2249, '5', 'ב:gifted'),
(2250, '3', 'ב:gifted'),
(2251, '3', 'ב:gifted'),
(2252, '6', 'ב:gifted'),
(2253, '6', 'ב:gifted'),
(2254, '10', 'ב:gifted'),
(2255, '15', 'ב:gifted'),
(2256, '23', 'ב:gifted'),
(2257, '54 ו-45', 'ב:gifted'),
(2258, '−6 כל פעם', 'ב:gifted'),
(2259, '13 ו-21', 'ב:gifted'),
(2260, '7', 'ב:gifted'),
(2261, '8 ו-23', 'ב:gifted'),
(2262, '24', 'ב:gifted'),
(2263, 'כל פעם כפול 2', 'ב:gifted'),
(2264, '20', 'ב:gifted'),
(2265, '28', 'ב:gifted'),
(2266, '72', 'ב:gifted'),
(2267, '5', 'ב:gifted'),
(2268, '33', 'ב:gifted'),
(2269, '27', 'ב:gifted'),
(2270, '30', 'ב:gifted'),
(2271, '93', 'ב:gifted'),
(2272, '38', 'ב:gifted'),
(2273, '83', 'ב:gifted'),
(2274, '36', 'ב:gifted'),
(2275, '64', 'ב:gifted'),
(2276, '51', 'ב:gifted'),
(2277, '52', 'ב:gifted'),
(2278, '44', 'ב:gifted'),
(2279, '8', 'ב:gifted'),
(2280, '6', 'ב:gifted'),
(2281, '6', 'ב:gifted'),
(2282, '4', 'ב:gifted'),
(2283, '7', 'ב:gifted'),
(2284, '9', 'ב:gifted'),
(2285, '4', 'ב:gifted'),
(2286, '3', 'ב:gifted'),
(2287, '33', 'ב:gifted'),
(2288, '71', 'ב:gifted'),
(2289, '6', 'ב:gifted'),
(2290, '28', 'ב:gifted'),
(2291, '76', 'ב:gifted'),
(2292, '40', 'ב:gifted'),
(2293, '32', 'ב:gifted'),
(2294, '18', 'ב:gifted'),
(2295, '13', 'ב:gifted'),
(2296, '9', 'ב:gifted'),
(2297, '7', 'ב:gifted'),
(2298, '20', 'ב:gifted'),
(2299, '28', 'ב:gifted'),
(2300, '32', 'ב:gifted'),
(2301, '3', 'ב:gifted'),
(2302, '7', 'ב:gifted'),
(2303, '37', 'ב:gifted'),
(2304, '7', 'ב:gifted'),
(2305, '17', 'ב:gifted'),
(2306, '20', 'ב:gifted'),
(2307, '16', 'ב:gifted'),
(2308, '23', 'ב:gifted'),
(2309, '2', 'ב:gifted'),
(2310, '11', 'ב:gifted'),
(2311, '51', 'ב:gifted'),
(2312, '5', 'ב:gifted'),
(2313, '7', 'ב:gifted'),
(2314, '7', 'ב:gifted'),
(2315, '5', 'ב:gifted'),
(2316, '7', 'ב:gifted'),
(2317, '3', 'ב:gifted'),
(2318, '5', 'ב:gifted'),
(2319, '4', 'ב:gifted'),
(2320, '4', 'ב:gifted'),
(2321, '6', 'ב:gifted'),
(2322, '7', 'ב:gifted'),
(2323, '4', 'ב:gifted'),
(2324, '12', 'ב:gifted'),
(2325, '14', 'ב:gifted'),
(2326, '18', 'ב:gifted'),
(2327, '26', 'ב:gifted'),
(2328, '60', 'ב:gifted'),
(2329, '7', 'ב:gifted'),
(2330, '32', 'ב:gifted'),
(2331, 'ההפרש גדל ב-1 כל פעם', 'ב:gifted'),
(2332, '27', 'ב:gifted'),
(2333, '4 ו-32', 'ב:gifted'),
(2334, '60', 'ב:gifted'),
(2335, '26 ו-53', 'ב:gifted'),
(2336, '9', 'ב:gifted'),
(2337, '30', 'ב:gifted'),
(2338, '60', 'ב:gifted'),
(2339, '17', 'ב:gifted'),
(2340, '18', 'ב:gifted'),
(2341, '7', 'ב:gifted')
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;
insert into public.duel_key (qid, answer, course) values
(3000, 'על / בערך', 'ו:english'),
(3001, 'afraid', 'ו:english'),
(3002, 'להגיע', 'ו:english'),
(3003, 'catch (a train)', 'ו:english'),
(3004, 'נוח', 'ו:english'),
(3005, 'cost', 'ו:english'),
(3006, 'להחליט', 'ו:english'),
(3007, 'directly', 'ו:english'),
(3008, 'לרדת (מאוטובוס, מרכבת)', 'ו:english'),
(3009, 'get on', 'ו:english'),
(3010, 'להכות, לפגוע', 'ו:english'),
(3011, 'island', 'ו:english'),
(3012, 'לאהוב', 'ו:english'),
(3013, 'million', 'ו:english'),
(3014, 'catch', 'ו:english'),
(3015, 'comfortable', 'ו:english'),
(3016, 'get off', 'ו:english'),
(3017, 'הר', 'ו:english'),
(3018, 'nature', 'ו:english'),
(3019, 'לבחור, לקטוף', 'ו:english'),
(3020, 'popular', 'ו:english'),
(3021, 'לחזור', 'ו:english'),
(3022, 'saw', 'ו:english'),
(3023, 'עדיין', 'ו:english'),
(3024, 'take (something) away', 'ו:english'),
(3025, 'לצלם', 'ו:english'),
(3026, 'take a train', 'ו:english'),
(3027, 'קבוצה', 'ו:english'),
(3028, 'the cold', 'ו:english'),
(3029, 'מבקר, אורח', 'ו:english'),
(3030, 'welcome', 'ו:english'),
(3031, 'nature', 'ו:english'),
(3032, 'thousand', 'ו:english'),
(3033, 'order', 'ו:english'),
(3034, 'thousand', 'ו:english'),
(3035, 'זמן מה', 'ו:english'),
(3036, 'against', 'ו:english'),
(3037, 'כמעט', 'ו:english'),
(3038, 'believe', 'ו:english'),
(3039, 'לאסוף', 'ו:english'),
(3040, 'come home', 'ו:english'),
(3041, 'יכול היה', 'ו:english'),
(3042, 'date', 'ו:english'),
(3043, 'להרגיש טוב', 'ו:english'),
(3044, 'full', 'ו:english'),
(3045, 'לחלות בשפעת', 'ו:english'),
(3046, 'if', 'ו:english'),
(3047, 'להזמין (אורח)', 'ו:english'),
(3048, 'got', 'ו:english'),
(3049, 'Both', 'ו:english'),
(3050, 'instead', 'ו:english'),
(3051, 'לשמור', 'ו:english'),
(3052, 'kiss', 'ו:english'),
(3053, 'להתכוון, פירושו', 'ו:english'),
(3054, 'medical', 'ו:english'),
(3055, 'להחמיץ, להתגעגע', 'ו:english'),
(3056, 'much', 'ו:english'),
(3057, 'רק', 'ו:english'),
(3058, 'perfect', 'ו:english'),
(3059, 'באמת', 'ו:english'),
(3060, 'see', 'ו:english'),
(3061, 'אז, לכן, כל כך', 'ו:english'),
(3062, 'sorry', 'ו:english'),
(3063, 'לספר סיפור', 'ו:english'),
(3064, 'miss', 'ו:english'),
(3065, 'tasty', 'ו:english'),
(3066, 'tells', 'ו:english'),
(3067, 'nurse', 'ו:english'),
(3068, 'am', 'ו:english'),
(3069, 'are', 'ו:english'),
(3070, 'aren''t', 'ו:english'),
(3071, 'are', 'ו:english'),
(3072, 'isn''t', 'ו:english'),
(3073, 'Is', 'ו:english'),
(3074, 'has', 'ו:english'),
(3075, 'has', 'ו:english'),
(3076, 'has', 'ו:english'),
(3077, 'have', 'ו:english'),
(3078, 'misses', 'ו:english'),
(3079, 'watches', 'ו:english'),
(3080, 'buy', 'ו:english'),
(3081, 'do', 'ו:english'),
(3082, 'cries', 'ו:english'),
(3083, 'plays', 'ו:english'),
(3084, 'fixes', 'ו:english'),
(3085, 'noun – שם עצם', 'ו:english'),
(3086, 'adjective – שם תואר', 'ו:english'),
(3087, 'verb – פועל', 'ו:english'),
(3088, 'excellent', 'ו:english'),
(3089, 'date', 'ו:english'),
(3090, 'My name is Ron. I live in Ashdod.', 'ו:english'),
(3091, 'My birthday is in August.', 'ו:english'),
(3092, 'I', 'ו:english'),
(3093, 'I go to school by bus.', 'ו:english'),
(3094, 'הדוד שלי מצלם ציפורים.', 'ו:english'),
(3095, 'האוטובוס מלא בילדים.', 'ו:english'),
(3096, 'האופניים החדשים עולים 900 שקלים.', 'ו:english'),
(3097, 'His name is Rex.', 'ו:english'),
(3112, 'מפחד', 'ו:english'),
(3113, 'כל דבר / משהו', 'ו:english'),
(3114, 'לתפוס (רכבת)', 'ו:english'),
(3115, 'חכם, פיקח', 'ו:english'),
(3116, 'לעלות (מחיר)', 'ו:english'),
(3117, '... יקר/ה (בפתיחת מכתב)', 'ו:english'),
(3118, 'ישירות', 'ו:english'),
(3119, 'מפורסם', 'ו:english'),
(3120, 'לעלות (על אוטובוס, רכבת)', 'ו:english'),
(3121, 'שמח', 'ו:english'),
(3122, 'אי', 'ו:english'),
(3123, 'לעזוב, לצאת', 'ו:english'),
(3124, 'מיליון', 'ו:english'),
(3125, 'מגיעים', 'ו:english'),
(3126, 'famous', 'ו:english'),
(3127, 'cost', 'ו:english'),
(3128, 'famous', 'ו:english'),
(3129, 'טבע', 'ו:english'),
(3130, 'להזמין (אוכל)', 'ו:english'),
(3131, 'פופולרי, אהוב', 'ו:english'),
(3132, 'סיבה', 'ו:english'),
(3133, 'ראה (עבר של see)', 'ו:english'),
(3134, 'כמה, מספר', 'ו:english'),
(3135, 'לקחת (משהו) איתך', 'ו:english'),
(3136, 'להוריד (בגד, נעליים)', 'ו:english'),
(3137, 'לנסוע ברכבת', 'ו:english'),
(3138, 'שמור/שמרי על עצמך!', 'ו:english'),
(3139, 'הקור', 'ו:english'),
(3140, 'אלף', 'ו:english'),
(3141, 'ברוך הבא', 'ו:english'),
(3142, 'take off', 'ו:english'),
(3143, 'team', 'ו:english'),
(3144, 'still', 'ו:english'),
(3145, 'nature', 'ו:english'),
(3146, 'נגד', 'ו:english'),
(3147, 'כל הזמן', 'ו:english'),
(3148, 'להאמין', 'ו:english'),
(3149, 'שניהם', 'ו:english'),
(3150, 'לחזור הביתה', 'ו:english'),
(3151, 'תחרות', 'ו:english'),
(3152, 'תאריך', 'ו:english'),
(3153, 'מצוין', 'ו:english'),
(3154, 'מלא', 'ו:english'),
(3155, 'להחלים, להשתפר', 'ו:english'),
(3156, 'אם', 'ו:english'),
(3157, 'במקום', 'ו:english'),
(3158, 'feel', 'ו:english'),
(3159, 'collect', 'ו:english'),
(3160, 'full', 'ו:english'),
(3161, 'full', 'ו:english'),
(3162, 'נשיקה, לנשק', 'ו:english'),
(3163, 'לטעות', 'ו:english'),
(3164, 'רפואי', 'ו:english'),
(3165, 'הודעה', 'ו:english'),
(3166, 'הרבה', 'ו:english'),
(3167, 'אח/ות (רפואי)', 'ו:english'),
(3168, 'מושלם', 'ו:english'),
(3169, 'כיס', 'ו:english'),
(3170, 'לראות', 'ו:english'),
(3171, 'צריך, כדאי', 'ו:english'),
(3172, 'מצטער', 'ו:english'),
(3173, 'טעים', 'ו:english'),
(3174, 'should', 'ו:english'),
(3175, 'pockets', 'ו:english'),
(3176, 'sorry', 'ו:english'),
(3177, 'make', 'ו:english'),
(3178, 'are', 'ו:english'),
(3179, 'isn''t', 'ו:english'),
(3180, 'is', 'ו:english'),
(3181, 'is', 'ו:english'),
(3182, 'are', 'ו:english'),
(3183, 'am not', 'ו:english'),
(3184, 'have', 'ו:english'),
(3185, 'have', 'ו:english'),
(3186, 'have', 'ו:english'),
(3187, 'has', 'ו:english'),
(3188, 'goes', 'ו:english'),
(3189, 'studies', 'ו:english'),
(3190, 'ride', 'ו:english'),
(3191, 'drinks', 'ו:english'),
(3192, 'brushes', 'ו:english'),
(3193, 'tells', 'ו:english'),
(3194, 'She plays the guitar.', 'ו:english'),
(3195, 'verb – פועל', 'ו:english'),
(3196, 'noun – שם עצם', 'ו:english'),
(3197, 'adjective – שם תואר', 'ו:english'),
(3198, 'leave', 'ו:english'),
(3199, 'miss', 'ו:english'),
(3200, 'I have a dance class on Wednesdays.', 'ו:english'),
(3201, 'tel aviv', 'ו:english'),
(3202, 'Noa and I are friends.', 'ו:english'),
(3203, 'Dana has a white cat.', 'ו:english'),
(3204, 'אחותי שרה כל הזמן.', 'ו:english'),
(3205, 'אנחנו יורדים מהרכבת בחיפה.', 'ו:english'),
(3206, 'They''re on the table.', 'ו:english'),
(3207, 'Dear Ken,', 'ו:english')
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;

-- Subjects: a child has a row per subject ("<id>" = the grade's first subject, "<id>~english" = English, ...).
-- subject_of(id) is exposed in results_public as "subject"; duel_invite allows only the same grade and subject
-- and draws questions from duel_key.course = '<grade>:<subject>' ('ב:gifted' for grade ב).
create or replace function public.subject_of(p_id text) returns text
language sql immutable as $$ select nullif(split_part(p_id, '~', 2), '') $$;

-- grade ה · שפה (rows "<id>~hebrew"): no duels – every question needs a reading passage. duel_invite returns reason 'no_duels'.

-- grade ה · English (rows "<id>~english" of grade ה): mc questions without a passage and not typed, qids 4000+. Regenerate when the questions change.
delete from public.duel_key where course = 'ה:english';
insert into public.duel_key (qid, answer, course) values
(4000, 'הרבה', 'ה:english'),
(4001, 'goal', 'ה:english'),
(4002, 'לבעוט', 'ה:english'),
(4003, 'song', 'ה:english'),
(4004, 'גם', 'ה:english'),
(4005, 'hobby', 'ה:english'),
(4006, 'פסנתר', 'ה:english'),
(4007, 'subject', 'ה:english'),
(4008, 'רחוק', 'ה:english'),
(4009, 'Israel', 'ה:english'),
(4010, 'לשחק / לנגן', 'ה:english'),
(4011, 'age', 'ה:english'),
(4012, 'דירה', 'ה:english'),
(4013, 'like', 'ה:english'),
(4014, 'בקרוב', 'ה:english'),
(4015, 'bathroom', 'ה:english'),
(4016, 'גיטרה', 'ה:english'),
(4017, 'same', 'ה:english'),
(4018, 'ללמד', 'ה:english'),
(4019, 'building', 'ה:english'),
(4020, 'שלה', 'ה:english'),
(4021, 'sofa', 'ה:english'),
(4022, 'אסלה, שירותים', 'ה:english'),
(4023, 'about', 'ה:english'),
(4024, 'כל', 'ה:english'),
(4025, 'special', 'ה:english'),
(4026, 'שלהם / שלהן', 'ה:english'),
(4027, 'classroom', 'ה:english'),
(4028, 'ארבעים', 'ה:english'),
(4029, 'student', 'ה:english'),
(4030, 'טיול, מסע', 'ה:english'),
(4031, 'dining room', 'ה:english'),
(4032, 'אחר', 'ה:english'),
(4033, 'study', 'ה:english'),
(4034, 'לחכות', 'ה:english'),
(4035, 'candy', 'ה:english'),
(4036, 'כולם', 'ה:english'),
(4037, 'July', 'ה:english'),
(4038, 'מתוק', 'ה:english'),
(4039, 'date', 'ה:english'),
(4040, 'קמח', 'ה:english'),
(4041, 'outside', 'ה:english'),
(4042, 'אז, אחר כך', 'ה:english'),
(4043, 'do', 'ה:english'),
(4044, 'לתת', 'ה:english'),
(4045, 'ready', 'ה:english'),
(4046, 'לזרוק', 'ה:english'),
(4047, 'צבע', 'ה:english'),
(4048, 'ask', 'ה:english'),
(4049, 'אלפבית', 'ה:english'),
(4050, 'ruler', 'ה:english'),
(4051, 'לספור', 'ה:english'),
(4052, 'answer', 'ה:english'),
(4053, 'עמוד (בספר)', 'ה:english'),
(4054, 'letter', 'ה:english'),
(4055, 'שאלה', 'ה:english'),
(4056, 'sentence', 'ה:english'),
(4057, 'מילה', 'ה:english'),
(4058, 'notebook', 'ה:english'),
(4059, 'עיפרון', 'ה:english'),
(4060, 'school', 'ה:english'),
(4061, 'מורה', 'ה:english'),
(4062, 'book', 'ה:english'),
(4063, 'ילדה', 'ה:english'),
(4064, 'boy', 'ה:english'),
(4065, 'אישה', 'ה:english'),
(4066, 'man', 'ה:english'),
(4067, 'ילדים', 'ה:english'),
(4068, 'grandmother', 'ה:english'),
(4069, 'סבא', 'ה:english'),
(4070, 'brother', 'ה:english'),
(4071, 'אחות', 'ה:english'),
(4072, 'Mom', 'ה:english'),
(4073, 'אבא', 'ה:english'),
(4074, 'friend', 'ה:english'),
(4075, 'משפחה', 'ה:english'),
(4076, 'baby', 'ה:english'),
(4077, 'מכונית', 'ה:english'),
(4078, 'bird', 'ה:english'),
(4079, 'כלב', 'ה:english'),
(4080, 'cat', 'ה:english'),
(4081, 'בית', 'ה:english'),
(4082, 'computer', 'ה:english'),
(4083, 'כריך, סנדוויץ''', 'ה:english'),
(4084, 'garden', 'ה:english'),
(4085, 'מצחיק', 'ה:english'),
(4086, 'cold', 'ה:english'),
(4087, 'רעב', 'ה:english'),
(4088, 'wet', 'ה:english'),
(4089, 'שמח', 'ה:english'),
(4090, 'sad', 'ה:english'),
(4091, 'עייף', 'ה:english'),
(4092, 'warm', 'ה:english'),
(4093, 'גדול', 'ה:english'),
(4094, 'small', 'ה:english'),
(4095, 'piano', 'ה:english'),
(4096, 'subject', 'ה:english'),
(4097, 'bathroom', 'ה:english'),
(4098, 'sofa', 'ה:english'),
(4099, 'dining room', 'ה:english'),
(4100, 'forty', 'ה:english'),
(4101, 'flour', 'ה:english'),
(4102, 'sweet', 'ה:english'),
(4103, 'age', 'ה:english'),
(4104, 'outside', 'ה:english'),
(4105, 'a notebook', 'ה:english'),
(4106, 'a ruler', 'ה:english'),
(4107, 'a bird', 'ה:english'),
(4108, 'grandmother', 'ה:english'),
(4109, 'hungry', 'ה:english'),
(4110, 'tired', 'ה:english'),
(4111, 'subject', 'ה:english'),
(4112, 'a lot of', 'ה:english'),
(4113, 'wait', 'ה:english'),
(4114, 'trip', 'ה:english'),
(4115, 'same', 'ה:english'),
(4116, 'their', 'ה:english'),
(4117, 'give', 'ה:english'),
(4118, 'Everyone', 'ה:english'),
(4119, 'teaches', 'ה:english'),
(4120, 'flat', 'ה:english'),
(4121, 'אני', 'ה:english'),
(4122, 'אתה / את', 'ה:english'),
(4123, 'הוא', 'ה:english'),
(4124, 'היא', 'ה:english'),
(4125, 'זה / זאת (חפץ או חיה)', 'ה:english'),
(4126, 'אנחנו', 'ה:english'),
(4127, 'הם / הן', 'ה:english'),
(4128, 'we', 'ה:english'),
(4129, 'you', 'ה:english'),
(4130, 'I', 'ה:english'),
(4131, 'she', 'ה:english'),
(4132, 'it', 'ה:english'),
(4133, 'we', 'ה:english'),
(4134, 'he', 'ה:english'),
(4135, 'they', 'ה:english'),
(4136, 'you', 'ה:english'),
(4137, 'she', 'ה:english'),
(4138, 'he', 'ה:english'),
(4139, 'it', 'ה:english'),
(4140, 'they', 'ה:english'),
(4141, 'we', 'ה:english'),
(4142, 'you', 'ה:english'),
(4143, 'she', 'ה:english'),
(4144, 'they', 'ה:english'),
(4145, 'it', 'ה:english'),
(4146, 'it', 'ה:english'),
(4147, 'we', 'ה:english'),
(4148, 'he', 'ה:english'),
(4149, 'she', 'ה:english'),
(4150, 'they', 'ה:english'),
(4151, 'it', 'ה:english'),
(4152, 'you', 'ה:english'),
(4153, 'he', 'ה:english'),
(4154, 'am', 'ה:english'),
(4155, 'is', 'ה:english'),
(4156, 'are', 'ה:english'),
(4157, 'are', 'ה:english'),
(4158, 'is', 'ה:english'),
(4159, 'is', 'ה:english'),
(4160, 'are', 'ה:english'),
(4161, 'are', 'ה:english'),
(4162, 'is', 'ה:english'),
(4163, 'are', 'ה:english'),
(4164, 'is', 'ה:english'),
(4165, 'am', 'ה:english'),
(4166, 'I am', 'ה:english'),
(4167, 'They are', 'ה:english'),
(4168, 'She is', 'ה:english'),
(4169, 'aren''t', 'ה:english'),
(4170, 'isn''t', 'ה:english'),
(4171, 'am not', 'ה:english'),
(4172, 'She', 'ה:english'),
(4173, 'It', 'ה:english'),
(4174, 'We', 'ה:english'),
(4175, 'They', 'ה:english'),
(4176, 'her', 'ה:english'),
(4177, 'His', 'ה:english'),
(4178, 'Their', 'ה:english'),
(4179, 'Our', 'ה:english'),
(4180, 'My', 'ה:english'),
(4181, 'שלה', 'ה:english'),
(4182, 'שלהם / שלהן', 'ה:english'),
(4183, 'their sofa', 'ה:english'),
(4184, 'is', 'ה:english'),
(4185, 'are', 'ה:english'),
(4186, 'am', 'ה:english'),
(4187, 'are', 'ה:english'),
(4188, 'is', 'ה:english'),
(4189, 'are', 'ה:english'),
(4190, 'He isn''t', 'ה:english'),
(4191, 'I''m not', 'ה:english'),
(4192, 'They aren''t', 'ה:english'),
(4193, 'It isn''t', 'ה:english'),
(4194, 'aren''t', 'ה:english'),
(4195, 'am not', 'ה:english'),
(4196, 'isn''t', 'ה:english'),
(4197, 'aren''t', 'ה:english'),
(4198, 'aren''t', 'ה:english'),
(4199, 'aren''t', 'ה:english'),
(4200, 'isn''t', 'ה:english'),
(4201, 'am not', 'ה:english'),
(4202, 'aren''t', 'ה:english'),
(4203, 'isn''t', 'ה:english'),
(4204, 'אנחנו לא רעבים.', 'ה:english'),
(4205, 'היא לא המורה שלי.', 'ה:english'),
(4206, 'הם לא מפחדים.', 'ה:english'),
(4207, 'אני לא בבית הספר.', 'ה:english'),
(4208, 'גבוה', 'ה:english'),
(4209, 'short', 'ה:english'),
(4210, 'שמן', 'ה:english'),
(4211, 'thin', 'ה:english'),
(4212, 'צעיר', 'ה:english'),
(4213, 'old', 'ה:english'),
(4214, 'חזק', 'ה:english'),
(4215, 'kind', 'ה:english'),
(4216, 'חכם', 'ה:english'),
(4217, 'beautiful', 'ה:english'),
(4218, 'חמוד', 'ה:english'),
(4219, 'thirsty', 'ה:english'),
(4220, 'כועס', 'ה:english'),
(4221, 'scared', 'ה:english'),
(4222, 'short', 'ה:english'),
(4223, 'dirty', 'ה:english'),
(4224, 'old', 'ה:english'),
(4225, 'sad', 'ה:english'),
(4226, 'The girls are happy.', 'ה:english'),
(4233, 'She is tall.', 'ה:english'),
(4234, 'We aren''t hungry.', 'ה:english'),
(4235, 'My friends are kind.', 'ה:english'),
(4466, 'am', 'ה:english'),
(4467, 'is', 'ה:english'),
(4468, 'are', 'ה:english'),
(4469, 'is', 'ה:english'),
(4470, 'are', 'ה:english'),
(4471, 'are', 'ה:english'),
(4472, 'is', 'ה:english'),
(4473, 'am', 'ה:english'),
(4474, 'are', 'ה:english'),
(4475, 'is', 'ה:english'),
(4476, 'is', 'ה:english'),
(4477, 'are', 'ה:english'),
(4478, 'are', 'ה:english'),
(4479, 'is', 'ה:english'),
(4480, 'are', 'ה:english'),
(4481, 'am', 'ה:english'),
(4482, 'is', 'ה:english'),
(4483, 'are', 'ה:english'),
(4484, 'is', 'ה:english'),
(4485, 'are', 'ה:english'),
(4486, 'is', 'ה:english'),
(4487, 'are', 'ה:english'),
(4488, 'are', 'ה:english'),
(4489, 'is', 'ה:english'),
(4490, 'are', 'ה:english'),
(4423, 'every', 'ה:english'),
(4424, 'also', 'ה:english'),
(4425, 'עצוב', 'ה:english'),
(4426, 'לספור', 'ה:english'),
(4427, 'Their', 'ה:english'),
(4428, 'we', 'ה:english')
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;

-- grade ה · גאוגרפיה (rows "<id>~geo"): every question (mc and true/false), qids 5000+.
-- Regenerate when the questions change: node content/geo-g5/tools/duel-key.mjs
delete from public.duel_key where course = 'ה:geo';
insert into public.duel_key (qid, answer, course) values
(5000, 'ציור מוקטן של פני כדור הארץ במבט מלמעלה', 'ה:geo'),
(5001, 'דגם עגול של כדור הארץ', 'ה:geo'),
(5002, 'רואים בה את כל העולם בבת אחת ונוח לקחת אותה', 'ה:geo'),
(5003, 'נכון', 'ה:geo'),
(5004, 'מה המפה מראה ואיזה אזור', 'ה:geo'),
(5005, 'קנה המידה', 'ה:geo'),
(5006, 'לאן פונה הצפון במפה', 'ה:geo'),
(5007, 'נכון', 'ה:geo'),
(5008, 'במזרח', 'ה:geo'),
(5009, 'מזרח', 'ה:geo'),
(5010, 'במערב', 'ה:geo'),
(5011, '8 ק״מ', 'ה:geo'),
(5012, 'מפה של שכונה', 'ה:geo'),
(5013, '7', 'ה:geo'),
(5014, 'האוקיינוס השקט', 'ה:geo'),
(5015, 'אנטארקטיקה', 'ה:geo'),
(5016, 'אסיה', 'ה:geo'),
(5017, '4', 'ה:geo'),
(5018, '2', 'ה:geo'),
(5019, 'נכון', 'ה:geo'),
(5020, 'מחרס', 'ה:geo'),
(5021, 'ארצות רחוקות שרק שמעו עליהן', 'ה:geo'),
(5022, 'הפרת', 'ה:geo'),
(5023, 'מיקם מקומות בעזרת רשת של קווים', 'ה:geo'),
(5024, 'לא נכון', 'ה:geo'),
(5025, 'על רצפה של כנסייה עתיקה בירדן', 'ה:geo'),
(5026, 'ירושלים', 'ה:geo'),
(5027, 'סירות', 'ה:geo'),
(5028, 'לא נכון', 'ה:geo'),
(5029, 'אסיה', 'ה:geo'),
(5030, 'ירושלים', 'ה:geo'),
(5031, 'אירופה, אסיה ואפריקה', 'ה:geo'),
(5032, 'בשנת 1581', 'ה:geo'),
(5033, 'אמריקה', 'ה:geo'),
(5034, 'בגלל אמונות – היא נחשבה למרכז העולם', 'ה:geo'),
(5035, 'השתמשו בצילומי לוויין', 'ה:geo'),
(5036, 'נכון', 'ה:geo'),
(5037, 'לפני כ־500–600 שנה', 'ה:geo'),
(5038, 'כי היה בה "מבול" של גילויים ושל המצאות', 'ה:geo'),
(5039, 'תבלינים, משי ואבנים יקרות', 'ה:geo'),
(5040, 'את כיוון הצפון', 'ה:geo'),
(5041, 'אפשר היה להדפיס הרבה עותקים', 'ה:geo'),
(5042, 'לא נכון', 'ה:geo'),
(5043, 'ונציה', 'ה:geo'),
(5044, 'ביבשה, בדרך המשי', 'ה:geo'),
(5045, '1271', 'ה:geo'),
(5046, 'את הקיסר קובלאי חאן', 'ה:geo'),
(5047, 'מלך ומלכת ספרד', 'ה:geo'),
(5048, 'מערבה', 'ה:geo'),
(5049, 'האוקיינוס האטלנטי', 'ה:geo'),
(5050, 'לא נכון', 'ה:geo'),
(5051, 'אמריגו וספוצ׳י', 'ה:geo'),
(5052, 'פורטוגל', 'ה:geo'),
(5053, 'האוקיינוס ההודי', 'ה:geo'),
(5054, 'קליקוט', 'ה:geo'),
(5055, 'זו הייתה הדרך הראשונה בים מאירופה להודו', 'ה:geo'),
(5056, 'מגלן', 'ה:geo'),
(5057, 'מרקו פולו', 'ה:geo'),
(5058, 'אמריקה', 'ה:geo'),
(5059, 'המפליגים מדדו וציירו את החופים והמרחקים', 'ה:geo'),
(5060, 'נכון', 'ה:geo'),
(5061, 'המרכז למיפוי ישראל', 'ה:geo'),
(5062, 'קרטוגרף', 'ה:geo'),
(5063, 'צילום אוויר', 'ה:geo'),
(5064, 'ממטוס או מרחפן', 'ה:geo'),
(5065, 'ביום מעונן וגשום', 'ה:geo'),
(5066, 'צילום, פענוח, סימון, עיצוב, מפה', 'ה:geo'),
(5067, 'נכון', 'ה:geo'),
(5068, 'מזהים מה רואים בצילום האוויר', 'ה:geo'),
(5069, 'קו ארוך ואפור', 'ה:geo'),
(5070, 'שורות מסודרות של נקודות', 'ה:geo'),
(5071, 'נחל', 'ה:geo'),
(5072, 'כביש', 'ה:geo'),
(5073, 'גנים, שבילים ומתקני משחקים', 'ה:geo'),
(5074, 'המפה נעשית עמוסה וקשה להבנה', 'ה:geo'),
(5075, 'בוחרים סמלים וצבעים ובונים את המקרא', 'ה:geo'),
(5076, 'כחול', 'ה:geo'),
(5077, 'צמחייה', 'ה:geo'),
(5078, 'אפשר להגדיל ולהקטין, והיא מתעדכנת מהר', 'ה:geo'),
(5079, 'מפה מודפסת', 'ה:geo'),
(5080, 'כי נבנים כבישים ושכונות חדשים', 'ה:geo'),
(5081, 'נכון', 'ה:geo'),
(5082, 'מכשיר בחלל שמקיף את כדור הארץ', 'ה:geo'),
(5083, 'מאות קילומטרים', 'ה:geo'),
(5084, 'שטח גדול יותר', 'ה:geo'),
(5085, 'בצילום אוויר ממטוס', 'ה:geo'),
(5086, 'נכון', 'ה:geo'),
(5087, 'כהה', 'ה:geo'),
(5088, 'חצי האי סיני', 'ה:geo'),
(5089, 'הים התיכון', 'ה:geo'),
(5090, 'ירדן', 'ה:geo'),
(5091, 'יבשה מוקפת מים משלושה צדדים', 'ה:geo'),
(5092, 'מפרץ סואץ ומפרץ אילת', 'ה:geo'),
(5093, 'רואים מאיפה מגיעים עננים וסערות', 'ה:geo'),
(5094, 'שריפות ושיטפונות', 'ה:geo'),
(5095, 'לא נכון', 'ה:geo'),
(5096, 'אירופה', 'ה:geo'),
(5097, 'חצי האי האיברי', 'ה:geo'),
(5098, 'הים התיכון והאוקיינוס האטלנטי', 'ה:geo'),
(5099, 'צרפת', 'ה:geo'),
(5100, 'פורטוגל', 'ה:geo'),
(5101, 'יבשת, חלק ביבשת, ים או אוקיינוס, שכנות', 'ה:geo'),
(5102, 'אסיה', 'ה:geo'),
(5103, 'הים התיכון', 'ה:geo'),
(5104, 'לבנון', 'ה:geo'),
(5105, 'ירדן', 'ה:geo'),
(5106, 'מצרים', 'ה:geo'),
(5107, 'מפרץ אילת', 'ה:geo'),
(5108, '580 ק״מ', 'ה:geo'),
(5109, 'במקומות חמים וגשומים ליד קו המשווה', 'ה:geo'),
(5110, 'דרום אמריקה', 'ה:geo'),
(5111, 'אירופה', 'ה:geo'),
(5112, 'מפת צמחייה', 'ה:geo'),
(5113, 'נכון', 'ה:geo'),
(5114, 'אילו מדינות שכנות לספרד', 'ה:geo'),
(5115, 'למה יצא קולומבוס למסע', 'ה:geo'),
(5116, 'נכון', 'ה:geo'),
(5178, 'שטח יבשה שמוקף מים מכל הצדדים', 'ה:geo'),
(5179, 'שטח יבשה שמוקף מים משלושה צדדים ומחובר ליבשה בצד אחד', 'ה:geo'),
(5180, 'קפריסין', 'ה:geo'),
(5181, 'סיני', 'ה:geo'),
(5182, 'גרינלנד', 'ה:geo'),
(5183, 'לא נכון', 'ה:geo'),
(5184, 'שטח מים קטן מאוקיינוס, שנמצא לחופי היבשה', 'ה:geo'),
(5185, 'אוקיינוס גדול בהרבה מים', 'ה:geo'),
(5186, 'מים שמוקפים יבשה מכל הצדדים', 'ה:geo'),
(5187, 'נכון', 'ה:geo'),
(5188, 'חלק של ים או אוקיינוס שנכנס לתוך היבשה', 'ה:geo'),
(5189, 'מעבר צר של מים בין שתי יבשות, שמחבר בין שני גופי מים', 'ה:geo'),
(5190, 'את הים התיכון והאוקיינוס האטלנטי', 'ה:geo'),
(5191, 'מפרץ', 'ה:geo'),
(5192, 'תעלה חפרו בני אדם, ומצר נוצר בטבע', 'ה:geo'),
(5193, 'אִי', 'ה:geo'),
(5194, 'חצי אִי', 'ה:geo'),
(5195, 'מפרץ', 'ה:geo'),
(5196, 'מֵצַר', 'ה:geo'),
(5117, 'מפה', 'ה:geo'),
(5118, 'כי כשמשטחים כדור לדף – חלק מהצורות נמתחות', 'ה:geo'),
(5119, 'במקרא', 'ה:geo'),
(5120, 'כותרת', 'ה:geo'),
(5121, 'משמאל', 'ה:geo'),
(5122, '15 ק״מ', 'ה:geo'),
(5123, '3 ס״מ', 'ה:geo'),
(5124, 'אוסטרליה', 'ה:geo'),
(5125, 'האוקיינוס ההודי', 'ה:geo'),
(5126, '5', 'ה:geo'),
(5127, '3', 'ה:geo'),
(5128, 'לא נכון', 'ה:geo'),
(5129, '2,600', 'ה:geo'),
(5130, 'הם הכירו בעיקר את האזור שלהם', 'ה:geo'),
(5131, '1,450', 'ה:geo'),
(5132, 'זו המפה העתיקה ביותר של ארץ ישראל שנשמרה', 'ה:geo'),
(5133, 'ירושלים במרכז', 'ה:geo'),
(5134, 'נכון', 'ה:geo'),
(5135, 'כי כל העתקה נעשתה ביד', 'ה:geo'),
(5136, 'צילומי אוויר ולוויינים', 'ה:geo'),
(5137, 'הדפוס', 'ה:geo'),
(5138, 'מלכים ומלכות', 'ה:geo'),
(5139, 'נכון', 'ה:geo'),
(5140, '24', 'ה:geo'),
(5141, 'עורר באירופים רצון להגיע למזרח', 'ה:geo'),
(5142, '1492', 'ה:geo'),
(5143, 'כי חשב שהגיע להודו', 'ה:geo'),
(5144, 'לאיים באזור הים הקריבי', 'ה:geo'),
(5145, 'הקצה הדרומי של אפריקה', 'ה:geo'),
(5146, 'ואסקו דה גאמה', 'ה:geo'),
(5147, 'קולומבוס', 'ה:geo'),
(5148, 'נכון', 'ה:geo'),
(5149, 'שאפשר להקיף את כדור הארץ בהפלגה', 'ה:geo'),
(5150, 'רואים את כל השטח מלמעלה – כמו במפה', 'ה:geo'),
(5151, 'מודדים', 'ה:geo'),
(5152, 'סימון', 'ה:geo'),
(5153, 'נחל', 'ה:geo'),
(5154, 'חורשה', 'ה:geo'),
(5155, 'נכון', 'ה:geo'),
(5156, 'עיצוב', 'ה:geo'),
(5157, 'לא צריך סוללה וקליטה', 'ה:geo'),
(5158, 'קרטוגרפים', 'ה:geo'),
(5159, 'טיל', 'ה:geo'),
(5160, 'נכון', 'ה:geo'),
(5161, 'בהיר, בצבע חול', 'ה:geo'),
(5162, 'ישראל', 'ה:geo'),
(5163, 'מצרים', 'ה:geo'),
(5164, 'נהר הנילוס והשדות שלידו', 'ה:geo'),
(5165, 'רואים גם מקומות רחוקים שקשה להגיע אליהם', 'ה:geo'),
(5166, 'איך עיר גדלה', 'ה:geo'),
(5167, 'מצר גיברלטר', 'ה:geo'),
(5168, 'הפירנאים', 'ה:geo'),
(5169, 'נכון', 'ה:geo'),
(5170, 'המזרח התיכון', 'ה:geo'),
(5171, 'ספרד', 'ה:geo'),
(5172, 'כי היא קרובה למקום שבו נפגשות שלוש יבשות', 'ה:geo'),
(5173, 'מפת מזג אוויר', 'ה:geo'),
(5174, 'לא נכון', 'ה:geo'),
(5175, 'אפריקה', 'ה:geo'),
(5176, 'איפה?', 'ה:geo'),
(5177, 'בספר או באתר מידע', 'ה:geo'),
(5197, 'ים', 'ה:geo'),
(5198, 'אוקיינוס', 'ה:geo'),
(5199, 'אגם', 'ה:geo'),
(5200, 'אִי', 'ה:geo'),
(5201, 'חצי אִי', 'ה:geo'),
(5202, 'חצי אִי', 'ה:geo'),
(5203, 'חצי האי סיני', 'ה:geo'),
(5204, 'מעבר מים שבני אדם חפרו בין הים התיכון לים האדום', 'ה:geo'),
(5205, 'לא נכון', 'ה:geo'),
(5206, 'יבשת', 'ה:geo')
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;

-- Grade ז (Dec 2026, literature): first_subject(grade) = the subject whose rows have the plain id ("<id>"); duel_invite uses it,
-- so a grade-ז child's literature duels draw from duel_key.course = 'ז:lit'. A course without questions in duel_key has no duels.
create or replace function public.first_subject(p_grade text) returns text
language sql immutable as $$ select case p_grade when 'ב' then 'gifted' when 'ז' then 'lit' else 'science' end $$;
revoke all on function public.first_subject(text) from public, anon, authenticated;

create or replace function public.duel_invite(p_me text, p_handle text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare me results%rowtype; them results%rowtype; new_id uuid; my_course text;
begin
  select * into me from results where id = left(p_me, 40);
  if not found or me.is_parent then return json_build_object('ok', false, 'reason', 'not_kid'); end if;
  -- courses whose questions all need a reading passage have no duels (grade ה · שפה)
  if subject_of(me.id) = 'hebrew' then return json_build_object('ok', false, 'reason', 'no_duels'); end if;
  select * into them from results where substr(md5('duel:' || id), 1, 12) = p_handle and not hidden and not is_parent;
  if not found or them.id = me.id then return json_build_object('ok', false, 'reason', 'not_found'); end if;
  if grade_of(me.cls) <> grade_of(them.cls) then return json_build_object('ok', false, 'reason', 'other_grade'); end if;
  if coalesce(subject_of(me.id), '') <> coalesce(subject_of(them.id), '') then return json_build_object('ok', false, 'reason', 'other_grade'); end if;
  my_course := case when grade_of(me.cls) = 'ב' then 'ב:gifted'
                    else grade_of(me.cls) || ':' || coalesce(subject_of(me.id), first_subject(grade_of(me.cls))) end;
  if not exists (select 1 from duel_key where course = my_course) then return json_build_object('ok', false, 'reason', 'no_duels'); end if;
  if them.last_seen is null or them.last_seen < now() - interval '2 minutes' then return json_build_object('ok', false, 'reason', 'offline'); end if;
  update duels set status = 'expired' where status = 'invited' and created_at < now() - interval '40 seconds' and (a_id in (me.id, them.id) or b_id in (me.id, them.id));
  if exists (select 1 from duels where status in ('invited', 'active') and (a_id in (me.id, them.id) or b_id in (me.id, them.id))
             and (status = 'invited' or greatest(coalesce(a_seen, created_at), coalesce(b_seen, created_at)) > now() - interval '30 seconds')) then
    return json_build_object('ok', false, 'reason', 'busy');
  end if;
  insert into duels (a_id, b_id, a_name, b_name, a_av, b_av, a_cls, b_cls, qs, a_seen)
    values (me.id, them.id, me.name, them.name, me.av, them.av, me.cls, them.cls,
            array(select qid from duel_key where course = my_course order by random() limit 30), now())
    returning id into new_id;
  return json_build_object('ok', true, 'id', new_id);
end $$;

-- grade ז · ספרות (rows "<id>"): every question (mc and true/false), qids 6000+.
-- Regenerate when the questions change: node content/lit-g7/tools/duel-key.mjs
delete from public.duel_key where course = 'ז:lit';
insert into public.duel_key (qid, answer, course) values
(6000, 'או. הנרי', 'ז:lit'),
(6001, 'בסוף, אחרי שעבר הזמן', 'ז:lit'),
(6002, 'בסופים המפתיעים שלהם', 'ז:lit'),
(6003, 'בפתח של חנות חשוכה לכלי עבודה', 'ז:lit'),
(6004, 'קצת לפני עשר בלילה', 'ז:lit'),
(6005, 'בודק אם הדלתות נעולות', 'ז:lit'),
(6006, 'לפני חמש שנים', 'ז:lit'),
(6007, 'ליד הגבה הימנית', 'ז:lit'),
(6008, 'הגפרור שהוא מדליק', 'ז:lit'),
(6009, 'בסיכת העניבה', 'ז:lit'),
(6010, 'בוב בן 18 וג׳ימי בן 20', 'ז:lit'),
(6011, 'למערב, כדי להתעשר', 'ז:lit'),
(6012, 'הוא לא רצה לעזוב את ניו־יורק', 'ז:lit'),
(6013, 'להיפגש שם שוב אחרי עשרים שנה', 'ז:lit'),
(6014, 'אלף מילין', 'ז:lit'),
(6015, 'הם התכתבו זמן קצר, ואז הקשר נותק', 'ז:lit'),
(6016, 'לפחות חצי שעה', 'ז:lit'),
(6017, 'ישר ונאמן, אבל עובד לאט', 'ז:lit'),
(6018, 'כעשרים דקות אחרי שהשוטר הלך', 'ז:lit'),
(6019, 'במעיל ארוך עם צווארון מורם', 'ז:lit'),
(6020, 'הוא גבה קצת אחרי גיל עשרים', 'ז:lit'),
(6021, 'שהוא עובד באחת ממחלקות העירייה', 'ז:lit'),
(6022, 'ליד בית מרקחת מואר', 'ז:lit'),
(6023, 'לפי צורת האף', 'ז:lit'),
(6024, 'לבוב', 'ז:lit'),
(6025, 'נכון', 'ז:lit'),
(6026, 'בהתחלה הייתה יציבה, ובסוף רעדה קצת', 'ז:lit'),
(6027, 'הוא ראה את פניו לאור הגפרור', 'ז:lit'),
(6028, 'הוא לא היה מסוגל לעצור את החבר שלו', 'ז:lit'),
(6029, 'לא נכון', 'ז:lit'),
(6030, 'כל העלילה עוסקת בפגישה אחת', 'ז:lit'),
(6031, 'ליל החורף, ועשרים שנה קודם לכן', 'ז:lit'),
(6032, 'ג׳ימי, בוב והבלש', 'ז:lit'),
(6033, 'השוטר פוגש את בוב ושומע על הפגישה', 'ז:lit'),
(6034, 'סיבוך', 'ז:lit'),
(6035, 'בוב נעצר ומקבל את הפתק', 'ז:lit'),
(6036, 'שלווה – רחוב שקט ושוטר בסיור', 'ז:lit'),
(6037, 'מסירות ושמירת אמונים', 'ז:lit'),
(6038, 'הוא בא מרחוק, בדיוק בזמן שקבעו', 'ז:lit'),
(6039, 'הוא הגיע לפגישה, ולא עצר את בוב בעצמו', 'ז:lit'),
(6040, 'הוא דאג שבוב ייעצר, בעזרת שוטר אחר', 'ז:lit'),
(6041, 'מצב שבו קשה לבחור בין אפשרויות', 'ז:lit'),
(6042, 'החברות מול השמירה על החוק', 'ז:lit'),
(6043, 'לטובת החוק והחובה', 'ז:lit'),
(6044, 'בוב הפושע מול החוק', 'ז:lit'),
(6045, 'הציבור, שהחוק שומר עליו', 'ז:lit'),
(6046, 'נאמן להבטחה, אבל ראוותן ופושע', 'ז:lit'),
(6047, 'האופי שלהם', 'ז:lit'),
(6048, 'הוא גאוותן, וזה אפיון עקיף', 'ז:lit'),
(6049, 'החברים נפגשים, ומתברר שהם שוטר ופושע', 'ז:lit'),
(6050, 'למפגש מרגש בין חברים ותיקים', 'ז:lit'),
(6051, 'הצלקת והעיניים העזות שלו', 'ז:lit'),
(6052, 'הוא גדל בניו־יורק', 'ז:lit'),
(6053, 'בקריאה שנייה', 'ז:lit'),
(6054, 'כול־יודע', 'ז:lit'),
(6055, 'הוא קורא לו ״השוטר״, בלי לומר את שמו', 'ז:lit'),
(6056, 'שיחזור ויצבור משמעות', 'ז:lit'),
(6057, 'הוא מציג את העושר שלו לראווה', 'ז:lit'),
(6058, 'נכון', 'ז:lit'),
(6059, 'סיפורת', 'ז:lit'),
(6060, 'סיפור קצר', 'ז:lit'),
(6061, 'כי ההיקף שלו מצומצם והוא חסכוני', 'ז:lit'),
(6062, 'הסיפור מתמקד במקום אחד, ויש לו חשיבות', 'ז:lit'),
(6063, 'הדמות הראשית בסיפור', 'ז:lit'),
(6064, 'המאמנת', 'ז:lit'),
(6065, 'השוואה שמדגישה הבדל בין דמויות', 'ז:lit'),
(6066, 'אחות קמצנית ואחות נדיבה', 'ז:lit'),
(6067, 'שטוחה', 'ז:lit'),
(6068, 'עגולה', 'ז:lit'),
(6069, 'דמות שלא משתנה במהלך הסיפור', 'ז:lit'),
(6070, 'ישיר', 'ז:lit'),
(6071, 'עקיף – רון נדיב', 'ז:lit'),
(6072, 'דרך דמות אחרת', 'ז:lit'),
(6073, 'מסיק את התכונה מתוך סימנים', 'ז:lit'),
(6074, 'אקספוזיציה', 'ז:lit'),
(6075, 'סיבוך', 'ז:lit'),
(6076, 'האיזון מופר ונוצרת בעיה', 'ז:lit'),
(6077, 'פנימי', 'ז:lit'),
(6078, 'חיצוני', 'ז:lit'),
(6079, 'נקודת המתח, שבה חל שינוי חשוב', 'ז:lit'),
(6080, 'היא פתרון, והוא יכול להיות טוב או רע', 'ז:lit'),
(6081, 'פתוח', 'ז:lit'),
(6082, 'סגור', 'ז:lit'),
(6083, 'מעגלי', 'ז:lit'),
(6084, 'נכון', 'ז:lit'),
(6085, 'מספר כול־יודע', 'ז:lit'),
(6086, 'מספר גיבור', 'ז:lit'),
(6087, 'שניהם דמויות, והידיעה שלהם מוגבלת', 'ז:lit'),
(6088, 'לא נכון', 'ז:lit'),
(6089, 'מעגלי', 'ז:lit'),
(6090, 'עד', 'ז:lit'),
(6091, 'מקום וזמן', 'ז:lit'),
(6092, 'סטטית וצפויה', 'ז:lit'),
(6093, 'התרה', 'ז:lit'),
(6094, 'שיא', 'ז:lit'),
(6095, 'השיא', 'ז:lit'),
(6096, 'הגפרור', 'ז:lit'),
(6097, 'הפתק', 'ז:lit'),
(6098, 'נאמנות', 'ז:lit'),
(6099, 'שוטר לפושע', 'ז:lit'),
(6100, 'ישיר – המראה מתואר במפורש', 'ז:lit'),
(6101, 'עקיף – הוא ראוותן', 'ז:lit'),
(6102, 'חיצוני', 'ז:lit'),
(6103, 'פנימי', 'ז:lit'),
(6104, 'נכון', 'ז:lit'),
(6105, 'המספר כול־יודע. הוא מספר מבחוץ, למשל: ״השוטר הלך לאורך השדרה״', 'ז:lit'),
(6106, 'למספר 1, 2, 3 ולכתוב שלושה', 'ז:lit'),
(6107, 'לנשום, לסמן ולחזור לשאלה בסוף', 'ז:lit'),
(6108, 'הבלש', 'ז:lit'),
(6109, 'השוטר הראשון', 'ז:lit'),
(6110, 'לדבר עם בוב', 'ז:lit'),
(6111, 'בוב הראה שעון עם יהלומים', 'ז:lit'),
(6112, 'זה אתה, בוב?', 'ז:lit'),
(6113, 'הבלש', 'ז:lit'),
(6114, 'שאדם שוקע בה בשגרה', 'ז:lit'),
(6115, 'שוטר בבגדים אזרחיים', 'ז:lit'),
(6116, 'לא נכון', 'ז:lit'),
(6117, 'סיום', 'ז:lit'),
(6118, 'אם יגיע לפגישה', 'ז:lit'),
(6119, 'כי בוב היה החבר הכי טוב שלו', 'ז:lit'),
(6120, 'דמות משנית שמקדמת את העלילה', 'ז:lit'),
(6121, 'הוא משנה את המשמעות של כל הסיפור', 'ז:lit'),
(6122, 'בסיכת העניבה ובמכסה השעון', 'ז:lit'),
(6123, 'מה קורה לאנשים עם הזמן?', 'ז:lit'),
(6124, 'לא נכון', 'ז:lit'),
(6125, 'משפחה אחת לאורך שלושה דורות', 'ז:lit'),
(6126, 'דמות משנית שמקדמת את העלילה', 'ז:lit'),
(6127, 'אמיצה עם זרים, פחדנית בבית, ומשתנה', 'ז:lit'),
(6128, 'היא מפוזרת', 'ז:lit'),
(6129, 'בפסקאות הראשונות', 'ז:lit'),
(6130, 'בפתוח לא יודעים מה קרה, ובסגור הכול נפתר', 'ז:lit'),
(6131, 'מספר עד', 'ז:lit'),
(6132, 'הדמות הראשית מספרת על עצמה: ״אני״', 'ז:lit'),
(6133, 'אפיון עקיף דורש מהקורא להסיק', 'ז:lit'),
(6134, 'המסעדה שנסגרה', 'ז:lit'),
(6135, 'ה', 'ז:lit'),
(6136, 'דוגמה מהסיפור והסבר', 'ז:lit'),
(6137, 'הוא נאמן לחבר ולתפקיד, והתפקיד מכריע', 'ז:lit'),
(6138, 'האקספוזיציה מציגה, וההתרה פותרת', 'ז:lit'),
(6139, 'תשובה ישירה עם מילים מהשאלה', 'ז:lit'),
(6140, 'לא נכון', 'ז:lit')
on conflict (qid) do update set answer = excluded.answer, course = excluded.course;
