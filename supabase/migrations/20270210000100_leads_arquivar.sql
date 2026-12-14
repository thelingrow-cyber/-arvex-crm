-- Arquivar lead na Sede: o card sai do quadro, nada é apagado. A Sede trata como ativo de novo quem trocou mensagem depois do arquivamento.
alter table public.leads add column if not exists arquivado_em timestamptz;
alter table public.leads add column if not exists arquivado_por text;
