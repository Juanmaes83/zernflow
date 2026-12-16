# Atención 24/7 (WhatsApp e Instagram) · despliegue de prueba

Fork de ZernFlow (MIT) para Restaurant Studio. Va en un **proyecto de Vercel aparte** con su **propio Supabase gratuito**, así no gasta funciones de la web principal.

## Fase 1 · comprobado (16/12/2026)
| Comprobación | Resultado |
|---|---|
| Pruebas (vitest) | 91/91 (84 originales + 7 nuevas de seguridad) |
| Tipos (tsc) | sin errores |
| Dependencias de producción (`npm audit --omit=dev`) | 0 vulnerabilidades (antes 12, incluida una crítica en `next`) |
| Migraciones 00001–00017 en Postgres real (PGlite) | aplican en orden; 24 tablas, todas con RLS; ninguna con permisos para `anon` |

### Cambios de seguridad
- **Firma obligatoria:** antes, si un espacio no tenía secreto, se aceptaban avisos sin firmar (cualquiera podía inyectar mensajes). Ahora se rechazan con 401. Solo en local se puede permitir con `WEBHOOK_ALLOW_UNSIGNED=1`; en Vercel nunca.
- **Sin respuestas dobles:** si Zernio reenvía un aviso sin id de evento, se usa el id del mensaje o comentario como clave de duplicado (`lib/webhook-guard.ts`).
- Los errores 500 ya no devuelven el detalle interno.
- next 16.5.2, ai 6.0.348, zod 4.6.7.

## Qué necesita el dueño (no se crea nada de pago sin su permiso)
1. **Supabase**: un proyecto gratuito nuevo (no usar `rubik-preview` ni `rubik-funding-os-preview`). Se ejecuta `supabase/migrations/ALL_MIGRATIONS.sql`.
2. **Vercel**: un proyecto nuevo (Hobby) enlazado a `Juanmaes83/zernflow`.
3. **Zernio**: cuenta, clave de API y aceptar su acuerdo de tratamiento de datos (DPA).
4. Un número de **WhatsApp Business** de prueba y una cuenta de **Instagram** profesional de prueba.
5. Clave de IA (Anthropic u OpenAI, o la del AI Gateway de Vercel).

## Variables de entorno (las pone el dueño en Vercel; nunca en el repositorio)
| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | conexión pública a Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | servidor (avisos y tareas) |
| `CRON_SECRET` | tareas programadas |
| `NEXT_PUBLIC_APP_URL` | dirección pública, sin barra final |
| `AI_GATEWAY_API_KEY` (opcional) | respuestas con IA |

La clave de Zernio no va en variables: se pega en **Ajustes** de cada espacio (un espacio por restaurante).

## Próximas fases
2. Ruta de «datos reales» en la web (carta publicada, alérgenos, horario, enlaces de pedido y reserva) y asistente que solo responde con esos datos.
3. Botón «Conectar WhatsApp e Instagram» en Studio y un espacio por restaurante.
4. Interfaz en español con la marca y botón «Apagar bot».
5. Piloto en un local.

## Proyectos creados (16/12/2026)
- **Supabase** `restaurant-atencion-247` (ref `juajicdysugtkxtizcqb`, París, plan gratuito). Migraciones 00001–00018 aplicadas. El asesor de seguridad solo deja avisos intencionados: `is_workspace_member` la necesita RLS, y `scheduled_jobs` y `webhook_events` son solo del servidor.
- **Vercel** `restaurant-atencion-247` (Hobby), enlazado a `main`. Ya están puestas `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clave publicable) y `NEXT_PUBLIC_APP_URL`.
- **Faltan, las pone el dueño:** `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Project Settings → API keys → secret) y `CRON_SECRET` (cualquier cadena larga aleatoria).

## Tareas programadas y plan Hobby
Hobby solo permite tareas diarias, así que `vercel.json` las ejecuta una vez al día. Para el piloto (mensajes programados, secuencias), conviene un cron externo gratuito que llame cada minuto a `/api/cron/jobs` y `/api/cron/sequences` con la cabecera `Authorization: Bearer <CRON_SECRET>`. En Pro se puede volver a `* * * * *`. Las respuestas a mensajes entrantes **no** dependen del cron: salen al momento.

## Fase 2 · Asistente con datos reales (16/12/2026)
- Migración 00019: `workspaces.restaurant_id` y `workspaces.restaurant_web_url` (solo `https://dominio`). Aplicada en el Supabase de prueba.
- `lib/restaurant-facts.ts`: lee `POST {web}/api/quotes {restaurantId, action:'facts'}` (solo carta publicada), con caché de 5 minutos y tiempo máximo de 4 s.
- Con restaurante enlazado, el nodo de IA responde **solo** con esos datos y sus reglas, a temperatura 0,3 como máximo. Si no puede leerlos, **no responde**.
- `RESTAURANT_WEB_BYPASS` (opcional, secreto): para leer una web en Preview protegida por Vercel.
- Mientras no exista el botón de Studio (fase 3), el enlace se hace a mano en la base de datos.
- Pruebas: `lib/restaurant-facts.test.ts`. vitest 97/97, tsc y eslint limpios.

## Fase 4 · Español, marca y «Apagar bot» (16/12/2026)
- **Apagar bot:** migración 00020 (`workspaces.bot_enabled`, encendido por defecto; aplicada en prueba).
  - El interruptor está arriba del todo en **Ajustes** y se guarda al momento.
  - Apagado: los mensajes y comentarios siguen llegando a la Bandeja, pero ningún flujo ni la IA responde.
  - Código: `lib/bot-switch.ts` y el webhook.
- **Marca:** título «Atención 24/7 · Restaurant Studio», idioma `es`, sin indexar en buscadores y sin portada pública (`/` lleva a la aplicación).
- **Español:**
  - Hecho: entrar y registrarse (errores de Supabase traducidos en `lib/auth-errors-es.ts`), menú, Ajustes, Equipo, Canales, Bandeja, lista de Flujos y cabeceras de Clientes, Difusiones, Secuencias, Estadísticas y Captación. Fechas en formato español.
  - **Pendiente:** el editor de flujos por dentro (paneles y nodos), Difusiones, Secuencias, Estadísticas, Captación y Plantillas por dentro, y la ficha de cliente. Son pantallas que el dueño usa poco, o que configuramos nosotros.
- Pruebas: `lib/bot-switch.test.ts` y `lib/auth-errors-es.test.ts`. vitest 101/101, tsc y eslint sin errores.

## Fase 3 · Conectar desde Studio (16/12/2026)
- `GET /dashboard/conectar?restaurant=<id>&web=<https://origen>&name=<nombre>` (`app/(dashboard)/dashboard/conectar/route.ts` y `lib/restaurant-connect.ts`).
- Si no hay sesión, pide entrar y vuelve solo a esa ruta (`safeNext`, también en el middleware).
- Un espacio por restaurante: usa el suyo si ya existe; si no, enlaza el actual si está libre; si no, crea uno nuevo con el cliente de servicio, porque RLS no permite crear espacios desde el navegador. Deja la cookie del espacio y lleva a Canales con un aviso.
- `RESTAURANT_WEB_ORIGINS` (opcional, separado por comas): webs permitidas.
- Pruebas: `lib/restaurant-connect.test.ts`. vitest 109/109, tsc y eslint sin errores.
