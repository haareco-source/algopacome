-- Nombre que muestra Mercado Pago al pagar (titular o nombre del negocio en MP),
-- para avisarle al cliente antes de salir de la app qué nombre va a ver.
alter table public.seller_accounts add column if not exists mp_display_name text;

create or replace function public.get_payment_options(p_business_id uuid)
returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'simulated', (public.get_config('payments_test_mode') #>> '{}')::boolean,
    'mercadopago', b.accepts_mercadopago or (public.get_config('payments_test_mode') #>> '{}')::boolean,
    'cash', b.accepts_cash and b.cash_commission_debt < (public.get_config('cash_debt_limit_ars') #>> '{}')::numeric,
    'holder', case when auth.uid() is not null then
      (select s.mp_display_name from public.seller_accounts s where s.business_id = b.id) end
  )
  from public.businesses b
  where b.id = p_business_id
$$;

-- El vendedor ve con qué nombre lo muestra Mercado Pago.
create or replace function public.get_my_mp_name()
returns text
language sql stable security definer set search_path = public
as $$
  select s.mp_display_name from public.seller_accounts s
  join public.businesses b on b.id = s.business_id
  where b.owner_id = auth.uid()
$$;

revoke execute on function public.get_my_mp_name() from public, anon;
grant execute on function public.get_my_mp_name() to authenticated;
