-- Fila do OK que se limpa sozinha (22/12/2026, pedido do Vitor: "arrume a comunicação" dos funcionários da Viziom).
-- O funcionário que pôs um item na fila tira o item quando o problema se resolveu sem ninguém (ex.: o Monitor viu a conexão
-- voltar). Antes o item ficava esperando o Vitor decidir algo que já não existia: em 22/12 a fila da Viziom tinha 18 itens,
-- metade velhos. Só mexe em item do PRÓPRIO funcionário do token, ainda esperando ou adiado; some da Sede pelo excluido_em
-- (a policy fila_ok_sem_excluidos já esconde) e guarda o porquê na nota. Devolve quantos saíram.
create or replace function public.resolver_item_ok(p_token text, p_titulo text, p_nota text default null) returns integer
language plpgsql security definer set search_path = '' as $$
declare v public.funcionarios_ia_tokens%rowtype; n integer;
begin
  select t.* into v from public.funcionarios_ia_tokens t
    join public.funcionarios_ia f on f.id = t.funcionario_id and f.arquivado_em is null
   where t.hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and t.revogado_em is null;
  if v.id is null then raise exception 'token inválido ou revogado' using errcode = 'AX401'; end if;
  update public.fila_ok q
     set excluido_em = now(), decidido_em = now(),
         nota = left('resolveu sozinho' || coalesce(': ' || nullif(trim(p_nota), ''), ''), 500)
   where q.funcionario_id = v.funcionario_id and q.conta_id = v.conta_id
     and q.titulo = left(p_titulo, 200) and q.status in ('esperando', 'adiado') and q.excluido_em is null;
  get diagnostics n = row_count;
  update public.funcionarios_ia_tokens set ultimo_uso_em = now() where id = v.id;
  return n;
end $$;
revoke all on function public.resolver_item_ok(text, text, text) from public, anon, authenticated;
grant execute on function public.resolver_item_ok(text, text, text) to service_role;
