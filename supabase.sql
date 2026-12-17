-- Results table for the science exam-prep app.
-- Paste into Supabase: SQL Editor → New query → Run.
-- The page (anon key) can only call save_result() and read results_public; it never touches the table directly.

create table if not exists public.results (
  id        text primary key,
  name      text not null,
  cls       text,
  av        text,
  meter     int  not null default 0,
  lessons   int  not null default 0,
  best      int,
  attempts  int  not null default 0,
  updated   timestamptz not null default now()
);
alter table public.results enable row level security;   -- no policies: no direct access for anon
revoke all on public.results from anon, authenticated;

-- what everyone sees in the class table (no device id)
create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated from public.results;
grant select on public.results_public to anon;

-- the only way to write: insert or update one child's row by its device id
create or replace function public.save_result(
  p_id text, p_name text, p_cls text, p_av text,
  p_meter int, p_lessons int, p_best int, p_attempts int
) returns void
language sql security definer set search_path = public as $$
  insert into results (id, name, cls, av, meter, lessons, best, attempts, updated)
  select left(p_id, 40), left(trim(p_name), 40), left(p_cls, 10), left(p_av, 8),
         least(greatest(coalesce(p_meter, 0), 0), 100),
         least(greatest(coalesce(p_lessons, 0), 0), 50),
         case when p_best is null then null else least(greatest(p_best, 0), 100) end,
         least(greatest(coalesce(p_attempts, 0), 0), 999),
         now()
  where length(coalesce(p_id, '')) >= 8 and length(trim(coalesce(p_name, ''))) >= 2
  on conflict (id) do update set
    name = excluded.name, cls = excluded.cls, av = excluded.av, meter = excluded.meter,
    lessons = excluded.lessons, best = excluded.best, attempts = excluded.attempts, updated = now();
$$;
revoke all on function public.save_result(text, text, text, text, int, int, int, int) from public;
grant execute on function public.save_result(text, text, text, text, int, int, int, int) to anon;

-- Added later: how many different bank questions a child has been tested on (exam = 24 of 64).
-- Additive: the 8-argument save_result above stays for pages that have not refreshed.
alter table public.results add column if not exists covered int not null default 0;

create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated,
         case when attempts > 0 then greatest(covered, 24) else 0 end as covered
  from public.results;
grant select on public.results_public to anon;

create or replace function public.save_result(
  p_id text, p_name text, p_cls text, p_av text,
  p_meter int, p_lessons int, p_best int, p_attempts int, p_covered int
) returns void
language sql security definer set search_path = public as $$
  insert into results (id, name, cls, av, meter, lessons, best, attempts, covered, updated)
  select left(p_id, 40), left(trim(p_name), 40), left(p_cls, 10), left(p_av, 8),
         least(greatest(coalesce(p_meter, 0), 0), 100),
         least(greatest(coalesce(p_lessons, 0), 0), 50),
         case when p_best is null then null else least(greatest(p_best, 0), 100) end,
         least(greatest(coalesce(p_attempts, 0), 0), 999),
         least(greatest(coalesce(p_covered, 0), 0), 200),
         now()
  where length(coalesce(p_id, '')) >= 8 and length(trim(coalesce(p_name, ''))) >= 2
  on conflict (id) do update set
    name = excluded.name, cls = excluded.cls, av = excluded.av, meter = excluded.meter,
    lessons = excluded.lessons, best = excluded.best, attempts = excluded.attempts,
    covered = greatest(excluded.covered, results.covered), updated = now();
$$;
revoke all on function public.save_result(text, text, text, text, int, int, int, int, int) from public;
grant execute on function public.save_result(text, text, text, text, int, int, int, int, int) to anon;

-- Added later: active learning minutes. Additive again: the 8- and 9-argument save_result stay for older pages.
alter table public.results add column if not exists minutes int not null default 0;

create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated,
         case when attempts > 0 then greatest(covered, 24) else 0 end as covered,
         minutes
  from public.results;
grant select on public.results_public to anon;

