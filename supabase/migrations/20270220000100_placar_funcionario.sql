-- Placar do funcionário (22/12/2026, pedido do Vitor: "cada funcionário mostra o resultado e o gasto").
-- Cada funcionário de IA grava, uma vez por dia, o placar dos últimos 7 dias (o que fez, quanto saiu sem o Vitor, quanto gastou).
-- A Sede mostra na ficha. Mesmo token dos eventos: o funcionário só escreve o PRÓPRIO placar. Texto curto, sem dado de cliente.
alter table public.funcionarios_ia add column if not exists placar text, add column if not exists placar_em timestamptz;
alter table public.funcionarios_ia drop constraint if exists funcionarios_ia_placar_curto;
alter table public.funcionarios_ia add constraint funcionarios_ia_placar_curto check (placar is null or length(placar) <= 600);

create or replace function public.registrar_placar(p_token text, p_placar text) returns integer
language plpgsql security definer set search_path = '' as $$
declare v public.funcionarios_ia_tokens%rowtype; n integer;
begin
  select t.* into v from public.funcionarios_ia_tokens t
    join public.funcionarios_ia f on f.id = t.funcionario_id and f.arquivado_em is null
   where t.hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex') and t.revogado_em is null;
  if v.id is null then raise exception 'token inválido ou revogado' using errcode = 'AX401'; end if;
  update public.funcionarios_ia set placar = left(nullif(trim(p_placar), ''), 600), placar_em = now()
   where id = v.funcionario_id;
  get diagnostics n = row_count;
  update public.funcionarios_ia_tokens set ultimo_uso_em = now() where id = v.id;
  return n;
end $$;
revoke all on function public.registrar_placar(text, text) from public, anon, authenticated;
grant execute on function public.registrar_placar(text, text) to service_role;
