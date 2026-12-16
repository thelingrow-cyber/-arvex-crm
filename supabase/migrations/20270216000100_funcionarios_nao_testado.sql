-- Ficha no jeito do Alan (equipe.lendario.ai, relido em 16/12/2026): cada funcionário mostra "O que ainda não foi testado".
-- Só acrescenta uma coluna opcional; nada existente muda. Volta: supabase/rollback/20270216000100_funcionarios_nao_testado.sql
alter table public.funcionarios_ia add column if not exists nao_testado text[];
comment on column public.funcionarios_ia.nao_testado is 'O que ainda não foi testado (lista curta e honesta, como na ficha do Alan).';