create or replace function public.save_result(
  p_id text, p_name text, p_cls text, p_av text,
  p_meter int, p_lessons int, p_best int, p_attempts int, p_covered int, p_minutes int
) returns void
language sql security definer set search_path = public as $$
  insert into results (id, name, cls, av, meter, lessons, best, attempts, covered, minutes, updated)
  select left(p_id, 40), left(trim(p_name), 40), left(p_cls, 10), left(p_av, 8),
         least(greatest(coalesce(p_meter, 0), 0), 100),
         least(greatest(coalesce(p_lessons, 0), 0), 50),
         case when p_best is null then null else least(greatest(p_best, 0), 100) end,
         least(greatest(coalesce(p_attempts, 0), 0), 999),
         least(greatest(coalesce(p_covered, 0), 0), 200),
         least(greatest(coalesce(p_minutes, 0), 0), 100000),
         now()
  where length(coalesce(p_id, '')) >= 8 and length(trim(coalesce(p_name, ''))) >= 2
  on conflict (id) do update set
    name = excluded.name, cls = excluded.cls, av = excluded.av, meter = excluded.meter,
    lessons = excluded.lessons, best = excluded.best, attempts = excluded.attempts,
    covered = greatest(excluded.covered, results.covered),
    minutes = greatest(excluded.minutes, results.minutes), updated = now();
$$;
revoke all on function public.save_result(text, text, text, text, int, int, int, int, int, int) from public;
grant execute on function public.save_result(text, text, text, text, int, int, int, int, int, int) to anon;

