-- Deux joueurs inscrits et amis. Aucune table exposée, ni score envoyé par le client.
create table coach_social.arena_puzzles (
  num integer primary key, band smallint not null, fen text not null, solution text not null
);
create table coach_social.arena_games (
  id uuid primary key default gen_random_uuid(),
  player_a uuid not null references coach_social.profiles(id) on delete cascade,
  player_b uuid not null references coach_social.profiles(id) on delete cascade,
  sent timestamptz not null default now(), starts timestamptz,
  seconds integer not null check (seconds in (60,120,180)),
  band smallint not null check (band between 0 and 2),
  game_order int[] not null,
  steps int[] not null default '{0,0}', score int[] not null default '{0,0}',
  check (player_a <> player_b)
);
create index arena_a on coach_social.arena_games(player_a,sent desc);
create index arena_b on coach_social.arena_games(player_b,sent desc);
create index arena_recent on coach_social.arena_games(sent);
alter table coach_social.arena_puzzles enable row level security;
alter table coach_social.arena_games enable row level security;
revoke all on coach_social.arena_puzzles,coach_social.arena_games from public,anon,authenticated;

-- Le calendrier du championnat suit le lundi à Paris. Les joueurs ne voient
-- que les rencontres du cercle de leurs amis actuels.
create function coach_social.arena15(p_body jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $arena$
declare
 me uuid := auth.uid(); act text:=p_body->>'action'; who uuid; n timestamptz:=clock_timestamp();
 m coach_social.arena_games%rowtype; ind integer; other integer; valid boolean;
 dur integer; lev integer; answer text; preview text; stop_at timestamptz; reply jsonb;
 circle uuid[]; monday timestamptz:=date_trunc('week',n at time zone 'Europe/Paris') at time zone 'Europe/Paris';
begin
 if me is null then raise exception 'not_authenticated'; end if;
 if not exists(select from coach_social.profiles where id=me) then return jsonb_build_object('error','profile'); end if;
 select array[me]||coalesce(array_agg(case when a=me then b else a end),'{}'::uuid[]) into circle
   from coach_social.friendships where (a=me or b=me) and status='accepted';
 if act='lobby' then
   with recent as (
    select player_a a, player_b b,score from coach_social.arena_games
    where sent>=monday-interval '15 minutes' and starts>=monday
     and starts+seconds*interval '1 second'<=n and player_a=any(circle) and player_b=any(circle)
     and steps[1]+steps[2]>0
   ), results as (
    select a uid,score[1] mine,score[2] theirs from recent
    union all select b,score[2],score[1] from recent
   ), totals as (
    select uid, count(*) games, sum(case when mine>theirs then 3 when mine=theirs then 1 else 0 end) pts,
      sum(mine) hits from results group by uid
   )
   select jsonb_build_object(
    'friends',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',nickname) order by nickname) from coach_social.profiles where id=any(circle) and id<>me),'[]'::jsonb),
    'ranking',coalesce((select jsonb_agg(jsonb_build_object('name',p.nickname,'me',p.id=me,'pts',t.pts,'games',t.games,'hits',t.hits) order by t.pts desc,t.hits desc,p.nickname) from totals t join coach_social.profiles p on p.id=t.uid),'[]'::jsonb),
    'games',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'out',me=player_a,'name',p.nickname,'band',g.band,'duration',g.seconds,'started',starts is not null,
      'done',coalesce(starts+seconds*interval '1 second'<=n,false)) order by g.sent desc)
      from (select * from coach_social.arena_games
       where (player_a=me or player_b=me) and player_a=any(circle) and player_b=any(circle)
       and (starts is null and sent>n-interval '10 minutes' or starts>n-interval '24 hours')
       order by sent desc limit 20) g join coach_social.profiles p on p.id=case when player_a=me then player_b else player_a end),'[]'::jsonb))
    into reply;
   return reply;
 end if;
 if act='invite' then
  who:=(p_body->>'friend')::uuid; dur:=(p_body->>'seconds')::int;lev:=(p_body->>'band')::int;
  if who is null or who=me or not who=any(circle) then raise exception 'friend_required';end if;
  if dur is null or dur not in (60,120,180) or lev is null or lev not between 0 and 2 then raise exception 'bad_options';end if;
  perform 1 from coach_social.profiles where id in (me,who) order by id for update;
  delete from coach_social.arena_games where (player_a=me or player_b=me) and
      (sent<n-interval '14 days' or (starts is null and sent<=n-interval '10 minutes'));
  if exists(select from coach_social.arena_games where sent>n-interval '15 minutes' and
   ((player_a=me and player_b=who) or (player_a=who and player_b=me))
   and (starts is null or starts+seconds*interval '1 second'>n)) then return jsonb_build_object('error','duplicate');end if;
  if (select count(*) from coach_social.arena_games where player_a=me and sent>n-interval '10 minutes')>=10 then return jsonb_build_object('error','limit');end if;
  insert into coach_social.arena_games (player_a,player_b,seconds,band,game_order)
     values (me,who,dur,lev,array(select num from coach_social.arena_puzzles where band=lev order by random() limit 96))
     returning * into m;
 elsif act in ('accept','dismiss','state','play') then
  select * into m from coach_social.arena_games where id=(p_body->>'id')::uuid and (player_a=me or player_b=me)
    and player_a=any(circle) and player_b=any(circle) for update;
  if not found then return jsonb_build_object('error','gone');end if;
  n:=clock_timestamp();
  if m.starts is null and m.sent<=n-interval '10 minutes' then return jsonb_build_object('error','gone');end if;
  if act='dismiss' and m.starts is null then
    delete from coach_social.arena_games where id=m.id;
    return jsonb_build_object('dismissed',true);
  end if;
  if act='accept' and m.player_b=me and m.starts is null then
    perform 1 from coach_social.profiles where id in (m.player_a,m.player_b) order by id for update;
    if exists(select from coach_social.arena_games where sent>n-interval '15 minutes' and (player_a in (m.player_a,m.player_b) or player_b in (m.player_a,m.player_b))
       and starts+seconds*interval '1 second'>n) then return jsonb_build_object('error','busy');end if;
    update coach_social.arena_games set starts=n+interval '5 seconds' where id=m.id returning * into m;
  end if;
 else raise exception 'unknown_action';
 end if;
 ind:=case when me=m.player_a then 1 else 2 end; other:=3-ind;
 stop_at:=m.starts+m.seconds*interval '1 second';
 if n>=m.starts and n<stop_at then
   if act='play' and (p_body->>'step')::int=m.steps[ind] and m.steps[ind]<cardinality(m.game_order)
         and (p_body->>'move') ~ '^[a-h][1-8][a-h][1-8][qrbn]?$' then
     select solution into answer from coach_social.arena_puzzles where num=m.game_order[m.steps[ind]+1];
     valid:=answer=p_body->>'move';
     update coach_social.arena_games set steps[ind]=steps[ind]+1,score[ind]=score[ind]+case when valid then 1 else 0 end
       where id=m.id returning * into m;
   end if;
   select fen into preview from coach_social.arena_puzzles where num=m.game_order[m.steps[ind]+1];
 end if;
 return jsonb_build_object('id',m.id,'name',(select nickname from coach_social.profiles where id=case when ind=1 then m.player_b else m.player_a end),
   'duration',m.seconds,'band',m.band,'now',extract(epoch from n)*1000,'start',extract(epoch from m.starts)*1000,
   'end',extract(epoch from stop_at)*1000,'mine',m.score[ind],'theirs',m.score[other],
   'step',m.steps[ind],'fen',preview,'valid',valid,'answer',answer);
