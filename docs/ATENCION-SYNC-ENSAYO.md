# Atención 24/7 y Studio · ensayo del 17/12/2026

Solo pruebas con datos ficticios. Sin migración remota ni despliegue. El webhook de mensajes firmados inicia el envío. El propietario puede reintentar desde la ficha. El servidor comprueba su rol, el espacio y el restaurante. Se reutiliza /api/contact con action attention-sync y firma HMAC-SHA256 de cinco minutos.

## Cómo verificar

1. En un entorno aislado con 00021_studio_outbox.sql en Atención y la migración 20261217200000_attention_sync.sql, configurar en ambos servidores ATTENTION_SYNC_TEST=1, ATTENTION_WORKSPACE_ID, ATTENTION_RESTAURANT_ID y ATTENTION_SYNC_SECRET de al menos 32 caracteres solo en servidor. En Atención indicar ATTENTION_STUDIO_ORIGIN HTTPS. Studio requiere COMMERCE_ENABLED. Producción bloqueada.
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

## Aceptación pendiente

Los proyectos remotos consultados terminan en 00020_bot_enabled y domain_credits. No se aplicaron migraciones. Verificar en entornos aislados con dos restaurantes ficticios, sesiones Next reales y ambos lados migrados. Comprobar webhook firmado, retirada y recuperación con el proceso programado. Revisar la ventana entre el acuse del webhook y la inserción, la eliminación de contactos con retiradas pendientes y la purga de recibos antes de activar. Juanma debe revisar el plazo de reintento y el texto de consentimiento. No fusionar hasta completar la aceptación.
