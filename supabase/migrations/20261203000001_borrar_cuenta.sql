-- Borrar mi cuenta (exigido por Google Play).
-- No se borra la fila de auth.users ni de profiles porque los pedidos y las
-- reseñas las referencian (y la facturación debe conservarse). En su lugar se
-- anonimizan los datos personales, se cierra el acceso y se oculta el negocio.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Tenés que haber ingresado para borrar tu cuenta';
  end if;

  if exists (
    select 1 from orders o
    where (o.customer_id = v_uid
           or o.business_id in (select id from businesses where owner_id = v_uid))
      and o.status in ('awaiting_payment', 'new', 'accepted', 'preparing', 'ready', 'on_the_way')
  ) then
    raise exception 'Tenés pedidos en curso. Terminalos o cancelalos antes de borrar tu cuenta.';
  end if;

  -- Negocio: queda oculto, sin datos de contacto ni cuenta de Mercado Pago.
  update businesses
     set status = 'hidden', is_open_now = false, phone = null, whatsapp = null,
         video_path = null, accepts_mercadopago = false
   where owner_id = v_uid;
  delete from seller_accounts
   where business_id in (select id from businesses where owner_id = v_uid);

  -- Pedidos como cliente: se borran los datos de entrega.
  update orders
     set delivery_address = null, delivery_lat = null, delivery_lng = null,
         contact_phone = null, notes = null
   where customer_id = v_uid;

  delete from addresses where profile_id = v_uid;
  delete from product_reactions where customer_id = v_uid;
  delete from push_tokens where profile_id = v_uid;

  update profiles
     set display_name = 'Cuenta borrada', phone = null, avatar_url = null,
         device_fingerprint = null, status = 'banned'
   where id = v_uid;

  -- Acceso: sin email real, sin Google vinculado, sin sesiones y bloqueado.
  delete from auth.identities where user_id = v_uid;
  delete from auth.sessions where user_id = v_uid;
  update auth.users
     set email = v_uid::text || '@borrado.invalid',
         phone = null,
         raw_user_meta_data = '{}'::jsonb,
         banned_until = 'infinity',
         deleted_at = now()
   where id = v_uid;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
