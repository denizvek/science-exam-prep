-- Owner screen: replies to suggestions (a conversation thread), usage statistics and access to locked courses.
-- Applied as migrations feedback_replies_and_usage (Dec 2026). Everything here is reached only through
-- security-definer functions; the tables have RLS on and no policies, so anon cannot read them directly.

-- 1) Replies: every message after the first one of a suggestion (feedback.body) is a row here.
create table if not exists public.feedback_msg (
  id bigserial primary key,
  fid bigint not null references public.feedback(id) on delete cascade,
  created_at timestamptz not null default now(),
  from_admin boolean not null,
  body text not null,
  seen boolean not null default false          -- for admin replies: the child has seen it in the app
);
create index if not exists feedback_msg_fid on public.feedback_msg(fid);
alter table public.feedback_msg enable row level security;

drop function if exists public.admin_feedback(text);
create function public.admin_feedback(p_code text)
returns table(id bigint, created_at timestamptz, name text, cls text, subject text, kind text, screen text, body text,
              done boolean, imgs int, msgs jsonb, last_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not admin_ok(p_code) then return; end if;
  return query select f.id, f.created_at, f.name, f.cls, f.subject, f.kind, f.screen, f.body, f.done,
    (select count(*)::int from feedback_img i where i.fid = f.id),
    coalesce((select jsonb_agg(jsonb_build_object('a', m.from_admin, 't', m.body, 'at', m.created_at, 'seen', m.seen) order by m.id)
              from feedback_msg m where m.fid = f.id), '[]'::jsonb),
    greatest(f.created_at, (select max(m.created_at) from feedback_msg m where m.fid = f.id))
    from feedback f order by 12 desc limit 300;
end $$;
revoke all on function public.admin_feedback(text) from public;
grant execute on function public.admin_feedback(text) to anon;

-- the owner answers; the thread counts as handled until the child writes back
create or replace function public.admin_reply(p_code text, p_fid bigint, p_text text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not admin_ok(p_code) then return false; end if;
  if p_text is null or length(btrim(p_text)) < 1 or not exists (select 1 from feedback where id = p_fid) then return false; end if;
  insert into feedback_msg(fid, from_admin, body) values (p_fid, true, left(btrim(p_text), 2000));
  update feedback set done = true where id = p_fid;
  return true;
end $$;
revoke all on function public.admin_reply(text, bigint, text) from public;
grant execute on function public.admin_reply(text, bigint, text) to anon;

-- the sender's own threads (by the profile id that sent them)
create or replace function public.my_feedback(p_id text) returns jsonb
language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(t order by t->>'last' desc), '[]'::jsonb) from (
    select jsonb_build_object('id', f.id, 'at', f.created_at, 'kind', f.kind, 't', f.body, 'subject', f.subject,
      'msgs', coalesce((select jsonb_agg(jsonb_build_object('a', m.from_admin, 't', m.body, 'at', m.created_at) order by m.id)
                        from feedback_msg m where m.fid = f.id), '[]'::jsonb),
      'unseen', (select count(*) from feedback_msg m where m.fid = f.id and m.from_admin and not m.seen),
      'last', greatest(f.created_at, (select max(m.created_at) from feedback_msg m where m.fid = f.id))) as t
    from feedback f where length(coalesce(p_id, '')) >= 8 and f.sender = p_id
    order by f.created_at desc limit 30) x;
$$;
revoke all on function public.my_feedback(text) from public;
grant execute on function public.my_feedback(text) to anon;

create or replace function public.feedback_seen(p_id text, p_fid bigint) returns void
language sql security definer set search_path = public as $$
  update feedback_msg set seen = true
  where fid = p_fid and from_admin and not seen and exists (select 1 from feedback f where f.id = p_fid and f.sender = p_id);
$$;
revoke all on function public.feedback_seen(text, bigint) from public;
grant execute on function public.feedback_seen(text, bigint) to anon;

-- the child writes back: the thread becomes "new" again on the owner screen (at most 20 replies a day per sender)
create or replace function public.feedback_answer(p_id text, p_fid bigint, p_text text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_text is null or length(btrim(p_text)) < 2 then return false; end if;
  if not exists (select 1 from feedback where id = p_fid and sender = p_id) then return false; end if;
  if (select count(*) from feedback_msg m join feedback f on f.id = m.fid
      where f.sender = p_id and not m.from_admin and m.created_at > now() - interval '1 day') >= 20 then return false; end if;
  insert into feedback_msg(fid, from_admin, body) values (p_fid, false, left(btrim(p_text), 1500));
  update feedback set done = false where id = p_fid;
  return true;
end $$;
revoke all on function public.feedback_answer(text, bigint, text) from public;
grant execute on function public.feedback_answer(text, bigint, text) to anon;

-- 2) Usage statistics: one row per results row (= child × subject) per day (Israel time), filled by a trigger
-- on results, so every app version counts: minutes = new study minutes that day (the growth of results.minutes,
-- or the app's own "today" count if larger), hrs = those minutes by hour, lessons / exams = growth that day.
create table if not exists public.usage_day (
  d date not null,
  id text not null,
  cls text,
  minutes int not null default 0,
  lessons int not null default 0,
  exams int not null default 0,
  hrs int[] not null default array_fill(0, array[24]),
  is_new boolean not null default false,
  primary key (d, id)
);
alter table public.usage_day enable row level security;

create or replace function public.usage_track() returns trigger
language plpgsql security definer set search_path = public as $$
-- (variables are named v_… : a variable called d clashed with the column d in "on conflict (d, id)" and every save failed)
declare
  v_day date := (now() at time zone 'Asia/Jerusalem')::date;
  v_hr int := extract(hour from now() at time zone 'Asia/Jerusalem')::int;
  dm int := 0; dl int := 0; de int := 0; tm int := 0; isnew boolean := tg_op = 'INSERT';
begin
  if new.is_parent or new.hidden then return new; end if;
  if isnew then
    dm := least(greatest(coalesce(new.minutes, 0), 0), 180);
  else
    dm := least(greatest(coalesce(new.minutes, 0) - coalesce(old.minutes, 0), 0), 120);
    dl := least(greatest(coalesce(new.lessons, 0) - coalesce(old.lessons, 0), 0), 20);
    de := least(greatest(coalesce(new.attempts, 0) - coalesce(old.attempts, 0), 0), 10);
    -- nothing happened (e.g. only the saved state was rewritten) → no row
    if dm = 0 and dl = 0 and de = 0 and new.last_seen is not distinct from old.last_seen
       and new.today_minutes is not distinct from old.today_minutes then return new; end if;
  end if;
  if new.today_date = v_day then tm := least(coalesce(new.today_minutes, 0), 1440); end if;
  insert into usage_day as u (d, id, cls, minutes, lessons, exams, hrs, is_new)
  values (v_day, new.id, new.cls, greatest(dm, tm), dl, de,
          (select array_agg(case when i = v_hr + 1 then greatest(dm, tm) else 0 end order by i) from generate_series(1, 24) i), isnew)
  on conflict (d, id) do update set
    cls = excluded.cls,
    minutes = greatest(u.minutes + dm, tm),
    lessons = u.lessons + dl,
    exams = u.exams + de,
    hrs = (select array_agg(case when i = v_hr + 1 then u.hrs[i] + greatest(greatest(u.minutes + dm, tm) - u.minutes, 0) else u.hrs[i] end order by i)
           from generate_series(1, 24) i),
    is_new = u.is_new or excluded.is_new;
  return new;
end $$;
drop trigger if exists results_usage on public.results;
create trigger results_usage after insert or update on public.results
  for each row execute function public.usage_track();

-- start the log with what is already known about today
insert into public.usage_day (d, id, cls, minutes)
select (now() at time zone 'Asia/Jerusalem')::date, id, cls,
       greatest(case when today_date = (now() at time zone 'Asia/Jerusalem')::date then today_minutes else 0 end,
                case when day_base_date = (now() at time zone 'Asia/Jerusalem')::date then greatest(minutes - day_base_minutes, 0) else 0 end)
from public.results
where not hidden and not is_parent
  and (greatest(updated, coalesce(last_seen, updated)) at time zone 'Asia/Jerusalem')::date = (now() at time zone 'Asia/Jerusalem')::date
on conflict do nothing;

-- the owner's statistics: the last p_days days (max 90)
create or replace function public.admin_stats(p_code text, p_days int default 14) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  today date := (now() at time zone 'Asia/Jerusalem')::date;
  d0 date := today - (least(greatest(coalesce(p_days, 14), 1), 90) - 1);
  r jsonb;
begin
  if not admin_ok(p_code) then return null; end if;
  with u as (
    select u.*, split_part(u.id, '~', 1) as kid, grade_of(u.cls) as g,
           grade_of(u.cls) || ':' || coalesce(subject_of(u.id), first_subject(grade_of(u.cls))) as course
    from usage_day u join results r on r.id = u.id
    where u.d >= d0 and not r.hidden and not r.is_parent),
  kids as (select distinct split_part(id, '~', 1) kid, grade_of(cls) g, cls from results
           where not hidden and not is_parent and greatest(updated, coalesce(last_seen, updated)) >= season_start())
  select jsonb_build_object(
    'today', today, 'from', d0,
    'online', (select count(distinct split_part(id, '~', 1)) from results where not hidden and not is_parent and last_seen > now() - interval '2 minutes'),
    'season_kids', (select count(distinct kid) from kids),
    'season_by_grade', (select coalesce(jsonb_object_agg(g, n), '{}') from (select g, count(distinct kid) n from kids group by g) x),
    'days', (select coalesce(jsonb_agg(x order by x->>'d'), '[]') from (
        select jsonb_build_object('d', dd::date,
          'kids', (select count(distinct kid) from u where u.d = dd),
          'minutes', (select coalesce(sum(minutes), 0) from u where u.d = dd),
          'new', (select count(distinct kid) from u where u.d = dd and is_new),
          'lessons', (select coalesce(sum(lessons), 0) from u where u.d = dd),
          'exams', (select coalesce(sum(exams), 0) from u where u.d = dd),
          'courses', (select coalesce(jsonb_object_agg(course, jsonb_build_object('kids', k, 'minutes', m)), '{}')
                      from (select course, count(distinct kid) k, sum(minutes) m from u where u.d = dd group by course) c),
          'duels', (select count(*) from duels where (created_at at time zone 'Asia/Jerusalem')::date = dd and status = 'done'),
          'feedback', (select count(*) from feedback where (created_at at time zone 'Asia/Jerusalem')::date = dd)) x
        from generate_series(d0, today, interval '1 day') dd) y),
    'courses', (select coalesce(jsonb_agg(jsonb_build_object('c', course, 'kids', k, 'minutes', m, 'days', dn) order by m desc), '[]')
                from (select course, count(distinct kid) k, sum(minutes) m, count(distinct d) dn from u group by course) c),
    'classes', (select coalesce(jsonb_agg(jsonb_build_object('cls', cls, 'kids', k, 'minutes', m) order by cls), '[]')
                from (select cls, count(distinct kid) k, sum(minutes) m from u group by cls) c),
    'hours', (select coalesce(jsonb_agg(s order by i), '[]') from (
                select i, coalesce(sum(u.hrs[i]), 0) s from generate_series(1, 24) i left join u on true group by i) h),
    'top', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'cls', cls, 'minutes', m, 'days', dn) order by m desc), '[]') from (
              select (array_agg(r.name order by r.updated desc))[1] name, (array_agg(u.cls order by u.d desc))[1] cls,
                     sum(u.minutes) m, count(distinct u.d) dn
              from u join results r on r.id = u.id group by u.kid order by 3 desc limit 15) t)
  ) into r;
  return r;
