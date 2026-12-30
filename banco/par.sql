-- Chefe da Semana (só em dupla): ranking próprio, que recomeça toda segunda-feira. Cada jogador guarda a sua melhor luta. Só se lê e grava pelas funções.
create table public.par_pontos (
  user_id uuid not null references public.jogadores(user_id) on delete cascade,
  semana date not null,
  pts bigint not null, cls text not null, cls2 text not null, amigo text not null, dif smallint not null, tempo int not null, dano smallint not null, venceu boolean not null, em timestamptz not null default now(),
  primary key (user_id, semana)
);
create index par_pontos_semana on public.par_pontos (semana, pts desc);
alter table public.par_pontos enable row level security;
revoke all on public.par_pontos from public, authenticated, anonymous;

create function public.par_pontuar(d jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c text; c2 text; f int; t int; q int; v boolean; a text; p numeric; s date := public.rank_semana(); w date; antes bigint; ms bigint;
  k text[] := array['paladino','sacerdote','druida','mago','guerreiro','arqueiro','bardo','bruxo','filosofo'];
begin
  if u is null then return null; end if;
  begin
    c := d->>'cls'; c2 := d->>'cls2'; f := (d->>'dif')::int; t := (d->>'tempo')::int; q := (d->>'dano')::int; w := (d->>'semana')::date; v := coalesce((d->>'venceu')::boolean, false);
    a := left(btrim(regexp_replace(coalesce(d->>'amigo', ''), '[^[:alnum:] ._-]', '', 'g')), 16);
  exception when others then return '{"erro":"invalida"}'::jsonb; end;
  if a = '' then a := 'Amigo'; end if;
  if c is null or not c = any(k) or c2 is null or not c2 = any(k) or f is null or f not between 0 and 300 or t is null or t not between 0 and 420 or q is null or q not between 0 and 100 or w is null
    or (v and t < 15) then return '{"erro":"invalida"}'::jsonb; end if;
  if w <> s and not (w = s - 7 and now() at time zone 'America/Sao_Paulo' < s::timestamp + interval '3 hours') then return '{"erro":"velha"}'::jsonb; end if;
  p := floor((case when v then 20000 + greatest(0, 300 - t) * 80 else 120 * q end)::numeric * (100 + 50 * f) / 100);
  perform public.rank_jogador(u);
  select x.pts into antes from public.par_pontos x where x.user_id = u and x.semana = w;
  insert into public.par_pontos as x (user_id, semana, pts, cls, cls2, amigo, dif, tempo, dano, venceu) values (u, w, p, c, c2, a, f, t, q, v)
    on conflict (user_id, semana) do update set pts = excluded.pts, cls = excluded.cls, cls2 = excluded.cls2, amigo = excluded.amigo, dif = excluded.dif, tempo = excluded.tempo, dano = excluded.dano, venceu = excluded.venceu, em = now() where excluded.pts > x.pts;
  select x.pts into ms from public.par_pontos x where x.user_id = u and x.semana = w;
  return jsonb_build_object('pts', p, 'recorde', antes is null or p > antes, 'melhor', ms, 'semana', 1 + (select count(*) from public.par_pontos x where x.semana = w and x.pts > ms));
end $$;

create function public.par_ranking() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); s date := public.rank_semana(); r jsonb; begin
  if u is null then return null; end if;
  with o as (select x.*, g.nome, rank() over (order by x.pts desc) as lugar, row_number() over (order by x.pts desc, x.em) as linha from public.par_pontos x join public.jogadores g using (user_id) where x.semana = s),
    l as (select o.linha, o.user_id = u as eu, jsonb_build_object('lugar', o.lugar, 'nome', o.nome, 'pts', o.pts, 'cls', o.cls, 'cls2', o.cls2, 'amigo', o.amigo, 'dif', o.dif, 'tempo', o.tempo, 'dano', o.dano, 'venceu', o.venceu, 'eu', o.user_id = u) as d from o where o.linha <= 50 or o.user_id = u)
  select jsonb_build_object('semana', s, 'lista', coalesce(jsonb_agg(l.d order by l.linha) filter (where l.linha <= 50), '[]'::jsonb), 'eu', (select l2.d from l l2 where l2.eu), 'total', (select count(*) from o)) into r from l;
  return r;
end $$;

revoke all on function public.par_pontuar(jsonb), public.par_ranking() from public;
grant execute on function public.par_pontuar(jsonb), public.par_ranking() to authenticated;
