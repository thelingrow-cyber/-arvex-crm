-- volta o nome da sala da Viziom para "Suporte"
update public.salas s set nome = 'Suporte', humano = 'Resolver o que a ótica não resolve sozinha.'
from public.contas c where c.id = s.conta_id and c.slug = 'viziom' and s.slug = 'suporte';
