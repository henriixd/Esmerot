-- Servidor do Esmerot. Cole tudo no SQL Editor do projeto da organização ESMEROT e clique em Run.
-- Pode rodar mais de uma vez: não apaga contas.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.esmerot_config(id int primary key default 1 check (id = 1), canal text not null);
-- aberto = false: ninguém cria conta nova, e quem já tem conta continua jogando
alter table public.esmerot_config add column if not exists aberto boolean not null default true;
alter table public.esmerot_config drop column if exists convite;
drop function if exists public.es_criar(text, text, text, text, jsonb, bigint);
create table if not exists public.esmerot_contas(
  id text primary key, nome text not null, chave text not null, sessao text, save jsonb not null, t bigint not null,
  falhas int not null default 0, trava timestamptz, criado timestamptz not null default now());

-- ninguém lê nem escreve nas tabelas direto: só pelas funções abaixo
alter table public.esmerot_config enable row level security;
alter table public.esmerot_contas enable row level security;
revoke all on public.esmerot_config, public.esmerot_contas from public, anon, authenticated;

insert into public.esmerot_config(id, canal)
values (1, 'mundo-' || encode(extensions.gen_random_bytes(20), 'hex'))
on conflict (id) do nothing;

create or replace function public.es_criar(p_id text, p_nome text, p_chave text, p_save jsonb, p_t bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare c public.esmerot_config; tk text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  select * into c from public.esmerot_config where id = 1;
  if not c.aberto then return '{"erro":"fechado"}'; end if;
  if (select count(*) from public.esmerot_contas where criado > now() - interval '1 hour') >= 40 then return '{"erro":"calma"}'; end if;
  if p_id is null or p_id !~ '^c([0-9a-f]{2}){2,64}$' or char_length(coalesce(p_nome, '')) not between 2 and 16
     or char_length(coalesce(p_chave, '')) not between 40 and 64 or p_save is null or pg_catalog.pg_column_size(p_save) > 60000 or p_t is null then return '{"erro":"dados"}'; end if;
  if (select count(*) from public.esmerot_contas) >= 300 then return '{"erro":"cheio"}'; end if;
  insert into public.esmerot_contas(id, nome, chave, sessao, save, t)
  values (p_id, p_nome, extensions.crypt(p_chave, extensions.gen_salt('bf', 8)), encode(extensions.digest(tk, 'sha256'), 'hex'), p_save, p_t) on conflict (id) do nothing;
  if not found then return '{"erro":"existe"}'; end if;
  return jsonb_build_object('token', tk, 'canal', c.canal);
end $$;

create or replace function public.es_entrar(p_id text, p_chave text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a public.esmerot_contas; tk text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  select * into a from public.esmerot_contas where id = p_id for update;
  if not found then return '{"erro":"naoexiste"}'; end if;
  if a.trava > now() then return '{"erro":"espera"}'; end if;
  if extensions.crypt(coalesce(p_chave, ''), a.chave) <> a.chave then
    update public.esmerot_contas set falhas = case when a.falhas >= 5 then 0 else a.falhas + 1 end,
      trava = case when a.falhas >= 5 then now() + interval '2 minutes' end where id = p_id;
    return '{"erro":"senha"}';
  end if;
  update public.esmerot_contas set falhas = 0, trava = null, sessao = encode(extensions.digest(tk, 'sha256'), 'hex') where id = p_id;
  return jsonb_build_object('token', tk, 'save', a.save, 't', a.t, 'canal', (select canal from public.esmerot_config where id = 1));
end $$;

create or replace function public.es_salvar(p_id text, p_token text, p_save jsonb, p_t bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if p_save is null or p_t is null or pg_catalog.pg_column_size(p_save) > 60000 then return '{"erro":"dados"}'; end if;
  update public.esmerot_contas set save = p_save, t = p_t where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if not found then return '{"erro":"sessao"}'; end if;
  return '{"ok":true}';
end $$;

create or replace function public.es_senha(p_id text, p_token text, p_nova text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if char_length(coalesce(p_nova, '')) not between 40 and 64 then return '{"erro":"dados"}'; end if;
  update public.esmerot_contas set chave = extensions.crypt(p_nova, extensions.gen_salt('bf', 8)) where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if not found then return '{"erro":"sessao"}'; end if;
  return '{"ok":true}';
end $$;

-- códigos de quem usar primeiro: cada um só vale para a primeira conta que resgatar
create table if not exists public.esmerot_codigos(codigo text primary key, conta text not null, usado timestamptz not null default now());
alter table public.esmerot_codigos enable row level security;
revoke all on public.esmerot_codigos from public, anon, authenticated;
create or replace function public.es_codigo(p_id text, p_token text, p_codigo text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.esmerot_contas where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if not found then return '{"erro":"sessao"}'; end if;
  if coalesce(p_codigo, '') !~ '^[A-Za-z0-9+/]{8}$' or (select count(*) from public.esmerot_codigos where conta = p_id) >= 1000 then return '{"erro":"dados"}'; end if;
  insert into public.esmerot_codigos(codigo, conta) values (p_codigo, p_id) on conflict (codigo) do nothing;
  if not found and not exists (select 1 from public.esmerot_codigos where codigo = p_codigo and conta = p_id) then return '{"erro":"usado"}'; end if;
  return '{"ok":true}';
end $$;
revoke all on function public.es_codigo(text, text, text) from public;
grant execute on function public.es_codigo(text, text, text) to anon, authenticated;

-- ---------- loja: venda dos passes por Pix
create table if not exists public.esmerot_loja(
  id int primary key default 1 check (id = 1), aberta boolean not null default false,
  chave_pix text, nome text, cidade text, contato text, limite_centavos int not null default 20000,
  check (not aberta or (char_length(trim(coalesce(chave_pix, ''))) between 5 and 77 and char_length(trim(coalesce(nome, ''))) between 2 and 25 and char_length(trim(coalesce(cidade, ''))) between 2 and 15 and char_length(trim(coalesce(contato, ''))) between 5 and 80)));
create table if not exists public.esmerot_itens(item text primary key, nome text not null, centavos int not null check (centavos > 0));
create table if not exists public.esmerot_pedidos(
  id text primary key, criado timestamptz not null default now(), jogador text not null, produto text not null, valor numeric(10,2) not null,
  status text not null default 'aguardando' check (status in ('aguardando', 'pago', 'entregue', 'cancelado')), conta text not null, item text not null, centavos int not null);
create index if not exists esmerot_pedidos_conta on public.esmerot_pedidos(conta, status);
alter table public.esmerot_loja enable row level security;
alter table public.esmerot_itens enable row level security;
alter table public.esmerot_pedidos enable row level security;
revoke all on public.esmerot_loja, public.esmerot_itens, public.esmerot_pedidos from public, anon, authenticated;
insert into public.esmerot_loja(id) values (1) on conflict (id) do nothing;
insert into public.esmerot_itens(item, nome, centavos) values ('xp2', 'Passe 2x XP', 1000), ('passe', 'Passe de Teleporte', 2000), ('bot', 'Passe Bot', 7000), ('xp10', 'Passe 10x XP', 18000) on conflict (item) do nothing;

create or replace function public.es_dono(p_id text, p_token text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.esmerot_contas where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')) $$;

create or replace function public.es_loja() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('aberta', (select aberta from public.esmerot_loja where id = 1), 'itens', (select jsonb_object_agg(item, centavos) from public.esmerot_itens)) $$;

create or replace function public.es_pedido(p_id text, p_token text, p_item text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare l public.esmerot_loja; i public.esmerot_itens; a text; k text;
begin
  if not public.es_dono(p_id, p_token) then return '{"erro":"sessao"}'; end if;
  select * into l from public.esmerot_loja where id = 1;
  if not l.aberta then return '{"erro":"fechada"}'; end if;
  select * into i from public.esmerot_itens where item = p_item;
  if not found then return '{"erro":"dados"}'; end if;
  select nome into a from public.esmerot_contas where id = p_id for update;
  if i.centavos + coalesce((select sum(centavos) from public.esmerot_pedidos where conta = p_id and status in ('pago', 'entregue') and criado > now() - interval '30 days'), 0) > l.limite_centavos then return '{"erro":"limite"}'; end if;
  select id into k from public.esmerot_pedidos where conta = p_id and item = p_item and status = 'aguardando' and centavos = i.centavos order by criado desc limit 1;
  if k is null then
    if (select count(*) from public.esmerot_pedidos where conta = p_id and criado > now() - interval '1 day') >= 8 then return '{"erro":"muitos"}'; end if;
    k := 'ESM' || upper(encode(extensions.gen_random_bytes(5), 'hex'));
    insert into public.esmerot_pedidos(id, jogador, produto, valor, conta, item, centavos) values (k, a, i.nome, i.centavos / 100.0, p_id, p_item, i.centavos);
  end if;
  return jsonb_build_object('pedido', k, 'centavos', i.centavos, 'chave', trim(l.chave_pix), 'nome', trim(l.nome), 'cidade', trim(l.cidade), 'contato', trim(l.contato));
end $$;

create or replace function public.es_entregas(p_id text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_dono(p_id, p_token) then return '{"erro":"sessao"}'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'item', item)) from public.esmerot_pedidos where conta = p_id and status = 'pago'), '[]'::jsonb);
end $$;

create or replace function public.es_recebi(p_id text, p_token text, p_pedido text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_dono(p_id, p_token) then return '{"erro":"sessao"}'; end if;
  update public.esmerot_pedidos set status = 'entregue' where id = p_pedido and conta = p_id and status = 'pago';
  return '{"ok":true}';
end $$;
revoke all on function public.es_dono(text, text), public.es_loja(), public.es_pedido(text, text, text), public.es_entregas(text, text), public.es_recebi(text, text, text) from public, anon, authenticated;
grant execute on function public.es_loja(), public.es_pedido(text, text, text), public.es_entregas(text, text), public.es_recebi(text, text, text) to anon, authenticated;

-- ---------- ranking: só nome, experiência e vitórias
create or replace function public.es_ranking() returns jsonb language sql stable security definer set search_path = '' as $$
  with c as (select nome, case when jsonb_typeof(save->'xp') = 'number' then (save->>'xp')::numeric else 0 end xp,
    case when jsonb_typeof(save#>'{st,kills}') = 'number' then (save#>>'{st,kills}')::numeric else 0 end k,
    case when jsonb_typeof(save#>'{st,pvp}') = 'number' then (save#>>'{st,pvp}')::numeric else 0 end v from public.esmerot_contas)
  select jsonb_build_object('nivel', coalesce((select jsonb_agg(jsonb_build_object('n', nome, 'xp', xp)) from (select nome, xp from c order by xp desc, k desc, nome limit 20) a), '[]'::jsonb),
    'pvp', coalesce((select jsonb_agg(jsonb_build_object('n', nome, 'v', v)) from (select nome, v from c where v > 0 order by v desc, nome limit 10) b), '[]'::jsonb)) $$;
revoke all on function public.es_ranking() from public;
grant execute on function public.es_ranking() to anon, authenticated;

revoke all on function public.es_criar(text, text, text, jsonb, bigint), public.es_entrar(text, text), public.es_salvar(text, text, jsonb, bigint), public.es_senha(text, text, text) from public;
grant execute on function public.es_criar(text, text, text, jsonb, bigint), public.es_entrar(text, text), public.es_salvar(text, text, jsonb, bigint), public.es_senha(text, text, text) to anon, authenticated;

select 'Servidor do Esmerot ligado!' as "PRONTO";
