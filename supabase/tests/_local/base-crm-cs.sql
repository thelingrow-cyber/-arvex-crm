-- CS do CRM antigo (docs/crm/setup-cs*.sql), só o que as migrations usam.
create table if not exists public.clientes_cs (
  id uuid primary key default gen_random_uuid(), lead_id uuid references public.leads(id) on delete set null, nome text not null, tel text,
  expert text default 'cindy', resp_cs text, cs_stage text default 'onboarding', data_fechamento date, ultimo_contato date,
  churn_flag text default 'ok', churn_dias_sem_resp int default 0, activities jsonb default '[]'::jsonb, obs text, produto text,
  created_at timestamptz default now(), updated_at timestamptz default now(), posicao double precision
);
alter table public.clientes_cs enable row level security;
create or replace function public.mover_lead_para_cs(p_lead_id uuid) returns uuid language plpgsql security definer set search_path to 'public' as $$
declare v leads%rowtype; v_id uuid;
begin
  select * into v from leads where id = p_lead_id; if not found then raise exception 'Lead não encontrado: %', p_lead_id; end if;
  select id into v_id from clientes_cs where lead_id = p_lead_id limit 1; if v_id is not null then return v_id; end if;
  insert into clientes_cs (lead_id, nome, tel, expert, data_fechamento, cs_stage, ultimo_contato) values (v.id, v.nome, v.tel, v.expert, current_date, 'onboarding', current_date) returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.mover_lead_para_cs(uuid) from public, anon;
