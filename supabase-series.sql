-- Ideas and votes for the next episode of the series (app: series/series.js, function board).
-- Adds to the tables of the migration lost_island_moderated_voting_disabled (22.12.2026): nothing is dropped.
-- enabled = the round is open. The first idea that is sent starts a clock of 3 days for everybody (closes_at); at most 5 approved ideas; one vote a child.
-- It closes by itself at the first call after the end. When every idea so far was rejected the clock goes back to waiting for the next first idea.
alter table public.island_round add column if not exists closes_at timestamptz;

-- Who saw the episode: one row a child (a hash, no name), its grade, and whether the end was reached.
create table if not exists public.island_watch(
 episode text not null references public.island_round, viewer text not null, grade text, mode text,
 started_at timestamptz not null default now(), finished_at timestamptz, primary key(episode,viewer));
alter table public.island_watch enable row level security;
revoke all on public.island_watch from public, anon, authenticated;

create or replace function public.island_seen(p_episode text,p_me text,p_step text,p_mode text default null) returns boolean
language plpgsql security definer set search_path=pg_catalog as $$
declare v_cls text; v_id text;
begin
 if p_me is null or p_me='' or position('~' in p_me)>0 or p_step is null or p_step not in ('start','end') or not exists(select 1 from public.island_round where episode=p_episode) then return false; end if;
 select cls into v_cls from public.results where split_part(id,'~',1)=p_me and not coalesce(is_parent,false) and not coalesce(hidden,false) order by length(id) limit 1;
 if not found then return false; end if;
 v_id:=encode(sha256(convert_to(p_episode||':'||p_me,'UTF8')),'hex');
 insert into public.island_watch(episode,viewer,grade,mode,finished_at)
 values(p_episode,v_id,left(v_cls,1),case when p_mode in ('help','film') then p_mode end,case when p_step='end' then now() end)
 on conflict(episode,viewer) do update set finished_at=coalesce(island_watch.finished_at,excluded.finished_at);
 return true;
end $$;
revoke all on function public.island_seen(text,text,text,text) from public;
grant execute on function public.island_seen(text,text,text,text) to anon,authenticated;

-- Locks the round; when its time is over, fixes the winner: most votes, and on a tie the idea sent in first. No votes: no winner.
create or replace function public.island_settle(p_episode text) returns public.island_round
language plpgsql security definer set search_path=pg_catalog as $$
declare r public.island_round%rowtype;
begin
 select * into r from public.island_round where episode=p_episode for update;
 if r.closes_at<=now() and r.closed_at is null then
  update public.island_round set closed_at=now(),
   winner=(select idea from public.island_vote where episode=p_episode group by idea order by count(*) desc,idea limit 1)
  where episode=p_episode returning * into r;
 end if;
 return r;
end $$;
revoke all on function public.island_settle(text) from public, anon, authenticated;

