-- Seguridad (semana 6): lo que requiere haber ingresado deja de estar abierto
-- a usuarios anónimos. La app entera pide ingreso, así que no cambia nada visible.

-- Nombres de usuarios: solo para quien ingresó (evita listar a todos los usuarios).
revoke select on public.public_profiles from anon;

-- Funciones que solo tienen sentido con sesión.
revoke execute on function public.get_my_billing() from anon, public;
revoke execute on function public.set_order_status(uuid, public.order_status, text) from anon, public;
revoke execute on function public.set_business_tax_id(uuid, text) from anon, public;
revoke execute on function public.start_mp_link() from anon, public;
revoke execute on function public.register_push_token(text, text) from anon, public;
revoke execute on function public.unregister_push_token(text) from anon, public;

grant execute on function public.get_my_billing() to authenticated;
grant execute on function public.set_order_status(uuid, public.order_status, text) to authenticated;
grant execute on function public.set_business_tax_id(uuid, text) to authenticated;
grant execute on function public.start_mp_link() to authenticated;
grant execute on function public.register_push_token(text, text) to authenticated;
grant execute on function public.unregister_push_token(text) to authenticated;
