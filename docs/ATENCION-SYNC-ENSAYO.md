# Atención 24/7 y Studio · ensayo del 17/12/2026

Solo pruebas con datos ficticios. Migraciones aplicadas en los proyectos de prueba. El webhook de mensajes firmados inicia el envío. El propietario puede reintentar desde la ficha. El servidor comprueba su rol, el espacio y el restaurante. Se reutiliza /api/contact con action attention-sync y firma HMAC-SHA256 de cinco minutos.

## Cómo verificar

1. En un entorno aislado que ya tenga 00021_studio_outbox.sql en Atención y la migración 20261217200000_attention_sync.sql, configurar en ambos servidores ATTENTION_SYNC_TEST=1, ATTENTION_WORKSPACE_ID, ATTENTION_RESTAURANT_ID y ATTENTION_SYNC_SECRET de al menos 32 caracteres solo en servidor. En Atención indicar ATTENTION_STUDIO_ORIGIN HTTPS. Studio requiere COMMERCE_ENABLED. Producción bloqueada.
2. Como cliente ficticio enviar «Autorizo compartir mi nombre y correo con Studio». Esperar el alta automática. Buscar en Clientes. Una suscripción por sí sola no autoriza la transferencia. La ficha no crea cuenta ni permiso comercial.
3. Enviar «Enviar queja al restaurante: Faltaba un plato del menú». Sincronizar dos veces. En Mensajes debe aparecer una sola queja bajo Otro. Borrar y repetir. El comprobante por restaurante, espacio y mensaje impide que reaparezca. El texto libre puede contener datos personales.
4. Enviar «Retiro mi autorización para Studio». Comprobar que desaparecen nombre y correo. Prevalece la decisión más reciente y en empate la retirada. Reenviar una autorización anterior no debe restaurarlos.

## Resultados locales

- Atención pasó Vitest (134 pruebas), TypeScript y ESLint (45 avisos, cero errores). Studio pasó node tests/attention-sync.mjs con PGlite, FS14 y FS17. Se corrigió el campo kind ausente del usuario de prueba.
- Playwright y Chromium a 360 y 1280 px con menú y layout reales, navegación y sesión simuladas. Secuencias, Estadísticas, Captación, Plantillas y ficha. Se ajustaron menú móvil y ancho mínimo. Recorrido local entre servidores con transporte interceptado, paneles de Studio con estilos simplificados, alta, reintento y retirada.

## Actualización del 17/12 · cola de salida

Zernio conserva los originales. El webhook de mensajes directos con firma verificada guarda solo las órdenes reconocidas tras resolver contacto y conversación. No importa conversaciones antiguas. La clave por espacio, canal y mensaje mantiene el UUID de entrega. Una confirmación elimina el texto de la cola y conserva el recibo. Las retiradas tienen prioridad y una autorización superada se descarta.

El envío inmediato procesa hasta 20 pendientes del contacto. El trabajo existente /api/cron/jobs procesa otro lote global por ejecución. Un error permite reintentar al minuto, pero vercel.json solo programa una ejecución diaria a las 04:07 UTC. El dueño puede adelantar el reintento desde la ficha. No se modificó el calendario.

## Pruebas posteriores

- npx vitest run pasó 138 pruebas. Se corrigió la ausencia de 00021 en ALL_MIGRATIONS.sql. npx tsc --noEmit pasó y npx eslint . terminó con cero errores y 45 avisos.
- Con @electric-sql/pglite 0.6.3 disponible en el entorno de pruebas, ejecutar node tests/studio-outbox-pg.mjs. Verificados permisos, recibos y borrado del texto.
- Vitest simuló 45 pendientes (20 + 20 + 5), retirada con alta en espera, personal, contacto ajeno y espacio incorrecto. Chromium con transporte y sesión simulados, receptor Studio y PGlite locales confirmó alta automática, pérdida de respuesta, reintento sin duplicado y retirada. No se probó la entrega de Zernio en red.

## Migraciones aplicadas y verificadas · 17/12/2026

Sustituye el estado inicial de ensayo local. Sin cambios en producción. Tras pasar ambos ensayos PGlite se aplicaron las migraciones a los dos proyectos de prueba.

| Proyecto | Migración | Versión remota |
|---|---|---|
| restaurant-premium-sandbox | 20261217200000_attention_sync | 20261217170656 |
| restaurant-atencion-247 | 00021_studio_outbox | 20261217170703 |

No ejecutar de nuevo. RLS activa en las tres tablas. Sin acceso directo de anon ni authenticated. RPC de Studio con search_path vacío y ejecución limitada al servicio entre roles de aplicación.

- Se probaron en transacciones revertidas 45 pendientes y un duplicado, y las políticas RLS con dos identidades ficticias y dos espacios. Cada una vio solo su contacto. Estas identidades SQL no equivalen a dos sesiones web.
- Studio rechazó inicialmente un proyecto sin propietario. Se repitió con propietario ficticio temporal y borrador v5. Pasaron alta, separación por restaurante y espacio, retirada y queja repetida. Tras revertir se confirmaron cero recibos, fichas y pendientes y los recuentos iniciales de usuarios y proyectos.
- Atención abrió Flujos, Clientes y Ajustes con una sesión real de prueba. Clientes siguió accesible tras recargar. El espacio carecía de restaurante vinculado y de contactos.
- npx vitest run pasó 139 pruebas. TypeScript pasó y ESLint registró 45 avisos, cero errores. lib/studio-recovery.test.ts ejecuta GET de cron con reloj, transporte y base de datos simulados. Sin autorización devuelve 401. Antes de 60 segundos no reenvía. A los 61 repite con el mismo identificador y limpia tras confirmación. Una ejecución adicional no reenvía.

## Sesiones y pruebas combinadas

El propietario inició sesión en las dos vistas previas. En Studio se comprobó el selector autenticado y se abrió MAREA sin editar. Atención mantuvo Clientes abierto. Se perdió el control del navegador al intentar revisar Proyecto en MAREA. No se verificó la vinculación entre sesiones.

En copia local se superpusieron los cambios de firma a las rutas de sincronización. Pasaron 140 pruebas en Atención, firma de dueño y receptor con PGlite en Studio. La prueba de interfaz se repitió sobre la web completa tras detectar que el primer montaje parcial carecía de index.html. Se revisaron las capturas y el vídeo de bloqueo, denegación y reintento con destino simulado. No confundir el componente aislado con la integración final.

## Pendiente antes de fusionar

Verificar las PR de conexión firmada #7 en Atención y #252 en Studio junto con #8 y #256. No enlazar mediante una URL sin firma. Usar solo los orígenes de prueba y configuración del dueño. Verificar el recorrido con dos sesiones de prueba y un contacto ficticio. Comprobar la recepción del webhook firmado y la recuperación programada sin apuntar a producción. La prueba local de la ruta no demuestra una ejecución de Vercel. Revisar la demora diaria, la ventana entre el acuse y la inserción y las retiradas pendientes al borrar un contacto.
