-- V5.2 : comptes sociaux. À appliquer sur un projet Supabase dédié.
-- Les tables privées ne sont pas exposées par la Data API.
begin;
create schema if not exists coach_social;
revoke all on schema coach_social from public, anon, authenticated;
create table if not exists coach_social.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 32),
  invite_code text not null unique default replace(gen_random_uuid()::text,'-','') check (invite_code ~ '^[0-9a-f]{32}$'),
  summary jsonb,
  shared_at timestamptz,
  created_at timestamptz not null default now(),
  check ((summary is null) = (shared_at is null))
);
create table if not exists coach_social.friendships (
  a uuid not null references coach_social.profiles(id) on delete cascade,
  b uuid not null references coach_social.profiles(id) on delete cascade,
  requester uuid not null,
  status text not null default 'pending' check(status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  primary key(a,b), check(a<b), check(requester in(a,b))
);
create index if not exists coach_friendships_b_idx on coach_social.friendships(b);
alter table coach_social.profiles enable row level security;
alter table coach_social.friendships enable row level security;
revoke all on all tables in schema coach_social from public, anon, authenticated;

-- Every API function derives the actor only from the verified JWT (auth.uid()).
-- Security-definer is narrowly scoped to this private schema, and all object names are qualified.
create or replace function coach_social.coach_social_profile(p_nickname text)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists(select 1 from auth.users where id=me and email_confirmed_at is not null and email is not null and not is_anonymous) then raise exception 'not_authenticated'; end if;
  if p_nickname is null or char_length(trim(p_nickname)) not between 2 and 32 or p_nickname ~ '[[:cntrl:]]' then raise exception 'invalid_nickname'; end if;
  insert into coach_social.profiles(id,nickname) values(me,trim(p_nickname))
  on conflict(id) do update set nickname=excluded.nickname;
end $$;

create or replace function coach_social.coach_social_snapshot()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare me uuid:=auth.uid(); result jsonb;
begin
  if me is null then raise exception 'not_authenticated'; end if;
  select jsonb_build_object('profile',jsonb_build_object('nickname',p.nickname,'invite_code',p.invite_code,'summary',p.summary,'shared_at',p.shared_at),
    'friends',coalesce((
      select jsonb_agg(jsonb_build_object('id',other.id,'nickname',other.nickname,
        'status',f.status,'incoming',f.requester<>me,
        'summary',case when f.status='accepted' then other.summary else null end,
        'shared_at',case when f.status='accepted' then other.shared_at else null end)
        order by f.created_at desc)
      from coach_social.friendships f join coach_social.profiles other on other.id=case when f.a=me then f.b else f.a end
      where f.a=me or f.b=me
    ),'[]'::jsonb)) into result
    from coach_social.profiles p where p.id=me;
  return coalesce(result,jsonb_build_object('profile',null,'friends','[]'::jsonb));
end $$;

create or replace function coach_social.coach_social_request(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid:=auth.uid(); other_id uuid;
begin
  if me is null or not exists(select 1 from coach_social.profiles where id=me) then raise exception 'profile_required'; end if;
  if p_code is null or p_code !~ '^[0-9a-f]{32}$' then raise exception 'invalid_code'; end if;
  select id into other_id from coach_social.profiles where invite_code=p_code;
  if other_id is null or other_id=me then raise exception 'invalid_code'; end if;
  -- Lock both accounts in canonical order, preventing concurrent cap bypass.
  perform 1 from coach_social.profiles where id in(me,other_id) order by id for update;
  if (select count(*) from coach_social.friendships where a=me or b=me)>=100
    or (select count(*) from coach_social.friendships where a=other_id or b=other_id)>=100 then raise exception 'friend_limit'; end if;
  insert into coach_social.friendships(a,b,requester) values(least(me,other_id),greatest(me,other_id),me)
  on conflict(a,b) do nothing;
end $$;

create or replace function coach_social.coach_social_friend(p_other uuid,p_action text)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid:=auth.uid();
begin
  if me is null or p_other is null or me=p_other then raise exception 'invalid_friend'; end if;
  if p_action='accept' then
    update coach_social.friendships set status='accepted'
      where a=least(me,p_other) and b=greatest(me,p_other) and status='pending' and requester=p_other;
  elsif p_action='remove' then
    delete from coach_social.friendships where a=least(me,p_other) and b=greatest(me,p_other);
  else raise exception 'invalid_action'; end if;
end $$;

create or replace function coach_social.coach_social_share(p_summary jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid:=auth.uid(); k text; v numeric;
begin
  if me is null or not exists(select 1 from coach_social.profiles where id=me) then raise exception 'profile_required'; end if;
  if p_summary is null or p_summary='null'::jsonb then
    update coach_social.profiles set summary=null,shared_at=null where id=me; return;
  end if;
  if jsonb_typeof(p_summary)<>'object' or octet_length(p_summary::text)>512 or
    not (p_summary ?& array['lessons','trophies','streak','tactical_elo','active_days','rapid_elo']) or
    (select count(*) from jsonb_object_keys(p_summary))<>6 then raise exception 'invalid_summary'; end if;
  foreach k in array array['lessons','trophies','streak','tactical_elo','active_days','rapid_elo'] loop
    if k='rapid_elo' and p_summary->k='null'::jsonb then continue; end if;
    if jsonb_typeof(p_summary->k)<>'number' then raise exception 'invalid_summary'; end if;
    v:=(p_summary->>k)::numeric;
    if v<>trunc(v) or v<0 or v>(case k when 'active_days' then 7 when 'rapid_elo' then 5000 when 'tactical_elo' then 10000 else 100000 end) then raise exception 'invalid_summary'; end if;
  end loop;
  update coach_social.profiles set summary=p_summary,shared_at=now() where id=me;
end $$;

create or replace function coach_social.coach_social_rotate_code()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  update coach_social.profiles set invite_code=replace(gen_random_uuid()::text,'-','') where id=auth.uid();
end $$;

-- Self-deletion only; profile, sharing and friendships cascade. No caller-supplied user id.
create or replace function coach_social.coach_social_delete_account()
returns void language plpgsql security definer set search_path = '' as $$
declare me uuid:=auth.uid();
begin
  if me is null then raise exception 'not_authenticated'; end if;
  delete from auth.users where id=me;
end $$;

-- Public entry points are security invoker; privileged implementations stay in a private schema.
create or replace function public.coach_social_profile(p_nickname text) returns void language sql security invoker set search_path = '' as $$ select coach_social.coach_social_profile(p_nickname) $$;
create or replace function public.coach_social_snapshot() returns jsonb language sql stable security invoker set search_path = '' as $$ select coach_social.coach_social_snapshot() $$;
create or replace function public.coach_social_request(p_code text) returns void language sql security invoker set search_path = '' as $$ select coach_social.coach_social_request(p_code) $$;
create or replace function public.coach_social_friend(p_other uuid,p_action text) returns void language sql security invoker set search_path = '' as $$ select coach_social.coach_social_friend(p_other,p_action) $$;
create or replace function public.coach_social_share(p_summary jsonb) returns void language sql security invoker set search_path = '' as $$ select coach_social.coach_social_share(p_summary) $$;
create or replace function public.coach_social_rotate_code() returns void language sql security invoker set search_path = '' as $$ select coach_social.coach_social_rotate_code() $$;
create or replace function public.coach_social_delete_account() returns void language sql security invoker set search_path = '' as $$ select coach_social.coach_social_delete_account() $$;
grant usage on schema coach_social to authenticated;
revoke all on function coach_social.coach_social_profile(text), coach_social.coach_social_snapshot(), coach_social.coach_social_request(text), coach_social.coach_social_friend(uuid,text), coach_social.coach_social_share(jsonb), coach_social.coach_social_rotate_code(), coach_social.coach_social_delete_account() from public, anon, authenticated;
grant execute on function coach_social.coach_social_profile(text), coach_social.coach_social_snapshot(), coach_social.coach_social_request(text), coach_social.coach_social_friend(uuid,text), coach_social.coach_social_share(jsonb), coach_social.coach_social_rotate_code(), coach_social.coach_social_delete_account() to authenticated;
revoke all on function public.coach_social_profile(text), public.coach_social_snapshot(), public.coach_social_request(text), public.coach_social_friend(uuid,text), public.coach_social_share(jsonb), public.coach_social_rotate_code(), public.coach_social_delete_account() from public, anon, authenticated;
grant execute on function public.coach_social_profile(text), public.coach_social_snapshot(), public.coach_social_request(text), public.coach_social_friend(uuid,text), public.coach_social_share(jsonb), public.coach_social_rotate_code(), public.coach_social_delete_account() to authenticated;
commit;
