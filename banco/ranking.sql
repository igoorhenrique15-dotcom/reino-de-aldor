-- Ranking de pontuação da partida.
-- O jogo manda os números da partida; quem calcula os pontos é o banco. Ninguém lê nem grava nas tabelas direto: só pelas funções.
-- O nome mostrado é escolhido pelo jogador (começa como "Herói 12345"); o e-mail nunca aparece.
create table public.jogadores (
  user_id uuid primary key references neon_auth."user"(id) on delete cascade,
  nome text not null check (nome ~ '^[A-Za-z0-9À-ÖØ-öø-ÿ]([A-Za-z0-9À-ÖØ-öø-ÿ _.-]{1,14})[A-Za-z0-9À-ÖØ-öø-ÿ]$')
);
create unique index jogadores_nome on public.jogadores (lower(nome));
-- a melhor partida de cada classe em cada semana
create table public.pontos (
  user_id uuid not null references public.jogadores(user_id) on delete cascade,
  semana date not null,
  cls text not null check (cls in ('paladino','sacerdote','druida','mago','guerreiro','arqueiro','bardo','bruxo','filosofo')),
  pts bigint not null, mapa smallint not null, dif smallint not null, abates int not null, chefes int not null, tempo int not null, nivel int not null,
  venceu boolean not null, dupla boolean not null, auto boolean not null, jura boolean not null,
  em timestamptz not null default now(),
  primary key (user_id, semana, cls)
);
create index pontos_semana on public.pontos (semana, pts desc);
alter table public.jogadores enable row level security;
alter table public.pontos enable row level security;
revoke all on public.jogadores, public.pontos from public, authenticated, anonymous;

create function public.rank_semana() returns date language sql stable set search_path = '' as $$ select date_trunc('week', now() at time zone 'America/Sao_Paulo')::date $$;

create function public.rank_jogador(u uuid) returns text language plpgsql set search_path = '' as $$
declare n text; begin
  select j.nome into n from public.jogadores j where j.user_id = u; if found then return n; end if;
  for t in 1..30 loop
    begin insert into public.jogadores(user_id, nome) values (u, 'Herói ' || (10000 + floor(random() * 90000)::int)) on conflict (user_id) do nothing;
    exception when unique_violation then continue; end;
    select j.nome into n from public.jogadores j where j.user_id = u; if found then return n; end if;
  end loop;
  return null;
end $$;

