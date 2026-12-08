-- SA-1 · 2.2 — as 3 contas da fatia 0 (DEC-4, DEC-8, DEC-9, DEC-3)
-- Os membros (Vitor e Gabriel, diretores) NÃO entram aqui: o repositório é público.
-- A SA-2 insere os dois com um script local que lê os e-mails de variável de ambiente.
-- A equipe da Cindy só entra na fatia 2 (DEC-9, OQ-6/7).
insert into public.contas (slug, nome, tipo) values
  ('arvex',           'Sede ARVEX',              'arvex'),
  ('cindy',           'Cindy',                   'cliente'),
  ('outros-projetos', 'Vitor · outros projetos', 'pessoal')
on conflict (slug) do nothing;
