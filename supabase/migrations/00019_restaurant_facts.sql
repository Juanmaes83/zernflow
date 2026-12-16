-- Restaurant Studio · Atención 24/7 (fase 2): cada espacio = un restaurante de la web.
-- restaurant_id: id del restaurante en Restaurant Studio; restaurant_web_url: dirección pública de la web
-- (de ella se leen los «datos reales» publicados: POST {web}/api/quotes {restaurantId, action:'facts'}).
-- Con restaurant_id puesto, el nodo de IA solo responde con esos datos; si no puede leerlos, no responde.
alter table public.workspaces
  add column if not exists restaurant_id uuid,
  add column if not exists restaurant_web_url text
    check (restaurant_web_url is null or restaurant_web_url ~ '^https://[a-z0-9.-]+(:[0-9]+)?/?$');
