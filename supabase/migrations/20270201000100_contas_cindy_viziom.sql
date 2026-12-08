-- Cada empresa com a sua sede (08/12/2026, pedido do Vitor): "mudo lá em cima para Cindy e vejo tudo da Cindy; mudo para
-- Viziom e vejo toda a operação da Viziom, como na ARVEX".
--   • Viziom vira conta própria (tipo novo 'produto'): a frente VZ sai de "outros projetos" (que fica com Lingrow e Pessoal).
--   • Cindy e Viziom ganham salas (cadastro, como a ARVEX), com o mapa trilha → sala das tarefas que já existem.
--   • Os diretores da ARVEX (Vitor e os logins do Gabriel) viram diretores da Cindy e da Viziom, para enxergar essas sedes.
--   • O Agente SDR (instalado na Cindy) ganha a sala Comercial dela.
-- Nada de tarefa é apagado: só muda a conta da frente VZ e a sala de cada tarefa (pelos gatilhos da fatia 0).

-- tipo 'produto' (empresa/produto próprio, como a Viziom)
do $$ declare c text; begin
  select conname into c from pg_constraint where conrelid = 'public.contas'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%tipo%';
  if c is not null then execute format('alter table public.contas drop constraint %I', c); end if;
end $$;
alter table public.contas add constraint contas_tipo_check check (tipo in ('arvex', 'cliente', 'pessoal', 'produto'));

insert into public.contas (slug, nome, tipo) values ('viziom', 'Viziom', 'produto') on conflict (slug) do nothing;

-- diretores da ARVEX também dirigem Cindy e Viziom
insert into public.membros (conta_id, user_id, papel)
select alvo.id, m.user_id, 'diretor'
  from public.membros m join public.contas a on a.id = m.conta_id and a.slug = 'arvex'
  cross join public.contas alvo
 where alvo.slug in ('cindy', 'viziom') and m.papel = 'diretor' and m.arquivado_em is null
on conflict (conta_id, user_id) do nothing;

-- salas da Cindy e da Viziom (cores da mesma paleta da ARVEX)
insert into public.salas (conta_id, slug, nome, cor, ordem, humano)
select c.id, v.slug, v.nome, v.cor, v.ordem, v.humano
from public.contas c join (values
  ('cindy', 'comercial',  'Comercial',                '#79A8E0', 1, 'Conduzir a call e fechar; negociar fora da faixa.'),
  ('cindy', 'marketing',  'Marketing e lançamentos',  '#D9A3C4', 2, 'Gravar; aprovar campanha, criativo e disparo.'),
  ('cindy', 'mentoria',   'Mentoria',                 '#9CC97F', 3, 'Dar a aula e o encontro ao vivo com as alunas.'),
  ('cindy', 'financeiro', 'Financeiro',               '#C9C27F', 4, 'Cobrar e dar baixa.'),
  ('viziom', 'produto',    'Produto',    '#A99BE0', 1, 'Decidir o que entra no produto e o preço.'),
  ('viziom', 'comercial',  'Comercial',  '#79A8E0', 2, 'Fechar com a ótica.'),
  ('viziom', 'marketing',  'Marketing',  '#D9A3C4', 3, 'Aprovar marca, campanha e post.'),
  ('viziom', 'suporte',    'Suporte',    '#8FB5B5', 4, 'Resolver o que a ótica não resolve sozinha.'),
  ('viziom', 'financeiro', 'Financeiro', '#C9C27F', 5, 'Cobrar e pagar.')
) as v (conta, slug, nome, cor, ordem, humano) on v.conta = c.slug
on conflict (conta_id, slug) do nothing;

-- mudar conta e sala NÃO conta como "mexer na tarefa": atualizado_em fica intacto (é dele que sai a sala que esfria)
alter table public.projetos_tarefas disable trigger trg_projetos_touch;

-- a frente VZ passa para a conta Viziom (o gatilho frente_mudou_de_conta leva as tarefas junto)
update public.projetos_frentes set conta_id = (select id from public.contas where slug = 'viziom') where key = 'VZ';

-- mapa trilha → sala (trilha nula = a frente inteira, quando nenhuma trilha bate)
insert into public.salas_trilhas (frente, trilha, sala_id)
select v.frente, v.trilha, s.id
from (values
  ('CD', 'CRM', 'cindy', 'comercial'), ('CD', 'Lançamento', 'cindy', 'marketing'), ('CD', 'Caixa', 'cindy', 'financeiro'),
  ('CD', null, 'cindy', 'comercial'),
  ('VZ', 'Produto', 'viziom', 'produto'), ('VZ', 'Agente de IA', 'viziom', 'produto'), ('VZ', 'Comercial', 'viziom', 'comercial'),
  ('VZ', 'Marca', 'viziom', 'marketing'), ('VZ', null, 'viziom', 'produto')
) as v (frente, trilha, conta, sala)
join public.contas c on c.slug = v.conta
join public.salas s on s.conta_id = c.id and s.slug = v.sala
where not exists (select 1 from public.salas_trilhas x where x.frente = v.frente and coalesce(x.trilha, '') = coalesce(v.trilha, ''));

alter table public.projetos_tarefas enable trigger trg_projetos_touch;

-- o Agente SDR (instalado na Cindy) ganha a sala Comercial dela
update public.funcionarios_ia f set sala_id = s.id
  from public.salas s join public.contas c on c.id = s.conta_id and c.slug = 'cindy'
 where f.slug = 'agente-sdr' and f.conta_id = c.id and s.slug = 'comercial';