end $$;
revoke all on function public.admin_stats(text, int) from public;
grant execute on function public.admin_stats(text, int) to anon;

-- Dec 2026: cancel a child's practice exam / simulation (owner's request). Migration cancel_exam_result:
--   reset_clean(p_old jsonb, p_new jsonb) → jsonb (no grants to anon): for every key in p_old.h.reset that p_new has not applied
--   (p_new.h.resetDone[key] <> time), removes p_new.h.sims[key] (unless newer), h.simDraft[key], and for exN the h.mistakes / h.open
--   entries 'eN-…', then copies reset/resetDone into p_new. save_state now does: update results set state = reset_clean(state, p_state) …
--   To cancel: update results set state = reset_clean(jsonb_set(state,'{h,reset}', coalesce(state->'h'->'reset','{}') ||
--     jsonb_build_object('ex8', to_char(now() at time zone 'utc','YYYY-MM-DD"T"HH24:MI:SS"Z"'))), state) where id = '<id>~hebrew';

-- 1.1.2027: a key 'day<N>' cancels a whole day of a daily course (migration reset_whole_day): reset_clean has one more step
--   after the simDraft line; a day finished again after the reset stays:
--     if v_k ~ '^day.+$' then v_at := v_s->'h'->'days'->substr(v_k, 4)->>'doneAt';
--       if v_at is null or v_at::timestamptz <= v_t::timestamptz then v_s := v_s #- array['h','days',substr(v_k, 4)]; end if; end if;

