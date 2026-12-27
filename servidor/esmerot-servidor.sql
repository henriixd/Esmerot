-- Servidor do Esmerot. Cole tudo no SQL Editor do projeto da organização ESMEROT e clique em Run.
-- Pode rodar mais de uma vez: não apaga contas nem troca o código de convite.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.esmerot_config(id int primary key default 1 check (id = 1), convite text not null, canal text not null);
create table if not exists public.esmerot_contas(
  id text primary key, nome text not null, chave text not null, sessao text, save jsonb not null, t bigint not null,
  falhas int not null default 0, trava timestamptz, criado timestamptz not null default now());

-- ninguém lê nem escreve nas tabelas direto: só pelas funções abaixo
alter table public.esmerot_config enable row level security;
alter table public.esmerot_contas enable row level security;
revoke all on public.esmerot_config, public.esmerot_contas from public, anon, authenticated;

insert into public.esmerot_config(id, convite, canal)
values (1, upper(encode(extensions.gen_random_bytes(5), 'hex')), 'mundo-' || encode(extensions.gen_random_bytes(20), 'hex'))
on conflict (id) do nothing;

create or replace function public.es_criar(p_id text, p_nome text, p_chave text, p_convite text, p_save jsonb, p_t bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare c public.esmerot_config; tk text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  select * into c from public.esmerot_config where id = 1;
  if upper(regexp_replace(coalesce(p_convite, ''), '\s', '', 'g')) <> c.convite then perform pg_catalog.pg_sleep(0.5); return '{"erro":"convite"}'; end if;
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

revoke all on function public.es_criar(text, text, text, text, jsonb, bigint), public.es_entrar(text, text), public.es_salvar(text, text, jsonb, bigint), public.es_senha(text, text, text) from public;
grant execute on function public.es_criar(text, text, text, text, jsonb, bigint), public.es_entrar(text, text), public.es_salvar(text, text, jsonb, bigint), public.es_senha(text, text, text) to anon, authenticated;

-- Este é o código de convite para dar aos amigos:
select convite as "CODIGO DE CONVITE" from public.esmerot_config;
