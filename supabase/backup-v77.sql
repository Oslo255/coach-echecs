-- Après social-v52.sql. Une sauvegarde privée par utilisateur Google authentifié.
begin;
create table if not exists coach_social.private_backups (
 owner_id uuid primary key references coach_social.profiles(id) on delete cascade,
 revision uuid not null default gen_random_uuid(),
 modified_at timestamptz not null default now(),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=5242880)
);
alter table coach_social.private_backups enable row level security;
revoke all on coach_social.private_backups from public, anon, authenticated;

-- L’identité vient exclusivement de la session. Une opération échoue si un
-- autre appareil a modifié la copie depuis la dernière lecture.
create or replace function coach_social.coach_social_backup(
 p_action text, p_expected uuid default null, p_payload jsonb default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 me uuid := auth.uid();
 display_name text;
 item coach_social.private_backups%rowtype;
begin
 if me is null then raise exception 'not_authenticated'; end if;
 select nickname into display_name from coach_social.profiles where id=me;
 if not found then raise exception 'missing_profile'; end if;
 if p_action='info' then
  select * into item from coach_social.private_backups where owner_id=me;
 elsif p_action='read' then
  select * into item from coach_social.private_backups where owner_id=me and revision=p_expected;
  if not found then return jsonb_build_object('conflict',true); end if;
  return jsonb_build_object('payload',item.payload);
 elsif p_action='write' then
  if p_payload is null or not (p_payload @> '{"app":"coach-echecs","v":2,"state":{}}'::jsonb)
    or octet_length(p_payload::text)>5242880 then raise exception 'invalid_backup'; end if;
  if p_expected is null then
   insert into coach_social.private_backups(owner_id,payload) values(me,p_payload)
    on conflict(owner_id) do nothing returning * into item;
  else
   update coach_social.private_backups set revision=gen_random_uuid(),modified_at=now(),payload=p_payload
    where owner_id=me and revision=p_expected returning * into item;
  end if;
  if item.owner_id is null then return jsonb_build_object('conflict',true); end if;
 elsif p_action='delete' then
  delete from coach_social.private_backups where owner_id=me and revision=p_expected;
  if not found then return jsonb_build_object('conflict',true); end if;
 else raise exception 'invalid_action';
 end if;
 return jsonb_build_object('nickname',display_name,'revision',item.revision,'modified_at',item.modified_at);
end;
$$;
create or replace function public.coach_social_backup(
 p_action text, p_expected uuid default null, p_payload jsonb default null
) returns jsonb language sql security invoker set search_path = '' as $$
 select coach_social.coach_social_backup(p_action,p_expected,p_payload)
$$;
revoke all on function coach_social.coach_social_backup(text,uuid,jsonb), public.coach_social_backup(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function coach_social.coach_social_backup(text,uuid,jsonb) to authenticated;
grant execute on function public.coach_social_backup(text,uuid,jsonb) to authenticated;
commit;
