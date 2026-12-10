-- Viziom: a sala "Suporte" passa a se chamar "CS" (pedido do Vitor, 10/12/2026).
-- Ela reúne o CS inteiro: Suporte das óticas (responde quem escreve), Sucesso das óticas (vai atrás de quem não escreve),
-- Ajustes da Vizi (mão técnica) e Monitor de conexões (alarme). Só muda o nome e a frase do humano; a chave 'suporte' fica.
do $$ begin
  if not exists (select 1 from public.salas s join public.contas c on c.id = s.conta_id where c.slug = 'viziom' and s.slug = 'suporte') then
    raise exception 'sala suporte da viziom não existe';
  end if;
end $$;

update public.salas s set nome = 'CS', humano = 'Atender e cuidar das óticas clientes; resolver o que a ótica não resolve sozinha.'
from public.contas c where c.id = s.conta_id and c.slug = 'viziom' and s.slug = 'suporte';