create or replace function public.island_board(p_episode text,p_me text,p_action text default 'list',p_idea bigint default null,p_body text default null,p_code text default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
 r public.island_round%rowtype;
 manager boolean:=false;
 actor text;
 approved int;
begin
 if p_code is not null then
  manager:=coalesce(public.admin_ok(p_code),false);
  if not manager then return jsonb_build_object('error','auth'); end if;
 else
  if p_me is null or p_me='' or position('~' in p_me)>0 or not exists
   (select 1 from public.results where split_part(id,'~',1)=p_me and not coalesce(is_parent,false) and not coalesce(hidden,false))
  then return jsonb_build_object('error','auth'); end if;
  actor:=encode(sha256(convert_to(p_episode||':'||p_me,'UTF8')),'hex');
 end if;
 if p_action='open' and manager then
  if p_episode is null or p_episode !~ '^s[0-9]{2}e[0-9]{2}$' then return jsonb_build_object('error','invalid'); end if;
  insert into public.island_round(episode,enabled) values(p_episode,true) on conflict(episode) do update set enabled=true;
 end if;
 r:=public.island_settle(p_episode);
 if r.episode is null or not r.enabled then return jsonb_build_object('error','disabled','manager',manager); end if;
 select count(*) into approved from public.island_idea where episode=p_episode and state='approved';
 if p_action not in ('list','open') then
  if r.closed_at is not null then return jsonb_build_object('error','closed'); end if;
  if p_action='submit' and not manager then
   if approved>=5 then return jsonb_build_object('error','full'); end if;
   p_body:=btrim(regexp_replace(p_body,'[[:space:]]+',' ','g'));
   if p_body is null or length(p_body) not between 5 and 240 or p_body ~* 'https?:|@|www[.]|[0-9]{5}' then return jsonb_build_object('error','invalid'); end if;
   if (select count(*) from public.island_idea where author=actor and episode=p_episode and created_at>now()-interval '24 hours')>=3 then return jsonb_build_object('error','limit'); end if;
   insert into public.island_idea(episode,author,body) values(p_episode,actor,p_body);
   if r.closes_at is null then update public.island_round set closes_at=now()+interval '3 days' where episode=p_episode returning * into r; end if;
  elsif p_action='vote' and not manager then
   if not exists(select 1 from public.island_idea where episode=p_episode and id=p_idea and state='approved') then return jsonb_build_object('error','invalid'); end if;
   insert into public.island_vote values(p_episode,actor,p_idea) on conflict(episode,voter) do update set idea=excluded.idea;
  elsif p_action in ('approve','reject') and manager then
   if p_action='approve' and approved>=5 then return jsonb_build_object('error','full'); end if;
   update public.island_idea set state=case when p_action='approve' then 'approved' else 'rejected' end
   where id=p_idea and episode=p_episode and state='pending';
   if not found then return jsonb_build_object('error','invalid'); end if;
   if p_action='approve' then approved:=approved+1;
   elsif not exists(select 1 from public.island_idea where episode=p_episode and state<>'rejected') then update public.island_round set closes_at=null where episode=p_episode returning * into r; end if;
  else return jsonb_build_object('error','auth'); end if;
 end if;
 return jsonb_build_object('closed',r.closed_at is not null,'now',now(),'closes_at',r.closes_at,'winner',r.winner,'manager',manager,'approved',approved,
 'pending',exists(select 1 from public.island_idea where episode=p_episode and author=actor and state='pending'),
 'ideas',coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'text',i.body,'ok',i.state='approved','votes',v.n,'mine',coalesce(v.mine,false)) order by i.id)
 from public.island_idea i cross join lateral(select count(*) n,bool_or(voter=actor) mine from public.island_vote where episode=p_episode and idea=i.id) v
 where i.episode=p_episode and (i.state='approved' or (manager and i.state='pending'))),'[]'::jsonb));
end $$;
revoke all on function public.island_board(text,text,text,bigint,text,text) from public;
grant execute on function public.island_board(text,text,text,bigint,text,text) to anon,authenticated;

-- Numbers only, open to everybody: the countdown on the home page, the owner's statistics, and the job that writes the next script.
-- No names, no ids, nothing about who voted. The winning idea appears only after the end.
create or replace function public.island_result(p_episode text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare r public.island_round%rowtype;
begin
 r:=public.island_settle(p_episode);
 if r.episode is null or not r.enabled then return jsonb_build_object('state','not_open'); end if;
 return jsonb_build_object('state',case when r.closed_at is null then 'open' else 'closed' end,'now',now(),'closes_at',r.closes_at,
  'started',(select count(*) from public.island_watch where episode=p_episode),
  'finished',(select count(finished_at) from public.island_watch where episode=p_episode),
  'help',(select count(*) from public.island_watch where episode=p_episode and mode='help'),
  'grades',(select coalesce(jsonb_object_agg(g,jsonb_build_object('started',n,'finished',f)),'{}'::jsonb) from (select coalesce(grade,'?') g,count(*) n,count(finished_at) f from public.island_watch where episode=p_episode group by 1) x),
  'waiting',(select count(*) from public.island_idea where episode=p_episode and state='pending'),
  'approved',(select count(*) from public.island_idea where episode=p_episode and state='approved'),
  'winner',(select body from public.island_idea where id=r.winner),
  'votes',(select count(*) from public.island_vote where episode=p_episode and idea=r.winner));
end $$;
revoke all on function public.island_result(text) from public;
grant execute on function public.island_result(text) to anon,authenticated;

-- The owner, 25.12.2026: Claude checks each idea, corrects its wording and spelling, and publishes it without the owner's approval.
-- The child's own words are kept in "original". Not reachable from the app: only the project's own connection may call it.
-- Body: migration lost_island_edit_and_publish_ideas. island_edit(p_idea bigint, p_action 'publish'|'reject', p_text) returns jsonb.
alter table public.island_idea add column if not exists original text;

-- island_board above is the version of the launch. The current one (the manager corrects the wording: approve with a text, edit) is in the migration lost_island_manager_edits_wording.
-- Also in migrations: lost_island_manager_removes_idea (action delete; island_settle counts only approved ideas).
-- Also: admin_online_now, admin_online_two_episodes (who is in the app now: admin_online(p_code), island_watch.seen_at, island_seen step 'here').
-- Also: lost_island_ideas_up_to_600_characters (an idea may have 5 to 600 characters, not 240).
-- Also: lost_island_cancel_vote (island_board action 'unvote': a child takes the vote back; the page then shows the idea box again).
