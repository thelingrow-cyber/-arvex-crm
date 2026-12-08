-- Volta do fechamento do cadastro: tira os funcionários novos (rotinas e ligações vão junto) e devolve o status "desenho".
delete from public.funcionarios_ia where slug in ('clone-grupos', 'agente-sdr', 'karen', 'social-media', 'clipador', 'auditor-promessas', 'imagem', 'oraculo', 'mestre-skills');
update public.funcionarios_ia set status = 'desenho', status_nota = null where slug = 'disparo' and conta_id = (select id from public.contas where slug = 'arvex');
update public.funcionarios_ia set status = 'desenho', status_nota = null where slug = 'ester' and conta_id = (select id from public.contas where slug = 'arvex');
update public.funcionarios_ia set status = 'desenho', status_nota = null where slug = 'follow-up' and conta_id = (select id from public.contas where slug = 'arvex');
