-- Amigos, convites para a dupla e cópias do progresso. Tudo só por funções; o nome é o do ranking e o e-mail nunca aparece.
alter table public.jogadores add column visto timestamptz;
-- um par por linha: quem pediu e quem recebeu
create table public.amigos (
  de uuid not null references public.jogadores(user_id) on delete cascade,
  para uuid not null references public.jogadores(user_id) on delete cascade,
  aceito boolean not null default false, em timestamptz not null default now(),
  primary key (de, para), check (de <> para)
);
create unique index amigos_par on public.amigos (least(de, para), greatest(de, para));
create index amigos_para on public.amigos (para);
create table public.convites (
  de uuid not null references public.jogadores(user_id) on delete cascade,
  para uuid not null references public.jogadores(user_id) on delete cascade,
  codigo text not null, em timestamptz not null default now(), primary key (de, para)
);
create index convites_para on public.convites (para);
alter table public.amigos enable row level security;
alter table public.convites enable row level security;
revoke all on public.amigos, public.convites from public, authenticated, anonymous;

create function public.amigos_ver() returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n text; r jsonb; begin
  if u is null then return null; end if;
  n := public.rank_jogador(u);
  update public.jogadores j set visto = now() where j.user_id = u and (j.visto is null or j.visto < now() - interval '15 seconds');
  select jsonb_build_object('nome', n,
    'amigos', coalesce((select jsonb_agg(jsonb_build_object('nome', j.nome, 'on', coalesce(j.visto > now() - interval '75 seconds', false), 'cls', g.resumo->>'cls', 'nv', g.resumo->'nv',
        'torre', case when g.dados->'torre'->>'r' ~ '^[0-9]{1,6}$' then (g.dados->'torre'->>'r')::int else 0 end,
        'sem', (select max(x.pts) from public.pontos x where x.user_id = j.user_id and x.semana = public.rank_semana()), 'ger', (select max(x.pts) from public.pontos x where x.user_id = j.user_id)) order by (j.visto > now() - interval '75 seconds') desc nulls last, lower(j.nome))
      from public.amigos a join public.jogadores j on j.user_id = case when a.de = u then a.para else a.de end left join public.progresso g on g.user_id = j.user_id where a.aceito and u in (a.de, a.para)), '[]'::jsonb),
    'pedidos', coalesce((select jsonb_agg(j.nome order by a.em) from public.amigos a join public.jogadores j on j.user_id = a.de where a.para = u and not a.aceito), '[]'::jsonb),
    'enviados', coalesce((select jsonb_agg(j.nome order by a.em) from public.amigos a join public.jogadores j on j.user_id = a.para where a.de = u and not a.aceito), '[]'::jsonb),
    'convites', coalesce((select jsonb_agg(jsonb_build_object('nome', j.nome, 'codigo', c.codigo) order by c.em desc) from public.convites c join public.jogadores j on j.user_id = c.de
      where c.para = u and exists (select 1 from public.salas s where s.codigo = c.codigo and s.dono = c.de and s.convidado is null and s.resposta is null and s.criado_em > now() - interval '20 minutes')), '[]'::jsonb)) into r;
  return r;
end $$;

create function public.amigo_pedir(nome text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); q uuid; a public.amigos; begin
  if u is null then return null; end if;
  perform public.rank_jogador(u);
  select j.user_id into q from public.jogadores j where lower(j.nome) = lower(regexp_replace(btrim(coalesce(amigo_pedir.nome, '')), '\s+', ' ', 'g'));
  if q is null then return '{"erro":"nao"}'::jsonb; end if;
  if q = u then return '{"erro":"eu"}'::jsonb; end if;
  select * into a from public.amigos x where (x.de = u and x.para = q) or (x.de = q and x.para = u);
  if found then
    if a.aceito then return '{"erro":"ja"}'::jsonb; end if;
    if a.de = u then return '{"erro":"espera"}'::jsonb; end if;
    update public.amigos x set aceito = true where x.de = q and x.para = u; return '{"ok":"amigos"}'::jsonb;
  end if;
  if (select count(*) from public.amigos x where u in (x.de, x.para)) >= 60 then return '{"erro":"cheio"}'::jsonb; end if;
  if (select count(*) from public.amigos x where x.para = q and not x.aceito) >= 40 then return '{"erro":"cheio"}'::jsonb; end if;
  insert into public.amigos(de, para) values (u, q) on conflict do nothing;
  return '{"ok":"pedido"}'::jsonb;
end $$;

