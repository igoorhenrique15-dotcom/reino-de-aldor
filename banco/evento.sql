-- Evento da semana: ranking próprio, que recomeça toda segunda-feira (mesma semana do ranking.sql). Só se lê e grava pelas funções.
create table public.evento_pontos (
  user_id uuid not null references public.jogadores(user_id) on delete cascade,
  semana date not null,
  pts bigint not null, cls text not null, mapa smallint not null, dif smallint not null, abates int not null, chefes int not null, tempo int not null, nivel int not null,
  venceu boolean not null, auto boolean not null, em timestamptz not null default now(),
  primary key (user_id, semana)
);
create index evento_pontos_semana on public.evento_pontos (semana, pts desc);
alter table public.evento_pontos enable row level security;
revoke all on public.evento_pontos from public, authenticated, anonymous;

create function public.evento_pontuar(d jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c text; m int; f int; a int; b int; t int; n int; v boolean; p numeric; s date := public.rank_semana(); w date; antes bigint; ms bigint;
begin
  if u is null then return null; end if;
  begin
    c := d->>'cls'; m := (d->>'mapa')::int; f := (d->>'dif')::int; a := (d->>'abates')::int; b := (d->>'chefes')::int; t := (d->>'tempo')::int; n := (d->>'nivel')::int; w := (d->>'semana')::date;
    v := coalesce((d->>'venceu')::boolean, false);
  exception when others then return '{"erro":"invalida"}'::jsonb; end;
  if c is null or c not in ('paladino','sacerdote','druida','mago','guerreiro','arqueiro','bardo','bruxo','filosofo')
    or m is null or m not between 0 and 11 or f is null or f not between 0 and 300 or t is null or t not between 30 and 2400
    or a is null or a < 0 or a > 500 + t * 100 or b is null or b < 0 or b > 10 or n is null or n not between 1 and 3000 or w is null then return '{"erro":"invalida"}'::jsonb; end if;
  -- quem começou no domingo e acabou na madrugada de segunda ainda conta na semana em que começou
  if w <> s and not (w = s - 7 and now() at time zone 'America/Sao_Paulo' < s::timestamp + interval '3 hours') then return '{"erro":"velha"}'::jsonb; end if;
  p := a::numeric * 10 + b * 2500 + t * 8 + n * 150;
  p := floor(p * (case when v then 125 else 100 end) / 100); p := floor(p * (100 + 50 * f) / 100);
  perform public.rank_jogador(u);
  select x.pts into antes from public.evento_pontos x where x.user_id = u and x.semana = w;
  insert into public.evento_pontos as x (user_id, semana, pts, cls, mapa, dif, abates, chefes, tempo, nivel, venceu, auto)
    values (u, w, p, c, m, f, a, b, t, n, v, coalesce((d->>'auto')::boolean, false))
    on conflict (user_id, semana) do update set pts = excluded.pts, cls = excluded.cls, mapa = excluded.mapa, dif = excluded.dif, abates = excluded.abates, chefes = excluded.chefes, tempo = excluded.tempo, nivel = excluded.nivel,
      venceu = excluded.venceu, auto = excluded.auto, em = now() where excluded.pts > x.pts;
  select x.pts into ms from public.evento_pontos x where x.user_id = u and x.semana = w;
  return jsonb_build_object('pts', p, 'recorde', antes is null or p > antes, 'melhor', ms, 'semana', 1 + (select count(*) from public.evento_pontos x where x.semana = w and x.pts > ms));
end $$;

-- os 50 primeiros desta semana, a linha de quem pergunta e o lugar dele na semana passada
create function public.evento_ranking() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); s date := public.rank_semana(); r jsonb; pa jsonb; begin
  if u is null then return null; end if;
  select jsonb_build_object('semana', s - 7, 'pts', e.pts, 'lugar', 1 + (select count(*) from public.evento_pontos x where x.semana = s - 7 and x.pts > e.pts), 'total', (select count(*) from public.evento_pontos x where x.semana = s - 7))
    into pa from public.evento_pontos e where e.user_id = u and e.semana = s - 7;
  with o as (select x.*, g.nome, rank() over (order by x.pts desc) as lugar, row_number() over (order by x.pts desc, x.em) as linha from public.evento_pontos x join public.jogadores g using (user_id) where x.semana = s),
    l as (select o.linha, o.user_id = u as eu, jsonb_build_object('lugar', o.lugar, 'nome', o.nome, 'pts', o.pts, 'cls', o.cls, 'mapa', o.mapa, 'dif', o.dif, 'abates', o.abates, 'chefes', o.chefes, 'tempo', o.tempo, 'nivel', o.nivel,
      'venceu', o.venceu, 'dupla', false, 'auto', o.auto, 'eu', o.user_id = u) as d from o where o.linha <= 50 or o.user_id = u)
  select jsonb_build_object('semana', s, 'lista', coalesce(jsonb_agg(l.d order by l.linha) filter (where l.linha <= 50), '[]'::jsonb), 'eu', (select l2.d from l l2 where l2.eu), 'total', (select count(*) from o),
    'nome', (select g.nome from public.jogadores g where g.user_id = u), 'passada', pa) into r from l;
  return r;
end $$;

revoke all on function public.evento_pontuar(jsonb), public.evento_ranking() from public;
grant execute on function public.evento_pontuar(jsonb), public.evento_ranking() to authenticated;
