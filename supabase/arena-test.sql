-- Simulation transactionnelle. Trois identités éphémères, aucune donnée réelle.
begin;
do $test$
declare
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); stranger uuid:=gen_random_uuid();
 g jsonb; r jsonb; code uuid; solution1 text;
begin
 insert into auth.users(id) values(a),(b),(stranger);
 insert into coach_social.profiles(id,nickname) values(a,'Test A'),(b,'Test B'),(stranger,'Test tiers');
 insert into coach_social.friendships(a,b,requester,status) values(least(a,b),greatest(a,b),a,'accepted');
 perform set_config('request.jwt.claim.sub',a::text,true);
 g:=public.coach_social_arena('{"action":"lobby"}');
 assert jsonb_array_length(g->'friends')=1,'friends';
 g:=public.coach_social_arena(jsonb_build_object('action','invite','friend',b,'seconds',60,'band',1));
 code:=(g->>'id')::uuid; assert code is not null and g->>'fen' is null,'pending';
 perform set_config('request.jwt.claim.sub',stranger::text,true);
 r:=public.coach_social_arena(jsonb_build_object('action','state','id',code));
 assert r->>'error'='gone','tierce personne';
 perform set_config('request.jwt.claim.sub',b::text,true);
 r:=public.coach_social_arena(jsonb_build_object('action','accept','id',code));
 assert r->>'start' is not null and r->>'fen' is null,'départ commun';
 update coach_social.arena_games set starts=now()-interval '5 seconds' where id=code;
 select p.solution into solution1 from coach_social.arena_puzzles p join coach_social.arena_games m on p.num=m.game_order[1] where m.id=code;
 g:=jsonb_build_object('action','play','id',code,'step',0,'move',solution1);
 r:=public.coach_social_arena(g);assert r->>'mine'='1' and r->>'step'='1' and r->>'fen' is not null,'premier coup';
 r:=public.coach_social_arena(g);assert r->>'mine'='1' and r->>'step'='1' and r->>'answer' is null,'doublon';
 perform set_config('request.jwt.claim.sub',a::text,true);
 r:=public.coach_social_arena(g||'{"move":"a1a1"}');
 assert r->>'theirs'='1' and r->>'mine'='0','scores';
 update coach_social.arena_games set starts=now()-interval '2 minutes' where id=code;
 r:=public.coach_social_arena(g||'{"step":1}');
 assert r->>'step'='1' and r->>'fen' is null,'expiration';
 r:=public.coach_social_arena('{"action":"lobby"}');
 if date_trunc('week',now() at time zone 'Europe/Paris')=date_trunc('week',(now()-interval '2 minutes') at time zone 'Europe/Paris') then
  assert r->'ranking'->0->>'pts'='3' and jsonb_array_length(r->'ranking')=2,'classement';
 end if;
end $test$;
select true as tests_arena;
rollback;
