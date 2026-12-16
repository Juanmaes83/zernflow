-- Restaurant Studio · Atención 24/7 (fase 4): botón «Apagar bot».
-- Apagado: los mensajes y comentarios siguen entrando en la Bandeja, pero ningún flujo ni la IA responde.
alter table public.workspaces add column if not exists bot_enabled boolean not null default true;
