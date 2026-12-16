-- Restaurant Studio · endurecer funciones (avisos del asesor de seguridad de Supabase).
-- search_path fijo y sin EXECUTE público: los contadores y handle_new_user solo los usan
-- el servidor (service_role) y el disparador; is_workspace_member lo necesita RLS para usuarios con sesión.
alter function public.update_updated_at() set search_path = '';
alter function public.is_workspace_member(uuid) set search_path = public;
alter function public.increment_unread(uuid, text) set search_path = public;
alter function public.increment_broadcast_sent(uuid) set search_path = public;
alter function public.increment_broadcast_failed(uuid) set search_path = public;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.increment_unread(uuid, text) from public, anon, authenticated;
revoke execute on function public.increment_broadcast_sent(uuid) from public, anon, authenticated;
revoke execute on function public.increment_broadcast_failed(uuid) from public, anon, authenticated;
revoke execute on function public.is_workspace_member(uuid) from public, anon;
grant execute on function public.is_workspace_member(uuid) to authenticated, service_role;
grant execute on function public.increment_unread(uuid, text), public.increment_broadcast_sent(uuid), public.increment_broadcast_failed(uuid) to service_role;