create function public.pontuar(d jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c text; m int; f int; a int; b int; t int; n int; v boolean; j boolean; p numeric; s date := public.rank_semana(); antes bigint; ms bigint; mg bigint; q int;
  pos int[] := array[0,2,4,6,8,10,1,3,5,7,9,11]; alto int[] := array[283,288,293,299,304,310,315,320,326,331]; k int;
begin
  if u is null then return null; end if;
  begin
    c := d->>'cls'; m := (d->>'mapa')::int; f := (d->>'dif')::int; a := (d->>'abates')::int; b := (d->>'chefes')::int; t := (d->>'tempo')::int; n := (d->>'nivel')::int;
    v := coalesce((d->>'venceu')::boolean, false); j := coalesce((d->>'jura')::boolean, false); q := least(24, greatest(0, coalesce((d->>'ref')::int, 0)));
  exception when others then return '{"erro":"invalida"}'::jsonb; end;
  -- números que nenhuma partida de verdade alcança ficam de fora
  if c is null or c not in ('paladino','sacerdote','druida','mago','guerreiro','arqueiro','bardo','bruxo','filosofo')
    or m is null or m not between 0 and 27 or f is null or f not between 0 and 300 or t is null or t not between 30 and 43200
    or a is null or a < 0 or a > 500 + t * 100 or b is null or b < 0 or b > 10 + t / 3 or n is null or n not between 1 and 3000 then return '{"erro":"invalida"}'::jsonb; end if;
  -- a praia (12), o apartamento (13) e a mente do Filósofo (14) valem o lugar do reino que deu a força deles; hospital (15), shopping (16) e trono (17) vêm depois do templo; as dez terras (18 a 27) valem conforme a força que pedem
  k := case when m >= 15 then m - 3 when m >= 12 then q else pos[m + 1] end;
  p := a::numeric * 10 + b * 2500 + t * 8 + n * 150;
  p := floor(p * (case when v then 125 else 100 end) / 100); p := floor(p * (case when k >= 15 then alto[k - 14] else 100 + 15 * k end) / 100); p := floor(p * (100 + 50 * f) / 100); p := floor(p * (case when j then 110 else 100 end) / 100);
  perform public.rank_jogador(u);
  select max(x.pts) into antes from public.pontos x where x.user_id = u;
  insert into public.pontos as x (user_id, semana, cls, pts, mapa, dif, abates, chefes, tempo, nivel, venceu, dupla, auto, jura)
    values (u, s, c, p, m, f, a, b, t, n, v, coalesce((d->>'dupla')::boolean, false), coalesce((d->>'auto')::boolean, false), j)
    on conflict (user_id, semana, cls) do update set pts = excluded.pts, mapa = excluded.mapa, dif = excluded.dif, abates = excluded.abates, chefes = excluded.chefes, tempo = excluded.tempo, nivel = excluded.nivel,
      venceu = excluded.venceu, dupla = excluded.dupla, auto = excluded.auto, jura = excluded.jura, em = now() where excluded.pts > x.pts;
  select max(x.pts) filter (where x.semana = s), max(x.pts) into ms, mg from public.pontos x where x.user_id = u;
  return jsonb_build_object('pts', p, 'recorde', antes is null or p > antes, 'melhor', mg,
    'semana', 1 + (select count(*) from (select 1 from public.pontos x where x.semana = s group by x.user_id having max(x.pts) > ms) q),
    'geral', 1 + (select count(*) from (select 1 from public.pontos x group by x.user_id having max(x.pts) > mg) q));
end $$;

-- a melhor partida de cada jogador: 50 primeiros e a posição de quem pergunta
create function public.ranking(semanal boolean, classe text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); r jsonb; begin
  if u is null then return null; end if;
  with m as (select distinct on (x.user_id) x.* from public.pontos x where (not semanal or x.semana = public.rank_semana()) and (classe is null or x.cls = classe) order by x.user_id, x.pts desc, x.em),
    o as (select m.*, g.nome, rank() over (order by m.pts desc) as lugar, row_number() over (order by m.pts desc, m.em) as linha from m join public.jogadores g using (user_id)),
    l as (select o.linha, o.user_id = u as eu, jsonb_build_object('lugar', o.lugar, 'nome', o.nome, 'pts', o.pts, 'cls', o.cls, 'mapa', o.mapa, 'dif', o.dif, 'abates', o.abates, 'chefes', o.chefes, 'tempo', o.tempo, 'nivel', o.nivel,
      'venceu', o.venceu, 'dupla', o.dupla, 'auto', o.auto, 'eu', o.user_id = u) as d from o where o.linha <= 50 or o.user_id = u)
  select jsonb_build_object('lista', coalesce(jsonb_agg(l.d order by l.linha) filter (where l.linha <= 50), '[]'::jsonb), 'eu', (select l2.d from l l2 where l2.eu), 'total', (select count(*) from o), 'nome', (select g.nome from public.jogadores g where g.user_id = u)) into r from l;
  return r;
end $$;

create function public.ranking_nome(novo text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n text := regexp_replace(btrim(coalesce(novo, '')), '\s+', ' ', 'g'); begin
  if u is null then return null; end if;
  perform public.rank_jogador(u);
  update public.jogadores j set nome = n where j.user_id = u;
  return jsonb_build_object('nome', n);
exception when unique_violation then return '{"erro":"existe"}'::jsonb; when check_violation then return '{"erro":"formato"}'::jsonb;
end $$;

revoke all on function public.rank_semana(), public.rank_jogador(uuid), public.pontuar(jsonb), public.ranking(boolean, text), public.ranking_nome(text) from public;
grant execute on function public.pontuar(jsonb), public.ranking(boolean, text), public.ranking_nome(text) to authenticated;
