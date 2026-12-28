-- Guildas do Esmerot. Cole tudo no SQL Editor do projeto da organização ESMEROT e clique em Run.
-- Só cria coisas novas: não apaga nem muda nenhuma conta. Pode rodar mais de uma vez.
create table if not exists public.esmerot_guildas(
  id bigint generated always as identity primary key, nome text not null, brasao int not null check (brasao between 0 and 15), cor int not null check (cor between 0 and 7),
  lider text not null references public.esmerot_contas(id) on delete cascade, aberta boolean not null default true, criado timestamptz not null default now());
create unique index if not exists esmerot_guildas_nome on public.esmerot_guildas(lower(nome));
create index if not exists esmerot_guildas_lider on public.esmerot_guildas(lider);
create table if not exists public.esmerot_membros(
  conta text primary key references public.esmerot_contas(id) on delete cascade, guilda bigint not null references public.esmerot_guildas(id) on delete cascade, desde timestamptz not null default now());
create index if not exists esmerot_membros_guilda on public.esmerot_membros(guilda);
create table if not exists public.esmerot_convites(
  conta text not null references public.esmerot_contas(id) on delete cascade, guilda bigint not null references public.esmerot_guildas(id) on delete cascade, criado timestamptz not null default now(), primary key (conta, guilda));
create index if not exists esmerot_convites_guilda on public.esmerot_convites(guilda);
alter table public.esmerot_guildas enable row level security;
alter table public.esmerot_membros enable row level security;
alter table public.esmerot_convites enable row level security;
revoke all on public.esmerot_guildas, public.esmerot_membros, public.esmerot_convites from public, anon, authenticated;

create or replace function public.es_g_xp(p_save jsonb) returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p_save->'xp') = 'number' then (p_save->>'xp')::numeric else 0 end $$;

-- tudo que a janela mostra: a minha guilda, os convites para mim e o ranking
create or replace function public.es_guilda(p_id text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare g public.esmerot_guildas; minha jsonb;
begin
  if not exists (select 1 from public.esmerot_contas where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')) then return '{"erro":"sessao"}'; end if;
  select q.* into g from public.esmerot_guildas q join public.esmerot_membros m on m.guilda = q.id where m.conta = p_id;
  if found then
    minha := jsonb_build_object('id', g.id, 'nome', g.nome, 'brasao', g.brasao, 'cor', g.cor, 'aberta', g.aberta, 'lider', g.lider = p_id,
      'membros', (select jsonb_agg(jsonb_build_object('n', c.nome, 'xp', public.es_g_xp(c.save), 'l', c.id = g.lider) order by (c.id = g.lider) desc, public.es_g_xp(c.save) desc)
        from public.esmerot_membros m join public.esmerot_contas c on c.id = m.conta where m.guilda = g.id));
  end if;
  return jsonb_build_object('minha', minha,
    'convites', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'nome', q.nome, 'brasao', q.brasao, 'cor', q.cor)) from public.esmerot_convites v join public.esmerot_guildas q on q.id = v.guilda where v.conta = p_id), '[]'::jsonb),
    'ranking', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'nome', r.nome, 'brasao', r.brasao, 'cor', r.cor, 'aberta', r.aberta, 'm', r.m, 'xp', r.xp) order by r.xp desc, r.id)
      from (select q.id, q.nome, q.brasao, q.cor, q.aberta, count(*) m, sum(public.es_g_xp(c.save)) xp from public.esmerot_guildas q
        join public.esmerot_membros m on m.guilda = q.id join public.esmerot_contas c on c.id = m.conta group by q.id order by xp desc, q.id limit 30) r), '[]'::jsonb));
end $$;

