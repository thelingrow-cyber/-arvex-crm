-- Volta dos funcionários da Viziom: rotinas e ligações vão junto (on delete cascade).
delete from public.funcionarios_ia where conta_id = (select id from public.contas where slug = 'viziom') and slug in ('visao', 'cs-oticas', 'monitor-conexoes', 'scout', 'sdr-viziom', 'social-viziom', 'produto-viziom', 'codex');