-- aceita um pedido, recusa, cancela ou desfaz a amizade
create function public.amigo_responder(nome text, aceita boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); q uuid; begin
  if u is null then return false; end if;
  select j.user_id into q from public.jogadores j where lower(j.nome) = lower(amigo_responder.nome); if q is null then return false; end if;
  if aceita then update public.amigos x set aceito = true where x.de = q and x.para = u and not x.aceito;
  else delete from public.amigos x where (x.de = u and x.para = q) or (x.de = q and x.para = u); end if;
  if found and not aceita then delete from public.convites c where (c.de = u and c.para = q) or (c.de = q and c.para = u); return true; end if;
  return found;
end $$;

create function public.amigo_chamar(nome text, codigo text) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); q uuid; begin
  if u is null then return false; end if;
  select j.user_id into q from public.jogadores j join public.amigos a on a.aceito and ((a.de = u and a.para = j.user_id) or (a.para = u and a.de = j.user_id)) where lower(j.nome) = lower(amigo_chamar.nome);
  if q is null or not exists (select 1 from public.salas s where s.codigo = amigo_chamar.codigo and s.dono = u) then return false; end if;
  delete from public.convites c where c.em < now() - interval '1 day';
  insert into public.convites as c (de, para, codigo) values (u, q, amigo_chamar.codigo) on conflict (de, para) do update set codigo = excluded.codigo, em = now();
  return true;
end $$;

create function public.convite_recusar(nome text) returns boolean language plpgsql security definer set search_path = '' as $$
begin delete from public.convites c using public.jogadores j where c.para = auth.uid() and j.user_id = c.de and lower(j.nome) = lower(convite_recusar.nome); return found; end $$;

-- cópias do progresso: uma por dia de jogo, as 5 últimas
create table public.progresso_copias (
  id bigint generated always as identity primary key,
  user_id uuid not null references neon_auth."user"(id) on delete cascade,
  em timestamptz not null default now(), dados jsonb not null
);
create index progresso_copias_dono on public.progresso_copias (user_id, em desc);
alter table public.progresso_copias enable row level security;
revoke all on public.progresso_copias from public, authenticated, anonymous;
insert into public.progresso_copias (user_id, em, dados) select p.user_id, p.copia_em, p.copia from public.progresso p where p.copia is not null and p.copia_em is not null;

create function public.copia_guarda(u uuid, d jsonb) returns void language plpgsql set search_path = '' as $$
begin
  insert into public.progresso_copias(user_id, dados) values (u, d);
  delete from public.progresso_copias c where c.user_id = u and c.id not in (select x.id from public.progresso_copias x where x.user_id = u order by x.em desc, x.id desc limit 5);
end $$;
create or replace function public.progresso_hora() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.atualizado_em := now();
  if tg_op = 'UPDATE' then
    new.copia := old.copia; new.copia_em := old.copia_em;
    if old.dados is distinct from new.dados and not exists (select 1 from public.progresso_copias c where c.user_id = old.user_id and c.em > now() - interval '20 hours') then perform public.copia_guarda(old.user_id, old.dados); end if;
  else new.copia := null; new.copia_em := null; end if;
  return new;
end $$;

create function public.copias_ver() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'em', c.em, 'dados', c.dados) order by c.em desc, c.id desc), '[]'::jsonb) from public.progresso_copias c where c.user_id = auth.uid() $$;
-- troca o progresso pela cópia; o que valia até agora vira uma cópia também, então dá para voltar atrás
create function public.copia_voltar(copia bigint, versao integer, resumo jsonb) returns integer language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); d jsonb; p public.progresso; begin
  if u is null or octet_length(coalesce(copia_voltar.resumo, '{}'::jsonb)::text) > 2000 then return null; end if;
  select c.dados into d from public.progresso_copias c where c.id = copia_voltar.copia and c.user_id = u; if not found then return null; end if;
  select * into p from public.progresso x where x.user_id = u and x.versao = copia_voltar.versao for update; if not found then return null; end if;
  perform public.copia_guarda(u, p.dados);
  update public.progresso x set dados = d, resumo = coalesce(copia_voltar.resumo, '{}'::jsonb), versao = p.versao + 1 where x.user_id = u;
  return p.versao + 1;
end $$;

revoke all on function public.amigos_ver(), public.amigo_pedir(text), public.amigo_responder(text, boolean), public.amigo_chamar(text, text), public.convite_recusar(text), public.copia_guarda(uuid, jsonb), public.copias_ver(), public.copia_voltar(bigint, integer, jsonb) from public;
grant execute on function public.amigos_ver(), public.amigo_pedir(text), public.amigo_responder(text, boolean), public.amigo_chamar(text, text), public.convite_recusar(text), public.copias_ver(), public.copia_voltar(bigint, integer, jsonb) to authenticated;