-- Added later: hide a row from the class table without deleting it (the child's device keeps saving, but the row stays hidden).
-- Hide:   update public.results set hidden = true  where id = '<id>';
-- Unhide: update public.results set hidden = false where id = '<id>';
alter table public.results add column if not exists hidden boolean not null default false;

create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated,
         case when attempts > 0 then greatest(covered, 24) else 0 end as covered,
         minutes
  from public.results
  where not hidden;
grant select on public.results_public to anon;

-- Added later: distinct exam questions answered right (all attempts together); the class table ranks by
-- best score, then this count, then the learning meter. Additive: older save_result overloads stay.
alter table public.results add column if not exists correct int not null default 0;

create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated,
         case when attempts > 0 then greatest(covered, 24) else 0 end as covered,
         minutes,
         case when attempts > 0 then greatest(correct, round(coalesce(best, 0) * 0.24)::int) else 0 end as correct
  from public.results
  where not hidden;
grant select on public.results_public to anon;

create or replace function public.save_result(
  p_id text, p_name text, p_cls text, p_av text,
  p_meter int, p_lessons int, p_best int, p_attempts int, p_covered int, p_minutes int, p_correct int
) returns void
language sql security definer set search_path = public as $$
  insert into results (id, name, cls, av, meter, lessons, best, attempts, covered, minutes, correct, updated)
  select left(p_id, 40), left(trim(p_name), 40), left(p_cls, 10), left(p_av, 8),
         least(greatest(coalesce(p_meter, 0), 0), 100),
         least(greatest(coalesce(p_lessons, 0), 0), 50),
         case when p_best is null then null else least(greatest(p_best, 0), 100) end,
         least(greatest(coalesce(p_attempts, 0), 0), 999),
         least(greatest(coalesce(p_covered, 0), 0), 200),
         least(greatest(coalesce(p_minutes, 0), 0), 100000),
         least(greatest(coalesce(p_correct, 0), 0), 200),
         now()
  where length(coalesce(p_id, '')) >= 8 and length(trim(coalesce(p_name, ''))) >= 2
  on conflict (id) do update set
    name = excluded.name, cls = excluded.cls, av = excluded.av, meter = excluded.meter,
    lessons = excluded.lessons, best = excluded.best, attempts = excluded.attempts,
    covered = greatest(excluded.covered, results.covered),
    minutes = greatest(excluded.minutes, results.minutes),
    correct = greatest(excluded.correct, results.correct), updated = now();
$$;
revoke all on function public.save_result(text, text, text, text, int, int, int, int, int, int, int) from public;
grant execute on function public.save_result(text, text, text, text, int, int, int, int, int, int, int) to anon;

-- Added later: "learning now". The page calls ping() once a minute while the child is active;
-- the view shows online = active in the last 2 minutes (the exact time is not exposed).
alter table public.results add column if not exists last_seen timestamptz;

create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated,
         case when attempts > 0 then greatest(covered, 24) else 0 end as covered,
         minutes,
         case when attempts > 0 then greatest(correct, round(coalesce(best, 0) * 0.24)::int) else 0 end as correct,
         coalesce(last_seen > now() - interval '2 minutes', false) as online
  from public.results
  where not hidden;
grant select on public.results_public to anon;

create or replace function public.ping(p_id text) returns void
language sql security definer set search_path = public as $$
  update results set last_seen = now() where id = left(p_id, 40);
$$;
revoke all on function public.ping(text) from public;
grant execute on function public.ping(text) to anon;

-- Added later: active_at = the latest of the last save and the last heartbeat; used by the "learning now and lately" tab.
create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated,
         case when attempts > 0 then greatest(covered, 24) else 0 end as covered,
         minutes,
         case when attempts > 0 then greatest(correct, round(coalesce(best, 0) * 0.24)::int) else 0 end as correct,
         coalesce(last_seen > now() - interval '2 minutes', false) as online,
         greatest(updated, coalesce(last_seen, updated)) as active_at
  from public.results
  where not hidden;
grant select on public.results_public to anon;

-- Added later: learning minutes for the current day (Israel time), for the "who learned most today" podium.
-- Additive: older save_result overloads stay; a call without p_today keeps the stored day's minutes.
alter table public.results add column if not exists today_minutes int not null default 0;
alter table public.results add column if not exists today_date date;

create or replace view public.results_public as
  select name, cls, av, meter, lessons, best, attempts, updated,
         case when attempts > 0 then greatest(covered, 24) else 0 end as covered,
         minutes,
         case when attempts > 0 then greatest(correct, round(coalesce(best, 0) * 0.24)::int) else 0 end as correct,
         coalesce(last_seen > now() - interval '2 minutes', false) as online,
         greatest(updated, coalesce(last_seen, updated)) as active_at,
         case when today_date = (now() at time zone 'Asia/Jerusalem')::date then today_minutes else 0 end as today_minutes
  from public.results
  where not hidden;
grant select on public.results_public to anon;

create or replace function public.save_result(
  p_id text, p_name text, p_cls text, p_av text,
  p_meter int, p_lessons int, p_best int, p_attempts int, p_covered int, p_minutes int, p_correct int,
  p_today_minutes int, p_today date
) returns void
language sql security definer set search_path = public as $$
  insert into results (id, name, cls, av, meter, lessons, best, attempts, covered, minutes, correct, today_minutes, today_date, updated)
  select left(p_id, 40), left(trim(p_name), 40), left(p_cls, 10), left(p_av, 8),
         least(greatest(coalesce(p_meter, 0), 0), 100),
         least(greatest(coalesce(p_lessons, 0), 0), 50),
         case when p_best is null then null else least(greatest(p_best, 0), 100) end,
         least(greatest(coalesce(p_attempts, 0), 0), 999),
         least(greatest(coalesce(p_covered, 0), 0), 200),
         least(greatest(coalesce(p_minutes, 0), 0), 100000),
         least(greatest(coalesce(p_correct, 0), 0), 200),
         least(greatest(coalesce(p_today_minutes, 0), 0), 1440),
         p_today,
         now()
  where length(coalesce(p_id, '')) >= 8 and length(trim(coalesce(p_name, ''))) >= 2
  on conflict (id) do update set
    name = excluded.name, cls = excluded.cls, av = excluded.av, meter = excluded.meter,
    lessons = excluded.lessons, best = excluded.best, attempts = excluded.attempts,
    covered = greatest(excluded.covered, results.covered),
    minutes = greatest(excluded.minutes, results.minutes),
    correct = greatest(excluded.correct, results.correct),
    today_minutes = case when excluded.today_date is null then results.today_minutes
                         when results.today_date is null or excluded.today_date > results.today_date then excluded.today_minutes
                         when excluded.today_date = results.today_date then greatest(excluded.today_minutes, results.today_minutes)
                         else results.today_minutes end,
    today_date = case when excluded.today_date is null then results.today_date
                      else greatest(excluded.today_date, coalesce(results.today_date, excluded.today_date)) end,
    updated = now();
$$;
revoke all on function public.save_result(text, text, text, text, int, int, int, int, int, int, int, int, date) from public;
grant execute on function public.save_result(text, text, text, text, int, int, int, int, int, int, int, int, date) to anon;

-- Added later: today's minutes for every app version. At a row's first write of the day (Israel time) a trigger
-- stores the total minutes it had; the view's today_minutes = the larger of the app's own count and minutes - that.
alter table public.results add column if not exists day_base_minutes int;
alter table public.results add column if not exists day_base_date date;

create or replace function public.results_day_base() returns trigger
language plpgsql set search_path = public as $$
declare d date := (now() at time zone 'Asia/Jerusalem')::date;
begin
  if tg_op = 'INSERT' then
    new.day_base_date := d; new.day_base_minutes := 0;
  elsif old.day_base_date is null or old.day_base_date < d then
    new.day_base_date := d; new.day_base_minutes := old.minutes;
  end if;
  return new;
end $$;
create trigger results_day_base before insert or update on public.results
  for each row execute function public.results_day_base();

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
         ) as today_minutes
  from public.results
  where not hidden;
