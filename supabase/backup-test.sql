-- Après les deux migrations sur un projet de test. Toutes les écritures sont annulées.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at)
values ('00000000-0000-4000-8000-0000000000a1','authenticated','authenticated','copy-a@example.invalid',now()),
       ('00000000-0000-4000-8000-0000000000b2','authenticated','authenticated','copy-b@example.invalid',now());
do $$begin
 if has_table_privilege('authenticated','coach_social.private_backups','SELECT,INSERT,UPDATE,DELETE')
    or has_table_privilege('anon','coach_social.private_backups','SELECT,INSERT,UPDATE,DELETE')
    or has_function_privilege('anon','public.coach_social_backup(text,uuid,jsonb)','execute')
    or has_function_privilege('anon','coach_social.coach_social_backup(text,uuid,jsonb)','execute')
 then raise exception 'Accès direct ou anonyme autorisé'; end if;
end$$;
set local role authenticated;
do $$
declare
 a constant text := '00000000-0000-4000-8000-0000000000a1';
 b constant text := '00000000-0000-4000-8000-0000000000b2';
 sample constant jsonb := '{"app":"coach-echecs","v":2,"state":{"pzElo":1500}}';
 v1 uuid;
 v2 uuid;
 op text;
begin
 perform set_config('request.jwt.claim.sub',a,true);
 perform public.coach_social_profile('Test A');
 v1 := (public.coach_social_backup('write',null,sample)->>'revision')::uuid;
 if v1 is null or public.coach_social_backup('read',v1)->'payload' is distinct from sample then
  raise exception 'Copie initiale incorrecte';
 end if;
 if public.coach_social_backup('write',null,sample)->>'conflict' is distinct from 'true' then
  raise exception 'Création concurrente acceptée';
 end if;
 v2 := (public.coach_social_backup('write',v1,sample)->>'revision')::uuid;
 if v2 is null or v2=v1 then raise exception 'Révision inchangée'; end if;
 foreach op in array array['read','write','delete'] loop
  if public.coach_social_backup(op,v1,sample)->>'conflict' is distinct from 'true' then
   raise exception 'Ancienne révision acceptée';
  end if;
 end loop;
 perform set_config('request.jwt.claim.sub',b,true);
 perform public.coach_social_profile('Test B');
 if public.coach_social_backup('info')->>'revision' is not null then raise exception 'Autre copie visible'; end if;
 foreach op in array array['read','write','delete'] loop
  if public.coach_social_backup(op,v2,sample)->>'conflict' is distinct from 'true' then
   raise exception 'Copie d’un autre compte accessible';
  end if;
 end loop;
 perform set_config('request.jwt.claim.sub',a,true);
 if public.coach_social_backup('read',v2)->'payload' is distinct from sample then raise exception 'Copie altérée'; end if;
 perform public.coach_social_backup('delete',v2);
 if public.coach_social_backup('info')->>'revision' is not null then raise exception 'Copie non supprimée'; end if;
 perform public.coach_social_backup('write',null,sample);
 perform public.coach_social_delete_account();
end$$;
reset role;
do $$begin
 if exists(select from coach_social.private_backups where owner_id='00000000-0000-4000-8000-0000000000a1') then
  raise exception 'Copie conservée après suppression du compte';
 end if;
end$$;
rollback;
