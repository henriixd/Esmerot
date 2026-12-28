-- Guerra de guildas do Esmerot. Rode depois do código das guildas: cole tudo no SQL Editor do projeto da organização ESMEROT e clique em Run.
-- Só cria coisas novas: não apaga nem muda nenhuma conta ou guilda. Pode rodar mais de uma vez.
create table if not exists public.esmerot_guerra(
  semana date not null, conta text not null references public.esmerot_contas(id) on delete cascade, guilda bigint not null references public.esmerot_guildas(id) on delete cascade,
  pts int not null default 0, visto timestamptz not null default now(), primary key (semana, conta, guilda));
create index if not exists esmerot_guerra_conta on public.esmerot_guerra(conta);
create index if not exists esmerot_guerra_guilda on public.esmerot_guerra(guilda);
-- guilda vazia quer dizer que ninguém fez o mínimo naquela semana
create table if not exists public.esmerot_campeas(semana date primary key, guilda bigint, nome text, brasao int, cor int, pts int);
create table if not exists public.esmerot_premios(
  codigo text primary key, conta text not null references public.esmerot_contas(id) on delete cascade, semana date not null, tipo text not null, sorte int not null, usado timestamptz, unique (conta, semana));
alter table public.esmerot_guerra enable row level security;
alter table public.esmerot_campeas enable row level security;
alter table public.esmerot_premios enable row level security;
revoke all on public.esmerot_guerra, public.esmerot_campeas, public.esmerot_premios from public, anon, authenticated;

-- a semana vai de segunda a domingo, no horário de Brasília
create or replace function public.es_w_semana() returns date language sql stable set search_path = '' as $$
  select date_trunc('week', now() at time zone 'America/Sao_Paulo')::date $$;
-- vale a soma dos 5 melhores de cada guilda, para a guilda pequena também ter chance
create or replace function public.es_w_placar(p_semana date) returns table(guilda bigint, pts bigint) language sql stable set search_path = '' as $$
  select r.guilda, sum(r.pts) from (select g.guilda, g.pts, row_number() over (partition by g.guilda order by g.pts desc, g.conta) n from public.esmerot_guerra g where g.semana = p_semana) r where r.n <= 5 group by r.guilda $$;

-- fecha as semanas que já acabaram: escolhe a campeã e sorteia um código para cada membro que fez 50 pontos ou mais
create or replace function public.es_w_fecha() returns void language plpgsql set search_path = '' as $$
declare w date; g record;
begin
  if not exists (select 1 from public.esmerot_guerra where semana < public.es_w_semana() and semana not in (select semana from public.esmerot_campeas)) then return; end if;
  perform pg_advisory_xact_lock(7312026);
  for w in select distinct semana from public.esmerot_guerra where semana < public.es_w_semana() and semana not in (select semana from public.esmerot_campeas) loop
    select q.id, q.nome, q.brasao, q.cor, p.pts into g from public.es_w_placar(w) p join public.esmerot_guildas q on q.id = p.guilda where p.pts >= 500 order by p.pts desc, q.id limit 1;
    if not found then insert into public.esmerot_campeas(semana) values (w) on conflict do nothing; continue; end if;
    insert into public.esmerot_campeas(semana, guilda, nome, brasao, cor, pts) values (w, g.id, g.nome, g.brasao, g.cor, g.pts) on conflict do nothing;
    insert into public.esmerot_premios(codigo, conta, semana, tipo, sorte)
      select 'GUERRA-' || upper(encode(extensions.gen_random_bytes(5), 'hex')), x.conta, w,
        case when x.s < 0.25 then 'gemas' when x.s < 0.42 then 'arma' when x.s < 0.57 then 'pet' when x.s < 0.70 then 'roupa' when x.s < 0.83 then 'nivel' when x.s < 0.92 then 'ouro' else 'kit' end, floor(random() * 1000)::int
      from (select conta, random() s from public.esmerot_guerra where semana = w and guilda = g.id and pts >= 50) x on conflict do nothing;
  end loop;
