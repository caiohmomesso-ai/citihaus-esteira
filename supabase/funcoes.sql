-- Citihaus · funções do sistema: liga e desliga áreas sem apagar nada
create table if not exists public.funcoes (
  chave text primary key,
  ligada boolean not null default true,
  updated_at timestamptz not null default now(),
  por text);
alter table public.funcoes enable row level security;
drop policy if exists equipe_le on public.funcoes;
create policy equipe_le on public.funcoes for select to authenticated using (public.is_equipe());
drop policy if exists admin_muda on public.funcoes;
create policy admin_muda on public.funcoes for all to authenticated using (public._is_admin()) with check (public._is_admin());

-- estado inicial: só chamados e contratos novos (o resto continua guardado, é só ligar de volta)
insert into public.funcoes (chave, ligada, por) values
  ('agenda', true, 'Citihaus'), ('contratos', true, 'Citihaus'), ('chamados', true, 'Citihaus'), ('pessoas', true, 'Citihaus'),
  ('dashboard', false, 'Citihaus'), ('captacoes', false, 'Citihaus'), ('negocios', false, 'Citihaus'),
  ('imoveis', false, 'Citihaus'), ('lancamentos', false, 'Citihaus'), ('ativos', false, 'Citihaus'),
  ('desoc', false, 'Citihaus'), ('docs', false, 'Citihaus'), ('mensagens', false, 'Citihaus'), ('whatsapp', false, 'Citihaus')
on conflict (chave) do nothing;
select chave, ligada from public.funcoes order by ligada desc, chave;