create or replace function public.es_guilda_acao(p_id text, p_token text, p_acao text, p_a jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g public.esmerot_guildas; alvo text; k bigint; nm text; tem boolean;
begin
  perform 1 from public.esmerot_contas where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') for update;
  if not found then return '{"erro":"sessao"}'; end if;
  select q.* into g from public.esmerot_guildas q join public.esmerot_membros m on m.guilda = q.id where m.conta = p_id for update of q;
  tem := found;
  if p_acao = 'criar' then
    if tem then return '{"erro":"jatem"}'; end if;
    nm := regexp_replace(trim(coalesce(p_a->>'nome', '')), '\s+', ' ', 'g');
    if nm !~ '^[A-Za-zÀ-ÖØ-öø-ÿ0-9 ]{3,16}$' or coalesce(p_a->>'brasao', '') !~ '^([0-9]|1[0-5])$' or coalesce(p_a->>'cor', '') !~ '^[0-7]$' then return '{"erro":"nome"}'; end if;
    if (select count(*) from public.esmerot_guildas) >= 100 then return '{"erro":"muitas"}'; end if;
    insert into public.esmerot_guildas(nome, brasao, cor, lider) values (nm, (p_a->>'brasao')::int, (p_a->>'cor')::int, p_id) on conflict do nothing returning id into k;
    if k is null then return '{"erro":"existe"}'; end if;
    insert into public.esmerot_membros(conta, guilda) values (p_id, k);
    delete from public.esmerot_convites where conta = p_id;
    return '{"ok":true}';
  elsif p_acao = 'entrar' then
    if tem then return '{"erro":"jatem"}'; end if;
    if coalesce(p_a->>'id', '') !~ '^[0-9]{1,15}$' then return '{"erro":"dados"}'; end if;
    select * into g from public.esmerot_guildas where id = (p_a->>'id')::bigint for update;
    if not found then return '{"erro":"sumiu"}'; end if;
    if not g.aberta and not exists (select 1 from public.esmerot_convites where conta = p_id and guilda = g.id) then return '{"erro":"fechada"}'; end if;
    if (select count(*) from public.esmerot_membros where guilda = g.id) >= 20 then return '{"erro":"cheia"}'; end if;
    insert into public.esmerot_membros(conta, guilda) values (p_id, g.id);
    delete from public.esmerot_convites where conta = p_id;
    return '{"ok":true}';
  elsif p_acao = 'recusar' then
    if coalesce(p_a->>'id', '') !~ '^[0-9]{1,15}$' then return '{"erro":"dados"}'; end if;
    delete from public.esmerot_convites where conta = p_id and guilda = (p_a->>'id')::bigint;
    return '{"ok":true}';
  end if;
  if not tem then return '{"erro":"semguilda"}'; end if;
  if p_acao = 'sair' then
    delete from public.esmerot_membros where conta = p_id;
    if g.lider = p_id then
      select conta into alvo from public.esmerot_membros where guilda = g.id order by desde, conta limit 1;
      if alvo is null then delete from public.esmerot_guildas where id = g.id; else update public.esmerot_guildas set lider = alvo where id = g.id; end if;
    end if;
    return '{"ok":true}';
  end if;
  -- daqui para baixo, só o líder
  if g.lider <> p_id then return '{"erro":"lider"}'; end if;
  if p_acao = 'aberta' then
    update public.esmerot_guildas set aberta = coalesce(p_a->>'v', '') = '1' where id = g.id;
    return '{"ok":true}';
  end if;
  select id into alvo from public.esmerot_contas where lower(nome) = lower(trim(coalesce(p_a->>'n', ''))) order by criado limit 1;
  if alvo is null or alvo = p_id then return '{"erro":"quem"}'; end if;
  if p_acao = 'convidar' then
    if exists (select 1 from public.esmerot_membros where conta = alvo) then return '{"erro":"outra"}'; end if;
    if (select count(*) from public.esmerot_convites where guilda = g.id and criado > now() - interval '1 day') >= 30 then return '{"erro":"muitas"}'; end if;
    insert into public.esmerot_convites(conta, guilda) values (alvo, g.id) on conflict do nothing;
    return '{"ok":true}';
  end if;
  if not exists (select 1 from public.esmerot_membros where conta = alvo and guilda = g.id) then return '{"erro":"quem"}'; end if;
  if p_acao = 'tirar' then delete from public.esmerot_membros where conta = alvo; return '{"ok":true}';
  elsif p_acao = 'lider' then update public.esmerot_guildas set lider = alvo where id = g.id; return '{"ok":true}'; end if;
  return '{"erro":"dados"}';
end $$;
revoke all on function public.es_g_xp(jsonb), public.es_guilda(text, text), public.es_guilda_acao(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.es_guilda(text, text), public.es_guilda_acao(text, text, text, jsonb) to anon, authenticated;

select 'Guildas do Esmerot ligadas!' as "PRONTO";