-- 3) Locked courses (owner, Dec 2026): grade ב "מחוננים שלב ב׳" opens only for profiles the owner approves on the admin screen.
-- The course content is published encrypted (g2b/*.bin); course_key holds its key and gives it only to approved profiles
-- (or with the admin code). Tables have RLS on and no policies: reached only through the functions below.
create table if not exists public.access_grant (
  id text not null,
  course text not null,                -- grade:subject, e.g. 'ב:gifted2'
  granted_at timestamptz not null default now(),
  primary key (id, course)
);
alter table public.access_grant enable row level security;
create table if not exists public.course_key (course text primary key, k text not null);
alter table public.course_key enable row level security;

-- a grant follows merged duplicates (id_alias old -> new) both ways
create or replace function public.has_access(p_id text, p_course text) returns boolean
language sql stable security definer set search_path = public as $$
  select length(coalesce(p_id, '')) >= 8 and exists (
    select 1 from access_grant g where g.course = p_course and (g.id = p_id
      or g.id in (select a.old_id from id_alias a where a.new_id = p_id)
      or p_id in (select a.old_id from id_alias a where a.new_id = g.id)));
$$;
revoke all on function public.has_access(text, text) from public, anon, authenticated;

create or replace function public.my_access(p_id text) returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(distinct g.course), '{}'::text[]) from access_grant g
  where length(coalesce(p_id, '')) >= 8 and (g.id = p_id
    or g.id in (select a.old_id from id_alias a where a.new_id = p_id)
    or p_id in (select a.old_id from id_alias a where a.new_id = g.id));
$$;
revoke all on function public.my_access(text) from public;
grant execute on function public.my_access(text) to anon;

create or replace function public.course_key(p_id text, p_course text, p_code text default null) returns text
language plpgsql security definer set search_path = public as $$
begin
  if (coalesce(p_code, '') <> '' and admin_ok(p_code)) or has_access(p_id, p_course) then
    return (select k from course_key where course = p_course);
  end if;
  return null;
end $$;
revoke all on function public.course_key(text, text, text) from public;
grant execute on function public.course_key(text, text, text) to anon;

-- the owner opens (p_on) or closes a course for one profile; p_fid marks that suggestion thread as handled
create or replace function public.admin_grant(p_code text, p_id text, p_course text, p_on boolean, p_fid bigint default null) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not admin_ok(p_code) then return false; end if;
  if length(coalesce(p_id, '')) < 8 or coalesce(p_course, '') = '' then return false; end if;
  if p_on then
    insert into access_grant(id, course) values (p_id, p_course) on conflict do nothing;
    if p_fid is not null then update feedback set done = true where id = p_fid; end if;
  else
    delete from access_grant where course = p_course and (id = p_id
      or id in (select a.old_id from id_alias a where a.new_id = p_id)
      or p_id in (select a.old_id from id_alias a where a.new_id = id));
  end if;
  return true;
end $$;
revoke all on function public.admin_grant(text, text, text, boolean, bigint) from public;
grant execute on function public.admin_grant(text, text, text, boolean, bigint) to anon;

-- every grant, with the child's name and class (from their results rows, else from their last suggestion)
create or replace function public.admin_access(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not admin_ok(p_code) then return null; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'course', g.course, 'at', g.granted_at,
      'name', coalesce((select r.name from results r where r.id = g.id or r.id like g.id || '~%' order by (r.id = g.id) desc, r.updated desc limit 1),
                       (select f.name from feedback f where f.sender = g.id order by f.id desc limit 1)),
      'cls', coalesce((select r.cls from results r where r.id = g.id or r.id like g.id || '~%' order by (r.id = g.id) desc, r.updated desc limit 1),
                      (select f.cls from feedback f where f.sender = g.id order by f.id desc limit 1)))
    order by g.granted_at desc) from access_grant g), '[]'::jsonb);
end $$;
revoke all on function public.admin_access(text) from public;
grant execute on function public.admin_access(text) to anon;

-- the owner screen also needs the sender of each suggestion and the courses already open to them
drop function if exists public.admin_feedback(text);
create function public.admin_feedback(p_code text)
returns table(id bigint, created_at timestamptz, name text, cls text, subject text, kind text, screen text, body text,
              done boolean, imgs int, msgs jsonb, last_at timestamptz, sender text, acc text[])
language plpgsql security definer set search_path = public as $$
begin
  if not admin_ok(p_code) then return; end if;
  return query select f.id, f.created_at, f.name, f.cls, f.subject, f.kind, f.screen, f.body, f.done,
    (select count(*)::int from feedback_img i where i.fid = f.id),
    coalesce((select jsonb_agg(jsonb_build_object('a', m.from_admin, 't', m.body, 'at', m.created_at, 'seen', m.seen) order by m.id)
              from feedback_msg m where m.fid = f.id), '[]'::jsonb),
    greatest(f.created_at, (select max(m.created_at) from feedback_msg m where m.fid = f.id)),
    f.sender, my_access(f.sender)
    from feedback f order by 12 desc limit 300;
end $$;
revoke all on function public.admin_feedback(text) from public;
grant execute on function public.admin_feedback(text) to anon;

-- 4) Parent accounts in the owner's statistics (owner, 28.12.2026: "show me also the children who learn from an account
-- that is marked as a parent"). A parent profile still never writes to results, so it is in no table, podium or duel:
-- the app only reports name, class, subject and today's minutes here, and only the admin code can read them.
create table if not exists public.parent_day (
  d date not null,
  id text not null,                    -- <profile>[~subject], like results.id
  name text not null,
  cls text,
  av text,
  minutes int not null default 0,
  seen_at timestamptz not null default now(),
  primary key (d, id)
);
alter table public.parent_day enable row level security;
revoke all on public.parent_day from anon, authenticated;

create or replace function public.parent_ping(p_id text, p_name text, p_cls text, p_av text, p_minutes int, p_day date) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_day date := (now() at time zone 'Asia/Jerusalem')::date;
  v_min int := case when p_day = v_day then least(greatest(coalesce(p_minutes, 0), 0), 1440) else 0 end;
begin
  if length(coalesce(p_id, '')) < 8 or length(trim(coalesce(p_name, ''))) < 2 then return; end if;
  insert into parent_day as t (d, id, name, cls, av, minutes, seen_at)
  values (v_day, left(p_id, 40), left(trim(p_name), 40), left(p_cls, 10), left(p_av, 8), v_min, now())
  on conflict on constraint parent_day_pkey do update set
    name = excluded.name, cls = excluded.cls, av = excluded.av, minutes = greatest(t.minutes, excluded.minutes), seen_at = now();
end $$;
revoke all on function public.parent_ping(text, text, text, text, int, date) from public;
grant execute on function public.parent_ping(text, text, text, text, int, date) to anon;

create or replace function public.admin_parents(p_code text, p_days int default 14) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  today date := (now() at time zone 'Asia/Jerusalem')::date;
  d0 date := today - (least(greatest(coalesce(p_days, 14), 1), 90) - 1);
  r jsonb;
begin
  if not coalesce(admin_ok(p_code), false) then return null; end if;
  with a as (   -- what the app reports, and the days a profile learned as a child before it was marked as a parent
    select d, id, name, cls, minutes from parent_day where d >= d0 and minutes > 0
    union all
    select u.d, u.id, x.name, u.cls, u.minutes from usage_day u join results x on x.id = u.id
    where u.d >= d0 and u.minutes > 0 and x.is_parent and not x.hidden),
  u as (select d, id, split_part(id, '~', 1) kid, max(name) name, max(cls) cls, max(minutes) minutes,
               grade_of(max(cls)) || ':' || coalesce(subject_of(id), first_subject(grade_of(max(cls)))) course
        from a group by d, id),
  k as (select kid, (array_agg(name order by d desc))[1] name, (array_agg(cls order by d desc))[1] cls,
               sum(minutes) m, count(distinct d) dn, max(d) last from u group by kid),
  kc as (select kid, jsonb_object_agg(course, m) c from (select kid, course, sum(minutes) m from u group by kid, course) y group by kid),
  l as (select distinct on (split_part(id, '~', 1)) * from parent_day where seen_at > now() - interval '2 minutes' order by split_part(id, '~', 1), seen_at desc)
  select jsonb_build_object(
    'today', today,
    'online', (select coalesce(jsonb_agg(jsonb_build_object('name', l.name, 'cls', l.cls, 'av', l.av,
        'course', grade_of(l.cls) || ':' || coalesce(subject_of(l.id), first_subject(grade_of(l.cls))),
        'today', (select coalesce(sum(p.minutes), 0) from parent_day p where p.d = today and split_part(p.id, '~', 1) = split_part(l.id, '~', 1))) order by l.name), '[]') from l),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'kids', n, 'minutes', m) order by d), '[]')
             from (select d, count(distinct kid) n, sum(minutes) m from u group by d) x),
    'people', (select coalesce(jsonb_agg(jsonb_build_object('name', k.name, 'cls', k.cls, 'minutes', k.m, 'days', k.dn, 'last', k.last, 'courses', kc.c) order by k.m desc), '[]')
               from k join kc using (kid))
  ) into r;
  return r;
end $$;
revoke all on function public.admin_parents(text, int) from public;
grant execute on function public.admin_parents(text, int) to anon;