end $arena$;
create function public.coach_social_arena(p_body jsonb)
returns jsonb language sql security invoker set search_path = '' as $$ select coach_social.arena15(p_body) $$;
revoke all on function coach_social.arena15(jsonb),public.coach_social_arena(jsonb) from public, anon, authenticated;
grant execute on function coach_social.arena15(jsonb),public.coach_social_arena(jsonb) to authenticated;


-- Positions issues du lot Lichess CC0 de l’application après le coup initial.
insert into coach_social.arena_puzzles (num,band,fen,solution) values
(0,0,'1r4k1/5p2/6pp/p1BbR3/p1pP4/2P5/P4PPP/6K1 b - - 3 31','b8b1'),
(1,0,'8/4kp1p/6p1/pP6/8/1B1n3P/4KPP1/8 b - - 4 33','d3c1'),
(2,0,'6k1/1R3ppp/p7/3r4/5P2/1P6/1r2n1PP/4RK2 w - - 0 24','b7b8'),
(3,0,'2kr4/5R1p/1p2p3/1Pp5/7P/3nPK2/3P1P2/RN2r3 b - - 0 26','d3e5'),
(4,0,'r1bqkbnr/pp4pp/2n1pp2/1Bp5/3pP3/3P1NN1/PPP2PPP/R1BQK2R b KQkq - 0 7','d8a5'),
(5,0,'4k3/p3bb2/2p2p2/2p1p1p1/NnP1P1P1/BPN1KP2/P7/8 b - - 4 33','b4c2'),
(6,0,'8/1b6/1r2pk1p/p1N2pp1/8/2P2P2/6PK/R7 w - - 3 46','c5d7'),
(7,0,'rnbqk2r/pp1pbppp/5n2/4N3/8/4P3/PPP2PPP/RNBQKB1R b KQkq - 0 6','d8a5'),
(8,0,'8/1p2r3/pPpN2K1/P1Pp3p/3P3k/8/8/8 w - - 0 50','d6f5'),
(9,0,'r1b1kb2/p4p1p/4pB2/qpP1n3/2pQ4/P1N3P1/1P3P1P/R3KB1R b KQq - 0 15','e5f3'),
(10,0,'2kr4/ppp2p1p/2n1rp2/8/1b1P4/2N2N2/PP3PPP/R2R1K2 w - - 5 15','d4d5'),
(11,0,'r4rk1/ppp2ppp/1nnqp3/5b2/2PP4/2N2N2/PP2BPPP/R2Q1RK1 w - - 0 12','c4c5'),
(12,0,'6rk/7p/5r1P/3N4/2P5/p1P2P2/K7/7R w - - 1 38','d5f6'),
(13,0,'6r1/2p2N1k/p6P/8/1p2n3/1P6/1PP5/3K3R b - - 4 35','e4f2'),
(14,0,'6k1/2R1p2p/6p1/N5b1/4p3/8/4BPPK/1r6 b - - 0 36','g5f4'),
(15,0,'3r1rk1/1b3pbp/p3p1p1/4P3/1pn2P2/1Q3N2/PB2N1PP/2Rq3K w - - 0 25','c1d1'),
(16,0,'2r1rnk1/2pq1pp1/pp1b3p/3Q4/PP1Pn3/4PN2/1NR2PPP/4BRK1 b - - 0 21','d6h2'),
(17,0,'8/6p1/N6p/8/2k5/2p2K2/3p2PP/3R4 b - - 1 41','c3c2'),
(18,0,'8/1p4qk/1PnQ4/3p4/8/4R3/5PPP/6K1 b - - 13 49','g7a1'),
(19,0,'r2qkb1r/p1p1pp1p/6p1/7Q/Pn1Pn3/1B6/1P3PPP/R1B1K1NR w KQkq - 0 12','h5b5'),
(20,0,'r6k/1q3b1p/2p5/2Pp1p2/3P1P2/3QP2P/1p4BK/1R6 b - - 0 35','a8a1'),
(21,0,'7k/2r4P/5R2/p3pN2/1p2Pn2/3P2K1/PP6/8 b - - 0 53','f4h5'),
(22,0,'r1q4k/4p1r1/n4p2/2pP2p1/7P/P3BR1Q/1P4P1/5R1K b - - 2 37','g5g4'),
(23,0,'8/2k3p1/1N2B3/pK3P1p/P1P5/8/5r2/8 b - - 1 51','f2b2'),
(24,0,'2r1kb1r/pp3ppp/1qn1p2n/2ppP3/3P1P2/1NPQ1N2/PP4PP/R1B1K2R b KQk - 4 10','c5c4'),
(25,0,'r1bk1b1r/pp3ppp/2n1pn2/4p1N1/2B5/2N5/PP3PPP/R1B1K2R w KQ - 0 10','g5f7'),
(26,0,'r1bqk2r/ppp2ppp/3p1nn1/3Pp3/1bP1P3/3BB3/PP1N1PPP/R2QK1NR w KQkq - 0 8','d1a4'),
(27,0,'2b5/8/2PK4/p2N1p2/2k3p1/6P1/8/8 w - - 2 64','d5b6'),
(28,0,'2rqk2r/5ppp/p3p3/3pPnPP/1bnP1P2/2N2B2/1P2KB2/1R1Q3R w k - 0 22','d1a4'),
(29,0,'r1bqkb1r/3p1ppp/p1p2n2/4N3/4P3/8/PPP2PPP/RNBQK2R b KQkq - 0 8','d8a5'),
(30,0,'2k2r2/ppqrRpp1/2p4p/5p2/PQP5/1P6/6PP/R5K1 w - - 0 27','e7d7'),
(31,0,'r4rk1/pp1b1ppp/4pn2/3p4/3q4/PP1B4/2P2PPP/R2Q1RK1 w - - 0 16','d3h7'),
(32,0,'1r1k2r1/pR6/3pP3/2p2p2/8/2P2P2/P4P2/1R2K3 b - - 0 27','g8g1'),
(33,0,'r5k1/pp1b1pp1/5n1p/3p4/1P1q2P1/P2B3P/2PQ4/2K1R3 w - - 0 24','d3h7'),
(34,0,'5rk1/p1R2pp1/6p1/4Nq2/8/3QP2P/5PPK/8 b - - 0 28','f5e5'),
(35,0,'8/6pp/5n1k/3nQ3/8/P4N2/5PPK/3r4 b - - 2 34','f6g4'),
(36,0,'1k4n1/8/2K3B1/4p2p/2P4P/8/7P/8 b - - 0 38','g8e7'),
(37,0,'1r2r1k1/1bq3p1/1pn1p2p/p1pB4/P3Q3/5N2/1P3PPP/R2R2K1 w - - 0 21','d5e6'),
(38,0,'8/5pk1/1Q2nqp1/2p5/3p4/PB1P2P1/1PP2PK1/8 b - - 0 39','e6f4'),
(39,0,'8/3k2pp/1Pp2p2/8/4Pn2/4r3/6PP/1R4K1 w - - 1 35','b6b7'),
(40,0,'r2q1rk1/pp2bppp/2p2n2/3p4/3Q4/nPN3P1/P1P1PPBP/R1B2RK1 b - - 2 13','a3c2'),
(41,0,'1r6/7p/2pkb3/p2p1p2/P2B1P2/1rP5/2K2P1P/R5R1 w - - 2 30','d4e5'),
(42,0,'3rr3/1p1q1kpp/p1p2n2/3pRQ2/3P4/P1N3P1/1PP3PP/4R1K1 b - - 6 23','d7f5'),
(43,0,'4r1k1/1ppn2b1/p2p2Q1/3Pp1Br/4np1P/8/PPP5/2K5 w - - 0 32','g6e8'),
(44,0,'8/p4pk1/5p1p/8/P3R1q1/6Pb/1QP2P1P/6KB b - - 2 25','g4d1'),
(45,0,'4rr2/5pk1/p1q1p1pp/1p6/2pPR1Q1/P1P5/1P3PPP/4R1K1 b - - 0 31','f7f5'),
(46,0,'8/1R6/3rpk1p/2N1n1p1/6P1/7P/5K2/8 w - - 6 44','c5e4'),
(47,0,'r5k1/pp4p1/2nnR3/3p4/2pP4/2P2Pq1/PPB5/R2Q1K2 b - - 0 24','g3h3'),
(48,0,'8/p3R3/2pN4/P1P3pp/5r2/3b2k1/6P1/6K1 w - - 3 40','e7e3'),
(49,0,'1r3r2/n3k2p/2qnpp2/pb1p4/B1pP1P2/N1P2N2/1RQ3PP/1R5K b - - 7 25','b5a4'),
(50,0,'r3r1k1/pp3pp1/2p4p/3p4/1P6/2PP2q1/P1B3Q1/R3R1K1 b - - 1 31','e8e1'),
(51,0,'5k2/1r4pp/p1RNrpb1/8/8/P1K5/2P4P/6R1 w - - 16 33','c6c8'),
(52,0,'r4r2/pp2qpbk/2pp1np1/6Q1/4P2P/2N2B2/PPP2P2/2KR3R b - h3 0 17','g7h6'),
(53,0,'8/1k4B1/1P5p/5p2/4r1P1/5NK1/8/8 b - - 0 60','e4g4'),
(54,0,'8/1p6/3p1k2/8/4Pn2/5B2/P4K1r/1R6 w - - 7 44','f2g3'),
(55,0,'1r6/1p3pk1/4p1p1/PN4bp/1P6/2P2R2/1KB3nP/8 w - - 3 31','f3g3'),
(56,0,'2r2k2/1p3p2/p6p/4Q3/8/PPP3P1/KB1q3P/8 w - - 1 42','e5h8'),
(57,0,'8/6p1/5pp1/P7/Pk5P/4b1K1/8/4N3 w - - 2 41','e1c2'),
(58,0,'r7/1r3pkp/6p1/1p1p4/1Bpn1P2/P7/1PP3PP/4RRK1 w - - 0 23','b4c3'),
(59,0,'1R6/1n3p2/2k1p3/3pP1p1/3P3P/2PK2P1/1r2N3/8 b - h3 0 27','b7c5'),
(60,0,'r5k1/p5bp/1p1p2p1/4p1Rn/7P/2PQPrBq/PP3P2/2KR4 w - - 0 21','d3d5'),
(61,0,'rnb1k2r/pp2qppp/8/4p3/4n3/2P2N2/P3BPPP/R1BQ1RK1 w kq - 0 11','d1a4'),
(62,0,'k7/5p2/1n2p3/N3P1p1/1r1P2Pp/K2R3P/5P2/8 b - - 0 47','b4a4'),
(63,0,'6k1/p3r1p1/1pp4p/3p1Q2/3P2P1/2P4q/PP3R2/6K1 w - - 0 40','f5f8'),
(64,0,'r5k1/5Qp1/4q2p/4N1b1/1n1P4/4B1P1/1P4K1/5R2 b - - 0 41','e6f7'),
(65,0,'8/5p2/p3k1p1/1P2P3/1P3PP1/6r1/R3K3/8 b - - 0 36','g3g2'),
(66,0,'6k1/1Npr1p2/8/2P5/3bK3/8/8/7R w - - 4 58','c5c6'),
(67,0,'4r2r/p2k1p2/Pp5p/3p1b2/4pN2/4KnBP/1P3P2/2RR4 b - - 3 36','d5d4'),
(68,0,'rn1q1rk1/pp2bppp/2p1bp2/8/8/3BBN2/PPP1QPPP/2KR3R w - - 6 11','d3h7'),
(69,0,'rnbq1rk1/1p2ppbp/p2p1np1/8/2PN1B2/2N2B1P/PP3PP1/R2Q1RK1 b - - 2 11','e7e5'),
(70,0,'6k1/1bp1qpp1/1pN4p/p2n4/2P5/1P5P/PB4BK/8 w - - 0 26','c6e7'),
(71,0,'2r2r1k/p1pR1pp1/Bp5p/2n5/8/P4P2/2P3PP/5R1K w - - 3 26','a6c8'),
(72,0,'r1b1k1nr/ppp2ppp/8/8/1bBq4/8/PP1N1PPP/R2QK1NR w KQkq - 0 10','d1a4'),
(73,0,'r1b2rk1/pp3pp1/7q/3QP2p/P2P4/2PB4/6PP/R4RK1 b - - 0 19','h6e3'),
(74,0,'r4rk1/4bppp/n1p1p1n1/p2qP3/N2P4/P3BN2/5PPP/R2QR1K1 w - - 1 16','a4b6'),
(75,0,'r3kb1r/1pp2pp1/p1b4p/3qp3/8/5N2/PPP2PPP/R2QR1K1 w kq - 0 14','e1e5'),
(76,0,'4r3/7k/6p1/2b2pqp/1P6/1Q6/6PP/1R5K w - - 0 40','b3f7'),
(77,0,'1rb5/2q2pk1/2pN2pp/1pPp2nn/1P1P4/3QP1P1/2B3K1/7R w - - 0 30','d6e8'),
(78,0,'3r2k1/pR2b1p1/5r1p/2pPNp1Q/2Pn1B2/7P/P1q3P1/5RK1 b - - 0 21','d4e2'),
(79,0,'r2q1r1k/1b1n1p1p/p2N1np1/1p2p1Q1/4P3/2P2P2/PP2B1PP/RN3RK1 b - - 0 15','d8b6'),
(80,0,'8/4k3/2p5/4BR2/4r2p/7P/5bPK/8 w - - 4 35','e5f6'),
(81,0,'r4rk1/ppp2pp1/1bnp3p/4p1q1/4P2N/2PP3b/PPQNBPPP/2R2RK1 w - - 9 13','d2f3'),
(82,0,'3rr1k1/p3pp2/2p1b1p1/qp4N1/3PP3/4B1P1/P1Q2RBP/6K1 b - - 1 22','a5e1'),
(83,0,'5rk1/p4pp1/1pp3n1/7p/3PP1q1/4QRP1/PP3PKP/5R2 b - - 1 29','g6h4'),
(84,0,'8/p4pkp/1q4p1/2p5/2Q2b2/1P2P1P1/P2r1P1P/5RK1 w - - 0 28','c4c3'),
(85,0,'2R5/2Prk3/1b5p/p4pp1/P6P/4PpP1/5P2/6K1 w - - 0 44','c8e8'),
(86,0,'r5k1/p1Q5/1p2p1q1/2b3p1/2Pp1r2/3P4/B6P/R5RK w - - 0 28','c7f4'),
(87,0,'r2q1rk1/ppp1ppbp/2n3p1/3n1b2/3P4/P2Q1NP1/1P2PPBP/RNB2RK1 w - - 1 11','e2e4'),
(88,0,'2b2rk1/2P2ppp/r1B1p3/R1Qnq3/3N4/8/5PPP/2R3K1 b - - 0 27','a6a5'),
(89,0,'3r1k2/1pq2pbQ/p1pN1p1p/2P2b1r/PP3P2/8/6PP/2R2RK1 w - - 0 31','d6f5'),
(90,0,'8/8/8/5pK1/4kP1P/R5P1/p5r1/8 b - - 2 48','g2g3'),
(91,0,'3r4/p5rp/1k3p2/2pp4/R3n3/1P2PNP1/P4P1P/3R2K1 b - - 2 23','e4c3'),
(92,0,'r3qrk1/p1p2ppp/3p4/2pN4/4P3/5Q2/PbP2PPP/3R1RK1 w - - 0 15','d5c7'),
(93,0,'8/8/8/2pR4/2P4p/1P2k2P/Pr4P1/5K2 b - - 23 44','b2b1'),
(94,0,'r2q2k1/p5pp/2p1br2/2p3B1/3p2Q1/1P6/P1P3PP/R4RK1 w - - 0 22','g5f6'),
(95,0,'6q1/5rkn/pppQ1p1R/3p1P2/3Pp3/2P3P1/PP3P1P/6K1 w - - 9 41','h6g6'),
(96,1,'r1bqk2r/4bppp/3p1n2/p3p3/1NP1P3/1P3P2/1P4PP/RNBQ1RK1 b kq - 0 14','d8b6'),
(97,1,'r3k3/6Rp/p7/P1p1b3/3p4/4pPP1/1P2K2P/8 w - - 0 41','g7g8'),
(98,1,'3n1rk1/6p1/6Q1/1p2p3/3pP1B1/3P2q1/8/R6K w - - 0 35','g4e6'),
(99,1,'2r3k1/1p2p1bp/p5p1/3q4/3P4/1PP1p3/P1Q1B1PP/5RK1 w - - 1 22','e2c4'),
(100,1,'2kr4/pp3Rb1/7p/3p2pn/PP6/7r/2BN4/3K1R2 w - - 0 30','c2f5'),
(101,1,'3r4/bpk2p2/p2Rp2p/N3n3/5P2/P1NR3P/1PP4K/6r1 w - - 0 30','d6d8'),
(102,1,'1r2k1nr/Q1pn1pp1/4p2p/3pP1q1/3P4/P7/1PPN1PP1/R3K1NR b KQk - 1 12','g5g2'),
(103,1,'r4rk1/ppp2pp1/3p2qp/1P2n2b/2P1P3/5P2/PBB3PP/1R2QRK1 b - - 4 19','e5f3'),
(104,1,'2r3k1/pp1q1pp1/1b3p1p/n4b2/3P4/1P2P1P1/PQ1NNPBP/R5K1 b - - 2 18','c8c2'),
(105,1,'1r1r2k1/p5pp/2Q5/4p1q1/5p2/1PPP3P/P2R1PP1/4R1K1 b - - 0 23','f4f3'),
(106,1,'4r1k1/pb5p/1p2p3/5N2/4n3/P5P1/BP1r1PP1/2R1RK2 b - - 0 28','d2f2'),
(107,1,'3r2k1/5bpp/p7/2NpqP2/1r6/4PR1P/2Q3P1/2R3K1 w - - 0 32','c5d3'),
(108,1,'2k4r/p7/1q6/5pP1/3nBPn1/P5p1/1PPQ2K1/R3NR2 b - - 0 25','h8h2'),
(109,1,'r2qkb1r/ppp2ppp/7B/4p3/2BPP3/5Q2/PPP3PP/RN4K1 b kq - 0 10','d8d4'),
(110,1,'rn3rk1/pp1q1pBp/3b4/1Npp4/8/1P3b2/P1PPBPPP/R2Q1RK1 b - - 0 12','f3e2'),
(111,1,'5rk1/p1p3p1/1R4Q1/2q1p2p/P4p1b/2PP1P2/2PB1nPN/5RK1 b - - 3 27','f2h3'),
(112,1,'8/1p6/5p2/1kP5/3Q1b2/6qB/P1P3P1/7K w - - 7 46','h3d7'),
(113,1,'8/5R2/6R1/1p2p3/6nP/1rp3k1/6P1/5K2 w - - 2 48','f7f3'),
(114,1,'4R3/p6p/1p4pk/8/2PB4/6bP/4K1P1/2q2Q2 b - - 6 35','c1c4'),
(115,1,'8/3b4/p7/3p2pp/3Pk3/1pPN3P/3K2P1/8 w - g6 0 41','d3c5'),
(116,1,'6k1/1p3r1p/4p1p1/p1p5/2P1Q3/PP3Pq1/1BP5/3R1K2 b - - 3 32','f7f3'),
(117,1,'r4rk1/5pb1/p2pp1nB/1p6/1P2q1N1/P7/5QPP/3R1R1K b - - 0 26','e4g4'),
(118,1,'r1b2qk1/p5b1/2N3p1/3Ppn2/1P2Q3/2P2P2/P7/2R1K2R b K - 1 26','f5g3'),
(119,1,'r1b2rk1/pp3ppp/4p1n1/7Q/2PN3q/4P3/P1B3PP/3R1RK1 w - - 1 19','c2g6'),
(120,1,'r1b1k1nr/ppqp1ppp/2n1p3/8/2B1P3/1QP2N2/P4PPP/R1B2RK1 b kq - 4 9','c6a5'),
(121,1,'8/4r1k1/2q2p2/5Q2/1R4p1/2P3K1/2P2P1P/8 b - - 4 41','c6c3'),
(122,1,'3r1rk1/p5pp/4p3/2q1Q3/8/2P4P/P5P1/R3R2K b - - 0 22','f8f1'),
(123,1,'1r3rk1/4ppB1/p2p2p1/3P3p/Q3R3/1B3q2/1PP4P/1K1R4 b - - 0 24','f3d1'),
(124,1,'5k2/pp4p1/2p2r1p/1q2b3/N7/1P2P3/P4RPP/3Q2K1 b - - 1 27','e5h2'),
(125,1,'4r1k1/p3qppp/b4n2/2p5/1pN5/1B2R1PP/PPP1Q1P1/6K1 b - - 0 23','a6c4'),
(126,1,'r2q1rk1/1p3pb1/4b1p1/3ppn1p/B2n4/2PP3P/PP2NPPN/R1BQ1RK1 b - - 0 17','d4e2'),
(127,1,'3r1rk1/1pp2pp1/p4b1B/3RPP2/2p3Q1/P7/1q4PP/5R1K b - - 0 27','d8d5'),
(128,1,'r1b1kb1r/1pqp1ppp/p1n1p3/6B1/2B1P1n1/2N2N1P/PP2QPP1/R4RK1 b kq - 0 10','c6d4'),
(129,1,'r3rn2/1b1q1p1k/pn4pp/1p6/3B4/PPNB3P/2RQ1PP1/4R1K1 b - - 0 29','e8e1'),
(130,1,'2r5/p4pk1/1p4pp/8/4N3/1P3P2/Pnr2RPP/1R4K1 w - - 7 27','b1b2'),
(131,1,'6rk/1pp2p1p/p1bpqr2/6R1/2P1P1Q1/PP4P1/6BP/4R1K1 b - - 0 28','e6g4'),
(132,1,'r3r1k1/pp1q2pp/2p2p2/3p4/3PbQ1N/2P3P1/PP4PP/4RRK1 b - - 5 21','g7g5'),
(133,1,'6k1/1p3pp1/p1bN2q1/4p2p/5n2/PB5P/1P3PP1/3Q2K1 w - - 2 32','b3f7'),
(134,1,'8/3NR2p/6k1/2p2p2/2Pb3B/3b3P/q7/7K w - - 2 47','d7f8'),
(135,1,'8/3R1pr1/1p4k1/p3P3/P1B1K3/5P2/5b2/8 b - - 2 42','f7f5'),
(136,1,'r2r1k2/pp1n3R/2p1qp2/4p3/8/2Q5/PPP1N2P/4R1K1 b - - 0 27','e6g8'),
(137,1,'r1b2rk1/6p1/p6p/1p1pqB1Q/8/8/P5PP/R4R1K w - - 0 23','f5h7'),
(138,1,'6k1/pp4pp/2p2p2/2P5/1Pq1r3/P1Q3P1/2R3KP/2B5 b - - 0 29','e4e2'),
(139,1,'5rk1/p2nq1p1/1pb1p1P1/3pP2p/2pP1r1P/P1P2NQ1/2P1B3/R4RK1 b - - 0 26','f4g4'),
(140,1,'r1b2rk1/1p3pp1/p2q3p/2pN1P1Q/Pn1p4/1B1P3P/1PP3P1/4RRK1 b - - 7 21','b4d5'),
(141,1,'1R3b2/3bppkp/3p4/2rP3p/2q5/4Q2P/4NPP1/6K1 w - - 0 32','e3g5'),
(142,1,'3r1Bk1/5pbp/2p3p1/8/8/2N5/P4PPP/2n1R1K1 w - - 0 22','f8g7'),
(143,1,'r2qk2r/2pbbppp/p2p1n2/1p2p1N1/3nP3/1BN4P/PPPP1PP1/R1BQ1RK1 w kq - 4 10','g5f7'),
(144,1,'r2qk2r/ppp2ppp/2p2n2/4b3/4P1b1/5N2/PPP2PPP/RNBQ1RK1 w kq - 0 8','d1d8'),
(145,1,'2b3k1/4n1pp/1p6/7P/r7/1r5N/1B6/1K1R4 w - - 0 30','d1d8'),
(146,1,'2q3k1/6p1/5pQp/4pP2/2r3PK/p1P1r2P/P2R4/2R5 w - - 16 40','c1d1'),
(147,1,'B5k1/p1q2p1p/4b1pP/2p3B1/4Q1P1/2P3b1/Pr6/3R1K2 w - - 2 29','d1d8'),
(148,1,'1r1qr1k1/pb3ppp/2n2n2/2p1p3/P2p4/B2P2P1/P2N1PBP/1R1QR1K1 w - - 0 17','b1b7'),
(149,1,'5rk1/1b3p1p/1p4p1/p2qP3/Q7/4P3/P3BPPP/2R3K1 w - - 1 22','e2f3'),
(150,1,'4r1k1/ppp3pp/3p2rq/3Pp3/3bPp2/1P1P1Q1P/PB3PP1/1R3RK1 b - - 4 18','g6g3'),
(151,1,'r3br2/pp2q1pk/2p1p3/3pN1B1/8/2P1P1n1/PP3PPP/2KR3R w - - 0 21','h2g3'),
(152,1,'1k4r1/ppp5/3r4/3P4/1P2Pn2/P4B2/3R1P2/3R1K2 b - - 4 35','d6g6'),
(153,1,'1r4k1/3R2pp/pp2p2q/5pQ1/PPP1N3/7P/1b3PK1/8 b - - 1 33','f5e4'),
(154,1,'r3nrk1/p5bp/1p4p1/4q3/6P1/2P5/P1P1Q2P/R1B1R1K1 w - - 0 21','e2c4'),
(155,1,'8/6R1/3k1pP1/3PnP2/1p1pP2p/3P3P/Q7/4qBK1 b - - 4 39','e5f3'),
(156,1,'3rq2k/1b4b1/pp4pp/3p1p2/1PP2N2/P4P2/2Q3PP/3R1BK1 b - - 0 30','e8e3'),
(157,1,'2Q2R2/1pp5/3p2pp/4k3/4qpP1/7P/2r5/6K1 w - - 2 41','f8e8'),
(158,1,'5rk1/2p3pp/5pr1/pp1pP1B1/3P4/4Q2q/PP3P2/R2B1RK1 b - - 1 30','g6g5'),
(159,1,'8/6k1/8/5KPp/7P/3r1p1R/8/8 b - - 0 43','f3f2'),
(160,1,'r1bq1rk1/4bppp/n1p2n2/pp2N3/4P3/P2P3P/BPP3P1/RNBQ1RK1 b - - 0 11','d8d4'),
(161,1,'4rr1k/pp4pn/2p1R2p/2N1q3/8/1Q6/PPP2PPP/5RK1 b - - 0 21','e5c5'),
(162,1,'5r1k/2q4p/p1bppb1Q/1p3p2/1P1p1P2/1B1P2r1/PBP3PP/R6K w - - 0 26','h6f8'),
(163,1,'6k1/1p2bppp/p4n2/2pb4/P7/4P1P1/1B3PBP/3N2K1 w - - 1 21','b2f6'),
(164,1,'r4rk1/p2n2n1/2b2p1Q/2p1p1p1/2p1P1qN/3P2R1/PB3PB1/5RK1 b - - 1 25','g4h4'),
(165,1,'r3kb1r/ppp1pppp/2n5/4q3/6b1/5N2/PPPPQPPP/R1B1KB1R w KQkq - 6 8','e2e5'),
(166,1,'8/1b1rkppp/4p3/PR6/3PnP2/3K1NP1/6BP/8 b - - 0 28','b7a6'),
(167,1,'r1bqkb1r/pp1p1ppp/1nn1p3/2p1P3/2PP4/2N1B3/PP3PPP/R2QKBNR w KQkq - 2 7','d4c5'),
(168,1,'rn1qkb1r/pp3ppp/4pn2/1bp1N3/5P2/2N2Q2/PPPP2PP/R1B1K2R w KQkq - 0 9','f3b7'),
(169,1,'r2b1rk1/5ppp/p2p4/q1pn4/3P3P/2PB1N2/1P2QP2/2KR3R w - - 0 21','e2e4'),
(170,1,'r1b1r3/2p2p1k/1pNp1qpb/3PP3/p1P1P2p/Pn1B2Q1/1P2N1PP/3R1RK1 b - - 0 27','f6f1'),
(171,1,'1k6/ppp4r/5B1P/2Pn1B2/bP2p1p1/P3P1P1/3r1PK1/1R5R b - - 0 37','d5e3'),
(172,1,'8/p2bq1kp/4pRp1/2ppn2P/5Q2/8/PPP3P1/2K5 w - - 0 28','h5h6'),
(173,1,'2r3k1/pp5p/2n3pB/3p4/1P1P4/1r6/5R1K/3R4 w - - 4 29','d1f1'),
(174,1,'7k/4R3/4Np2/3p4/7K/P3PPn1/6P1/1r6 b - - 0 33','g3f5'),
(175,1,'r1bqkbnr/3p1ppp/8/1B2p3/3pP3/3P4/PP3PPP/RNBQK2R b KQkq - 0 9','d8a5'),
(176,1,'r3kb1r/pp3ppp/1q3n2/2p1N3/4P3/2N5/PPP2PPP/R2QK2R b KQkq - 0 10','b6b2'),
(177,1,'r2q1rn1/1p1b3k/1ppp2p1/4p1Pp/4P2N/P2PB2P/1PP2Q2/R3KR2 w Q - 0 21','f2f7'),
(178,1,'8/8/2Q5/2p5/1pQ2bP1/6k1/4r3/6K1 b - - 0 43','e2e1'),
(179,1,'2r4k/1p1R2R1/2p4p/8/p2B4/P5PP/1r1n2PK/8 b - - 2 30','d2f3'),
(180,1,'5r2/3P4/1pR5/p3p1k1/6P1/P3b1K1/1P4P1/3R4 b - - 0 36','e3f2'),
(181,1,'r5k1/p3nr1p/4p1PB/1p2Pp2/3p4/P4q2/1PP3P1/2KR3R w - - 0 22','g6f7'),
(182,1,'3rq1k1/pp4p1/5nQp/3pN3/3P3P/8/PP4P1/5RK1 w - - 2 27','f1f6'),
(183,1,'5rk1/1p4p1/p7/1q1p2NQ/4b3/2P1R2P/PP4P1/5RK1 b - - 0 30','b5f1'),
(184,1,'r2qr1k1/1pp2pbp/p7/n1PQ3n/3P1p2/P1N2P2/1P2NBPP/R4RK1 b - - 0 17','d8d5'),
(185,1,'3r2k1/pbr2p1p/2p2qpQ/1R2Np2/1P1P4/4P3/P4PPP/2R3K1 b - - 0 21','c6b5'),
(186,1,'r3r1k1/1p1q1pp1/p1bB1b1p/8/2P2P2/3B4/PPQ3PP/3R1RK1 b - - 0 19','f6d4'),
(187,1,'r3k1nr/ppp2ppp/8/2nq4/P1bPp3/R1B1P1N1/1PQK2PP/5BR1 w kq - 3 16','f1c4'),
(188,1,'rn3b1r/p1Qqk2p/1p4p1/8/8/3pP3/PPP3PP/R1B2RK1 w - - 1 18','c7e5'),
(189,1,'3r2k1/ppQ2p1b/5q2/4p1p1/4PbPp/P2B1N1P/1P3PK1/3R4 b - - 1 33','h7e4'),
(190,1,'1r1q2rk/p1p5/2pp1p1p/6n1/1PPQPB2/P7/4NPP1/2R2RK1 b - - 0 22','g5f3'),
(191,1,'r1b1kb1r/ppqnp1p1/2p1Q3/3p3p/3P2n1/5NP1/PPPN1PBP/R1B2RK1 b kq - 0 11','d7e5'),
(192,2,'1Q6/8/pp2q1pk/2p1P3/3p4/1P4P1/P1P4K/8 w - - 1 46','b8h8'),
(193,2,'rn1qr2k/pp3p1p/2pb1p2/3P1b2/3P1PP1/2P2Q2/PP2N2P/R1B1KB1R b KQ - 0 13','f5e4'),
(194,2,'rn1qkbnr/1b1p1p2/1p2p2p/p5p1/3QPP2/2N4N/PPP1B1PP/R1B2RK1 b kq - 0 9','f8c5'),
(195,2,'rn2k3/p1pp1p2/1p6/3b4/4nQBq/4P3/PP3PP1/RN2K3 w Qq - 0 19','g4d7'),
(196,2,'4k3/1Q2r3/2p2p2/2Pp4/P2PqP2/8/4r1Rp/5R1K w - - 7 40','b7c8'),
(197,2,'r1b4r/ppq1k1pp/2n1pp2/3p4/8/3nN3/PP1NQPPP/2R2RK1 w - - 0 18','e3d5'),
(198,2,'8/5Q2/p3pb2/1p1p1k2/1P1P2p1/P3P2P/2r1q1PK/8 w - - 4 44','f7h7'),
(199,2,'5r2/6pk/7p/3p3b/8/1PP1pN2/P4QPP/4R2K b - - 0 44','e3f2'),
(200,2,'r1b3k1/pp4p1/3Qp2p/3p4/6nq/B2B4/P1P2rP1/R4RK1 w - - 0 22','d6f8'),
(201,2,'rnb1k2r/pp3ppp/4pB2/2bq4/8/5N2/PP2PPPP/RN1QKB1R b KQkq - 0 7','c5f2'),
(202,2,'1r2r3/2p4k/2pp1Q2/p5B1/8/3P4/P4PPK/3q4 w - - 13 32','f6f7'),
(203,2,'r3k2r/ppn1qppp/2pbbp2/8/2PP4/3B1N2/PP2QPPP/R1B2RK1 w kq - 3 11','c4c5'),
(204,2,'2rq1rk1/p2n1ppp/1bBQ1nb1/8/2P3P1/2N4P/PP2NP2/R1B2RK1 b - - 0 15','b6c5'),
(205,2,'r1b2rk1/pp2q1pp/2p1pp2/8/2nP4/2P2N2/P1BQ1PPP/R3R1K1 w - - 0 17','d2d3'),
(206,2,'8/R7/1p2kp2/8/5PP1/P1Prp3/1PK5/8 b - - 1 42','e3e2'),
(207,2,'1r3rk1/ppp2pp1/1n1qp2p/2P5/3n4/PQ1B1NPP/1P2RP2/4R1K1 w - - 0 23','f3d4'),
(208,2,'2k4r/1pp2ppp/p1p2q1r/8/3RP1n1/1Q3NP1/PPP2P1P/5RK1 b - - 0 17','g4h2'),
(209,2,'2r3k1/1p3ppp/p7/3p4/1P1Nn3/P1q1P2P/1Q2RPPK/8 w - - 7 28','e2c2'),
(210,2,'1r1q1rk1/p2bbpp1/4pn1p/3p4/3Q3B/1PNB4/P1P2PPP/R4RK1 b - - 1 14','b8b4'),
(211,2,'r1b2rk1/5p2/p6p/1p1Pp1pn/2p1P3/P4P2/1PB2qPP/R1Q1R1NK b - - 5 22','h5f4'),
(212,2,'r1bQ3q/5p1k/1pp2p1p/5P2/p3P1RP/6PK/P5B1/8 w - - 2 36','d8e7'),
(213,2,'r3r1k1/1Q5p/1p3qpB/p1p1p3/2Pb4/P7/1P1R1PPP/4R1K1 b - - 5 27','g6g5'),
(214,2,'4rr1k/6pp/p5q1/1p1p4/3B3Q/2P4P/PP1R2b1/4R1K1 w - - 0 30','d2g2'),
(215,2,'r1b1kb1r/2qp1pp1/p1p1p3/7p/4P1n1/2P4P/PPQ1BPP1/RNB2RK1 w kq - 1 11','h3g4'),
(216,2,'r2r2k1/ppq1bpp1/2p1pnNp/8/3P4/1QP3N1/PP3PPP/R3R1K1 b - - 4 16','f7g6'),
(217,2,'4rrk1/p4p1p/1ppq4/3p3n/3P1p2/2N1P2P/PP3RPK/3Q1R2 w - - 0 26','d1h5'),
(218,2,'2r4r/2p2k1p/p3ppp1/n1P5/1R5Q/4Pq2/1P3P1P/3RK3 w - - 0 27','b4f4'),
(219,2,'5rk1/2q1bpp1/4p2p/nQ1pP3/3P4/p4r2/3B1PPP/RR4K1 w - - 0 27','d2a5'),
(220,2,'3r4/8/1R4pk/1P3p1p/3bn2P/3R2P1/6K1/3B4 b - - 2 42','d4b6'),
(221,2,'3r2k1/1p3rp1/2nq1p1Q/8/1p1P3P/1P4R1/PB3PP1/4R1K1 b - - 0 27','d6g3'),
(222,2,'2rq1rk1/1p3pp1/p6p/2pPp1b1/P1B1b1P1/4B3/1P2QP2/R3K2R w KQ - 0 21','e3g5'),
(223,2,'8/5Q2/4pB1p/5kp1/3P4/4qP1K/2r4P/5R2 b - - 4 35','g5g4'),
(224,2,'r4rk1/6b1/pp1p3p/2pNp1pq/1PPBP3/P2P1pPP/5P2/1R1QR1K1 b - - 0 26','h5h3'),
(225,2,'3r1rk1/pp1b1ppp/2pQ3n/8/4PP1q/1B3R1P/PPP1N1P1/R5K1 b - - 0 17','d7g4'),
(226,2,'1r1q4/5k1p/4npp1/4pN2/1B1pP1Q1/P6P/2r2PP1/3R2K1 w - - 6 34','f5d6'),
(227,2,'7k/R5p1/7p/1p2p1PK/3r4/1B1b4/1P3P1P/8 b - - 2 44','g7g6'),
(228,2,'3r4/p4ppk/1p4rp/3p3R/3Rn1q1/3QP1N1/PP3PP1/6K1 w - - 4 31','d4e4'),
(229,2,'r2qkb1r/2B1pppp/2n1bn2/1p6/2pP4/4PN2/1P1N1PPP/R2QKB1R b KQkq - 0 9','a8a1'),
(230,2,'6k1/5pp1/7p/p3P3/1b2Q3/5N1P/1P2RPPK/2qr4 w - - 5 34','e2c2'),
(231,2,'2n1r3/kpR3pp/8/nPB2p2/8/5B2/5PPP/6K1 b - - 4 28','a7b8'),
(232,2,'r1bqk1nr/pp3pp1/2n1p2p/2bpP1N1/3p1P2/3B4/PPP3PP/RNBQ1RK1 w kq - 0 9','d1h5'),
(233,2,'1b3rk1/pp3ppp/3r3q/1Q1p4/8/2P2N2/PP3PPP/3R1R1K b - - 4 20','d6f6'),
(234,2,'3n1rk1/1pp3pp/3pp1q1/pP2p3/P3Pr1b/2PP1N1P/5PPK/R2QR1N1 w - - 2 19','g2g3'),
(235,2,'5b2/7p/1kp1b1p1/1q3p2/R1pPp3/4P1P1/2rN1PP1/Q5K1 w - - 0 38','a4a8'),
(236,2,'r2q1rk1/p3nppp/3b1n2/8/3P2bQ/2N1P3/PP1B1PPP/R3KBNR b KQ - 4 13','e7f5'),
(237,2,'1r3r2/5kq1/b2p1p2/p3pRn1/2PpP2Q/3P3P/P5BK/5R2 w - - 0 32','f5g5'),
(238,2,'1b1rr2k/pp3pp1/2p5/2PpqB1b/PP4P1/4P2P/2QN1P2/R4RK1 w - - 1 22','d2f3'),
(239,2,'r1bqk2r/pp3ppp/1nn1p3/8/Qb6/B5P1/3PPPBP/RN2K1NR w KQkq - 2 10','g2c6'),
(240,2,'5rk1/pp2nppp/1b6/8/4N3/5QPK/Pr5P/5R2 w - - 0 21','f3a3'),
(241,2,'2k2r2/ppn4r/2p1p3/3qB3/1PRP2pP/P1R1p1P1/3NQP2/6K1 b - - 1 32','f8f2'),
(242,2,'1k5r/p1q2p2/Bpb1p1p1/4nnPp/3rNB1P/7Q/PP6/2R2RK1 w - - 4 24','c1c6'),
(243,2,'rnbqk2r/pp3pQ1/3p1n2/2p1pP2/7b/2NP4/PPPB2B1/R4KNR b kq - 2 13','h8h7'),
(244,2,'rn1qk2r/pb1nbppp/1p2p3/2ppP3/3P4/P2B1N2/1PP1NPPP/R1BQ1RK1 b kq - 1 9','c5c4'),
(245,2,'8/4kpp1/7p/p4P2/PpB1n3/1Pr4P/6P1/3R2K1 w - - 13 45','d1e1'),
(246,2,'1r3k2/6p1/1pRr1p1p/pP1p1P2/P1nB4/2R3P1/7P/6K1 w - - 15 39','c3c4'),
(247,2,'4r3/ppp1rk1p/5ppP/3b4/1Q2q1P1/P3P2R/4BP2/3R1K2 w - - 7 28','d1d5'),
(248,2,'3r4/p5k1/8/P1p5/2P1P1p1/3P2R1/2Q3PK/4q3 b - - 1 42','d8h8'),
(249,2,'8/7p/R5p1/1pBppkP1/1Pb4K/4P2P/8/6r1 w - - 7 50','e3e4'),
(250,2,'3Q4/p5qk/2p4p/2P5/r7/8/P4P2/5R1K b - - 5 37','a4d4'),
(251,2,'5rk1/pRp2R2/1b3Pp1/6Kp/5r2/1B6/P6P/8 b - - 3 31','f4g4'),
(252,2,'r1b1kb1r/ppp2ppp/2n2n2/3pP3/1q1P1B2/5N2/PPPQ2PP/RN2KB1R b KQkq - 2 8','b4b2'),
(253,2,'2r3k1/6pp/1p2p1r1/p2b4/3PBp1q/2P3P1/PP3P1P/3RRQK1 b - - 0 24','f4g3'),
(254,2,'2k2b1r/ppp2Rpp/1nq1p3/4P3/2Pr4/1P6/P5PP/RNBQ2K1 w - - 0 14','f7f8'),
(255,2,'7k/pQ1n2pp/4q3/4p3/4N3/5r1P/PPr2P2/R3R1K1 w - - 0 25','e4g5'),
(256,2,'r1bq1rk1/1p1nppbp/pn1p2p1/8/P2NP3/1BN1BP2/1PP3PP/R2Q1RK1 w - - 3 12','a4a5'),
(257,2,'1r1q1rk1/1B3pp1/p2bp1np/1p4N1/3P3R/P5P1/1PQB1P1P/R5K1 b - - 0 18','h6g5'),
(258,2,'r1bq1rk1/1p3ppp/p2bpn2/6B1/1nP4Q/3B1N2/PP3PPP/RN2K2R w KQ - 5 15','d3h7'),
(259,2,'2rq1rk1/pQ3ppp/8/2b5/2Nn1B2/2P5/P5PP/4RRK1 w - - 2 18','c3d4'),
(260,2,'rn3rk1/p2qppbp/bp1p2p1/2pn2N1/5Q2/2P3PB/PP2PP1P/RNB1K2R w KQ - 0 11','f4h4'),
(261,2,'r2qr1k1/1p3ppp/p7/3pn3/P5b1/2P1P1B1/2B2PPP/R2Q1RK1 w - - 2 17','d1d4'),
(262,2,'4brk1/pp4pp/1q2p3/3N4/2r2PPK/P3p3/1P1Q3P/2R2R2 w - - 0 23','d5b6'),
(263,2,'r2qn3/pp4kp/2ppQnp1/4p3/5PP1/2PP3P/PP4KN/R3R3 b - f3 0 25','f6d5'),
(264,2,'1r4k1/3Q2pp/2p2p2/1q1bp3/8/1N3P1P/rPP3P1/1K1RR3 w - - 0 26','d1d5'),
(265,2,'8/3b4/5b2/7p/4kB2/1R4Kp/1P6/8 b - - 0 58','h5h4'),
(266,2,'3r4/pp6/2p1Nk2/5P1p/5bpP/3r4/PP4R1/3R3K w - - 0 36','d1d3'),
(267,2,'8/1p3Q2/pkrpp3/7r/4q3/8/PPP3P1/1K2R3 w - - 4 40','f7f2'),
(268,2,'2k1r2r/pbppb1p1/1p1P3p/4Pq2/8/P1N2N2/1PPQ2PP/2KR3R b - - 0 18','b7f3'),
(269,2,'r2qk2r/ppp1bpQ1/2n1pn1p/3p4/3P3N/P3P1P1/1PP2PBP/R1B1R1K1 b kq - 2 13','h8h7'),
(270,2,'7Q/p6r/3n3k/3P3p/4pPq1/6B1/1P4K1/7R w - - 3 57','h8f6'),
(271,2,'8/6k1/ppn3r1/2pQpnq1/2Pp1p1p/P2P1P1P/1P1B2P1/4R1RK b - - 10 32','g6d6'),
(272,2,'5rk1/5ppp/1p1b4/1q6/3p2Q1/4P3/5PPP/B4RK1 w - - 0 22','g4d4'),
(273,2,'6k1/5rq1/8/8/8/PP6/1RQ3PP/6K1 b - - 2 41','g7d4'),
(274,2,'r1bq1rk1/2p2pp1/p1np3p/1p6/3Pn3/PB3N1P/1P1Q1PP1/R1B2RK1 w - - 0 14','d2c2'),
(275,2,'3r1rk1/pp2b1pp/1qn5/8/6Q1/4nNP1/PP4BP/R1BR2K1 w - - 0 18','g4e6'),
(276,2,'1r1r3k/1R4p1/p1pQ2qp/P1P1Pp1b/2B2P2/8/6PP/5RK1 b - - 0 28','g6d6'),
(277,2,'r3k2r/pRp2pp1/2n2n1p/3p1qN1/3P4/2P1B3/P1P2PP1/3QK2R b Kkq - 0 14','e8c8'),
(278,2,'1k1r4/p2r4/1R1p1n1p/1Q1q1pp1/8/P4P1P/1P3BP1/2R3K1 b - - 0 29','a7b6'),
(279,2,'2b3r1/6pp/3k1p2/1p2pP2/3pB3/4q3/1P2Q1PP/2R4K w - - 4 31','e2c2'),
(280,2,'r3k2r/ppp2ppp/1b3n2/4n3/2B3b1/5N2/PP3PPP/RNBR2K1 w kq - 0 12','d1e1'),
(281,2,'1r4k1/7p/3q1R2/3pp3/8/1QPP3P/1P4P1/6K1 b - - 0 28','d6d8'),
(282,2,'r1b2rk1/ppq2ppp/2n1N3/2bpP3/2p2B2/2P1Q3/PPP1BPPP/R4RK1 b - - 0 13','f7e6'),
(283,2,'4rrk1/p1p2pp1/1p2b2p/n2n4/3PQ1Nq/P1PB3P/3B1PP1/1R2R1K1 b - - 6 21','f7f5'),
(284,2,'5r1k/ppp1qBp1/3b3p/4p2Q/3nN3/3P2PP/PP5P/5RK1 w - - 3 23','f1f6'),
(285,2,'8/1PQ5/6pk/3q4/P7/4P3/2p2P2/5K2 b - - 8 68','d5h1'),
(286,2,'r1r5/1p4kp/p4qp1/4p3/4P1b1/1Q1B4/PP4PP/5R1K w - - 0 29','b3b7'),
(287,2,'r1bR1b1r/ppp1kBp1/7p/4p3/6n1/1nN2N1P/PP3PP1/R1B3K1 b - - 0 13','b3a1');