end $$;

create or replace function public.es_guerra(p_id text, p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare w date := public.es_w_semana();
begin
  if not exists (select 1 from public.esmerot_contas where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')) then return '{"erro":"sessao"}'; end if;
  perform public.es_w_fecha();
  return jsonb_build_object(
    'falta', floor(extract(epoch from ((w + 7)::timestamp at time zone 'America/Sao_Paulo') - now())),
    'eu', coalesce((select g.pts from public.esmerot_guerra g join public.esmerot_membros m on m.conta = g.conta and m.guilda = g.guilda where g.semana = w and g.conta = p_id), 0),
    'ranking', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'nome', r.nome, 'brasao', r.brasao, 'cor', r.cor, 'pts', r.pts) order by r.pts desc, r.id)
      from (select q.id, q.nome, q.brasao, q.cor, p.pts from public.es_w_placar(w) p join public.esmerot_guildas q on q.id = p.guilda where p.pts > 0 order by p.pts desc, q.id limit 20) r), '[]'::jsonb),
    'campea', (select jsonb_build_object('id', guilda, 'nome', nome, 'brasao', brasao, 'cor', cor, 'pts', pts) from public.esmerot_campeas where semana = w - 7 and guilda is not null),
    'premios', coalesce((select jsonb_agg(jsonb_build_object('codigo', codigo, 'usado', usado is not null) order by semana desc) from (select * from public.esmerot_premios where conta = p_id order by semana desc limit 10) z), '[]'::jsonb));
end $$;

-- o jogo manda os pontos de tempos em tempos. O servidor limita: no máximo 1 ponto por segundo, mais uma folga de 30
create or replace function public.es_guerra_pontos(p_id text, p_token text, p_n int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare w date := public.es_w_semana(); gu bigint; u timestamptz; k int;
begin
  perform 1 from public.esmerot_contas where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') for update;
  if not found then return '{"erro":"sessao"}'; end if;
  if p_n is null or p_n < 1 then return '{"erro":"dados"}'; end if;
  select guilda into gu from public.esmerot_membros where conta = p_id;
  if gu is null then return '{"erro":"semguilda"}'; end if;
  select max(visto) into u from public.esmerot_guerra where conta = p_id;
  k := least(p_n, 600, 30 + coalesce(floor(extract(epoch from now() - u)), 300)::int);
  if k < 1 then return '{"ok":true}'; end if;
  insert into public.esmerot_guerra as e (semana, conta, guilda, pts) values (w, p_id, gu, k)
    on conflict (semana, conta, guilda) do update set pts = least(e.pts + excluded.pts, 1000000), visto = now();
  return '{"ok":true}';
end $$;

-- o código só serve para a conta que ganhou
create or replace function public.es_premio(p_id text, p_token text, p_codigo text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.esmerot_premios;
begin
  if not exists (select 1 from public.esmerot_contas where id = p_id and sessao = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex')) then return '{"erro":"sessao"}'; end if;
  select * into r from public.esmerot_premios where codigo = upper(trim(coalesce(p_codigo, ''))) and conta = p_id for update;
  if not found then return '{"erro":"quem"}'; end if;
  if r.usado is not null then return '{"erro":"usado"}'; end if;
  update public.esmerot_premios set usado = now() where codigo = r.codigo;
  return jsonb_build_object('tipo', r.tipo, 'sorte', r.sorte);
end $$;
revoke all on function public.es_w_semana(), public.es_w_placar(date), public.es_w_fecha(), public.es_guerra(text, text), public.es_guerra_pontos(text, text, int), public.es_premio(text, text, text) from public, anon, authenticated;
grant execute on function public.es_guerra(text, text), public.es_guerra_pontos(text, text, int), public.es_premio(text, text, text) to anon, authenticated;

select 'Guerra de guildas ligada!' as "PRONTO";
