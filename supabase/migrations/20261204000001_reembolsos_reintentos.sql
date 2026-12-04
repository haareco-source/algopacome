-- Reembolsos: si el vendedor no tiene saldo disponible en Mercado Pago
-- ("Collector hasn't enough available money"), se sigue reintentando.
-- Primera hora: cada 5 minutos (12 intentos). Después: una vez por hora,
-- hasta 30 días desde que se pidió la devolución.
create or replace function public.mp_refunds_due()
returns table (payment_id uuid, mp_payment_id text, access_token text)
language sql stable security definer set search_path = public
as $$
  select p.id, p.mp_payment_id, s.access_token_encrypted
  from public.payments p
  join public.orders o on o.id = p.order_id
  join public.seller_accounts s on s.business_id = o.business_id
  where p.status = 'approved' and p.refund_requested_at is not null and p.refunded_at is null
    and p.mp_payment_id is not null
    and p.refund_requested_at > now() - interval '30 days'
    and (p.refund_attempts < 12 or p.updated_at < now() - interval '1 hour')
  order by p.refund_requested_at
  limit 20
$$;

revoke execute on function public.mp_refunds_due() from public, anon, authenticated;
grant execute on function public.mp_refunds_due() to service_role;
