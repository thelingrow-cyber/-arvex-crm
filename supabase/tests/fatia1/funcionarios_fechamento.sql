-- Fechamento do cadastro (08/12): status honesto, o que já roda fora da sede e o que falta (Alan + agencymachine)
begin;
select plan(10);
select is((select string_agg(slug, ',' order by slug) from public.funcionarios_ia where slug in ('disparo', 'ester', 'follow-up') and status = 'existente'), 'disparo,ester,follow-up', 'Disparo, Ester e Follow-up passam a "existe" (já rodam)');
select is((select string_agg(f.slug || '@' || c.slug, ',' order by f.slug) from public.funcionarios_ia f join public.contas c on c.id = f.conta_id where f.tipo = 'instalado' and f.slug in ('cindy-de-bolso', 'agente-sdr')), 'agente-sdr@cindy', 'Agente SDR instalado na Cindy; a Cindy de Bolso fica fora (sistema das alunas, não é nosso)');
select is((select c.slug from public.funcionarios_ia f join public.contas c on c.id = f.conta_id where f.slug = 'karen'), 'outros-projetos', 'Karen fica na conta pessoal, fora da ARVEX');
select is((select string_agg(f.slug || ':' || r.ligada, ',' order by f.slug) from public.rotinas r join public.funcionarios_ia f on f.id = r.funcionario_id
           where f.slug in ('clone-grupos', 'karen', 'agente-sdr', 'social-media', 'clipador', 'auditor-promessas', 'oraculo')),
          'agente-sdr:false,auditor-promessas:false,clipador:false,clone-grupos:true,karen:true,oraculo:false,social-media:false', 'ligada só o que roda hoje; os novos nascem desligados');
select is((select string_agg(slug || '@' || tipo, ',' order by slug) from public.funcionarios_ia where slug in ('social-media', 'clipador', 'auditor-promessas', 'imagem', 'oraculo', 'mestre-skills')),
          'auditor-promessas@bot,clipador@bot,imagem@especialista,mestre-skills@especialista,oraculo@bot,social-media@bot', 'o que faltava (agencymachine e Alan): 4 bots e 2 especialistas');
select ok((select modelo not like 'Claude%' from public.funcionarios_ia where slug = 'auditor-promessas'), 'Auditor de promessas marcado para outro fornecedor (revisão cruzada)');
select is((select count(*)::int from public.ligacoes l join public.funcionarios_ia a on a.id = l.de_id where a.slug = 'auditor-promessas' and l.tipo = 'parecer'), 2, 'Auditor dá parecer sobre Gestor de tráfego e Disparo');
select is((select count(*)::int from public.ligacoes l join public.funcionarios_ia a on a.id = l.de_id join public.funcionarios_ia b on b.id = l.para_id where a.slug = 'clipador' and b.slug = 'rui'), 1, 'Clipador passa os cortes para o Rui');
select is((select s.slug || '/' || f.modelo from public.funcionarios_ia f join public.salas s on s.id = f.sala_id where f.slug = 'oraculo'), 'oferta/Claude pelo plano do Vitor (claude -p, Sonnet)', 'Oráculo é espionagem e mora na sala Oferta (que não tinha funcionário)');
select ok((select modelo like 'Codex%' from public.funcionarios_ia where slug = 'imagem'), 'Imagem roda com Codex (decisão do Vitor)');
select * from finish();
rollback;