grant select on public.results_public to anon;

-- Added later: parent profiles. A device marks its own profile as a parent; such rows stay out of the class table.
-- Kept apart from "hidden" (set by the owner), so a parent switching back to child never un-hides an owner-hidden row.
alter table public.results add column if not exists is_parent boolean not null default false;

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
         ) as today_minutes
  from public.results
  where not hidden and not is_parent;
grant select on public.results_public to anon;

create or replace function public.set_parent(p_id text, p_parent boolean) returns void
language sql security definer set search_path = public as $$
  update results set is_parent = coalesce(p_parent, false) where id = left(p_id, 40);
$$;
revoke all on function public.set_parent(text, boolean) from public;
grant execute on function public.set_parent(text, boolean) to anon;

-- Added later: who chose child/parent, who confirmed the class and where they moved from (for the owner's reports).
alter table public.results add column if not exists role_chosen_at timestamptz;
alter table public.results add column if not exists cls_confirmed_at timestamptz;
alter table public.results add column if not exists cls_changed_from text;

create or replace function public.set_parent(p_id text, p_parent boolean) returns void
language sql security definer set search_path = public as $$
  update results set is_parent = coalesce(p_parent, false), role_chosen_at = now() where id = left(p_id, 40);
$$;
revoke all on function public.set_parent(text, boolean) from public;
grant execute on function public.set_parent(text, boolean) to anon;

create or replace function public.confirm_class(p_id text, p_old text, p_new text) returns void
language sql security definer set search_path = public as $$
  update results set cls_confirmed_at = now(),
    cls_changed_from = case when coalesce(p_old,'') <> coalesce(p_new,'') then left(p_old, 10) else cls_changed_from end,
    cls = coalesce(left(p_new, 10), cls)
  where id = left(p_id, 40);
$$;
revoke all on function public.confirm_class(text, text, text) from public;
grant execute on function public.confirm_class(text, text, text) to anon;
-- School year: from 1 September (Israel time). The public table shows only children active this school year,
-- and duel wins count only duels finished this school year; a new year starts everyone from zero.
create or replace function public.season_start() returns timestamptz
language sql stable set search_path = public as $$
  select make_timestamptz(
    case when extract(month from now() at time zone 'Asia/Jerusalem') >= 9
         then extract(year from now() at time zone 'Asia/Jerusalem')::int
         else extract(year from now() at time zone 'Asia/Jerusalem')::int - 1 end,
    9, 1, 0, 0, 0, 'Asia/Jerusalem')
$$;

create or replace view public.results_public as
 SELECT name, cls, av, meter, lessons, best, attempts, updated,
    CASE WHEN attempts > 0 THEN GREATEST(covered, 24) ELSE 0 END AS covered,
    minutes,
    CASE WHEN attempts > 0 THEN GREATEST(correct, round(COALESCE(best, 0)::numeric * 0.24)::integer) ELSE 0 END AS correct,
    COALESCE(last_seen > (now() - '00:02:00'::interval), false) AS online,
    GREATEST(updated, COALESCE(last_seen, updated)) AS active_at,
    GREATEST(
        CASE WHEN today_date = (now() AT TIME ZONE 'Asia/Jerusalem')::date THEN today_minutes ELSE 0 END,
        CASE WHEN day_base_date = (now() AT TIME ZONE 'Asia/Jerusalem')::date THEN GREATEST(minutes - day_base_minutes, 0) ELSE 0 END) AS today_minutes,
    (SELECT count(*)::integer FROM public.duels d
      WHERE d.status = 'done' AND d.finished_at >= public.season_start()
        AND ((d.winner = 'a' AND d.a_id = results.id) OR (d.winner = 'b' AND d.b_id = results.id))) AS wins,
    substr(md5('duel:'::text || id), 1, 12) AS handle
   FROM public.results
  WHERE NOT hidden AND NOT is_parent
    AND GREATEST(updated, COALESCE(last_seen, updated)) >= public.season_start();

-- One child, several devices: the full progress is kept on the row (state), merged on every device at start.
-- Signing up with a name that already exists in the grade asks "is it you?" and logs in with the avatar (find_users / login_user).
-- Duplicates merged into one child: id_alias(old_id -> new_id); devices with the old id move themselves (resolve_ids).
alter table public.results add column if not exists state jsonb;
create table if not exists public.id_alias (old_id text primary key, new_id text not null, created_at timestamptz not null default now());
create table if not exists public.login_fail (h text not null, at timestamptz not null default now());
-- functions: save_state, get_state, resolve_ids, norm_name, find_users, login_user (see migration login_and_state)

-- Added Dec 2026: path courses (grade ב English, grade ה English in stages) – stars and finished stages for the results table.
-- The page keeps them in the saved progress (state.e2.stars, state.e2.stages); the view reads them from there. Same columns as above, plus:
--   CASE WHEN jsonb_typeof(state->'e2'->'stars') = 'number' THEN least((state->'e2'->>'stars')::numeric, 9999)::int END AS stars,
--   CASE WHEN jsonb_typeof(state->'e2'->'stages') = 'number' THEN least((state->'e2'->>'stages')::numeric, 999)::int END AS stages
-- (migration results_public_path_stars; the full view also has subject_of(id) AS subject, see supabase-duels.sql)

-- Added Dec 2026 (owner's request): 💡 suggestions to improve the app, read on the owner's 📬 screen with an admin code.
-- Migrations feedback_and_admin + feedback_admin_no_raise:
--   table feedback (id, created_at, sender, name, cls, subject, kind, screen, body, done) – RLS on, no access for anon
--   table admin_key (h = sha256 hex of the admin code; the code itself is not stored anywhere in the repo)
--   send_feedback(p_id, p_name, p_cls, p_subject, p_kind, p_text, p_screen) → boolean (max 5 a day per sender, 200 an hour overall)
--   admin_ok(p_code) (internal; a wrong code is counted in login_fail as 'admin', 10 an hour), admin_check(p_code) → boolean
--   admin_feedback(p_code) → the last 300 messages (empty for a wrong code); admin_feedback_set(p_code, p_fid, p_done, p_delete)
-- To change the code: update public.admin_key set h = encode(sha256(convert_to('<new code>','UTF8')),'hex');
-- Migration feedback_images: table feedback_img (fid → feedback, data = JPEG data URL ≤600KB, max 3 per message);
--   send_feedback gained p_images jsonb default null; admin_feedback returns imgs (count); admin_feedback_img(p_code, p_fid) → the images.

-- Migration feedback_replies_and_usage: replies (feedback_msg, admin_reply, my_feedback, feedback_seen, feedback_answer),
--   admin_feedback now also returns msgs and last_at; usage statistics (usage_day, trigger usage_track, admin_stats). Full SQL in supabase-admin.sql.
