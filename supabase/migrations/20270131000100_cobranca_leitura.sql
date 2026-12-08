-- Cobrança (08/12/2026): a leitura das parcelas abertas, com o crachá do funcionário Cobrança. Só leitura.
-- tools/maquina/cobranca.py chama esta função com a chave publicável + o token; escreve os lembretes por modelo fixo
-- (sem IA) e manda para a fila do OK (registrar-evento, pedido_ok). Nada é cobrado sem o sim do Vitor; nada muda no financeiro.

-- crachá de um funcionário específico (por slug); devolve o id ou null
create function public._token_de(p_token text, p_slug text) returns uuid language sql stable security definer set search_path = '' as $$
  select f.id from public.funcionarios_ia_tokens t join public.funcionarios_ia f on f.id = t.funcionario_id
   where t.hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and t.revogado_em is null
     and f.arquivado_em is null and f.slug = p_slug
$$;
revoke execute on function public._token_de(text, text) from public, anon, authenticated;

-- parcelas não pagas que venceram ou vencem em até 3 dias, com a venda e quem cobra
create function public.cobranca_do_dia(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  if public._token_de(p_token, 'cobranca') is null then
    raise exception 'token inválido ou sem permissão na cobrança' using errcode = 'AX401';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
           'venda_id', v.id, 'cliente', v.cliente, 'responsavel', v.responsavel_cobranca, 'expert', v.expert,
           'parcela_id', p.id, 'numero', p.numero, 'total', p.total_parcelas, 'valor', p.valor,
           'vencimento', p.vencimento, 'status', p.status, 'metodo', p.metodo,
           'dias_atraso', current_date - p.vencimento)
         order by p.vencimento), '[]'::jsonb) into v
    from public.parcelas p join public.vendas v on v.id = p.venda_id
   where p.status <> 'pago' and p.vencimento <= current_date + 3;
  return v;
end $$;
revoke execute on function public.cobranca_do_dia(text) from public, anon, authenticated;
grant execute on function public.cobranca_do_dia(text) to anon, authenticated, service_role;   -- o crachá é a permissão