-- Run after migration in a dedicated project, from SQL editor as postgres.
-- Fixture transaction explicitly rolled back. No real user email is contacted.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at)
values ('00000000-0000-4000-8000-0000000000a1','authenticated','authenticated','social-fixture-a@example.invalid',now()),
       ('00000000-0000-4000-8000-0000000000b2','authenticated','authenticated','social-fixture-b@example.invalid',now()),
       ('00000000-0000-4000-8000-0000000000c3','authenticated','authenticated','social-fixture-c@example.invalid',now());
do $$begin
 if has_table_privilege('authenticated','coach_social.profiles','select') or has_table_privilege('authenticated','coach_social.friendships','select') then raise exception 'direct read permission'; end if;
 if has_function_privilege('anon','public.coach_social_snapshot()','execute') or has_function_privilege('anon','coach_social.coach_social_snapshot()','execute') then raise exception 'anonymous RPC permission'; end if;
end$$;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',true);
select public.coach_social_profile('Test A');
select set_config('test.coach_invite',public.coach_social_snapshot()->'profile'->>'invite_code',true);
select public.coach_social_share('{"lessons":12,"trophies":3,"streak":2,"tactical_elo":1400,"active_days":2,"rapid_elo":null}'::jsonb);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000b2',true);
select public.coach_social_profile('Test B');
select public.coach_social_request(current_setting('test.coach_invite'));
-- Requester cannot self-accept.
select public.coach_social_friend('00000000-0000-4000-8000-0000000000a1','accept');
do $$begin
 if public.coach_social_snapshot()->'friends'->0->>'status' is distinct from 'pending' or public.coach_social_snapshot()->'friends'->0->'summary' is distinct from 'null'::jsonb then raise exception 'pending disclosed data'; end if;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',true);
select public.coach_social_friend('00000000-0000-4000-8000-0000000000b2','accept');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000b2',true);
do $$begin
 if public.coach_social_snapshot()->'friends'->0->'summary'->>'lessons' is distinct from '12' then raise exception 'friend summary missing'; end if;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000c3',true);
select public.coach_social_profile('Test C');
do $$begin
 if jsonb_array_length(public.coach_social_snapshot()->'friends') is distinct from 0 then raise exception 'stranger disclosed data'; end if;
end$$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',true);
select public.coach_social_share(null);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000b2',true);
do $$begin
 if public.coach_social_snapshot()->'friends'->0->'summary' is distinct from 'null'::jsonb then raise exception 'revoked sharing disclosed'; end if;
end$$;
select public.coach_social_delete_account();
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-0000000000a1',true);
do $$begin
 if jsonb_array_length(public.coach_social_snapshot()->'friends') is distinct from 0 then raise exception 'deleted relationship remains'; end if;
end$$;
reset role;
rollback;
