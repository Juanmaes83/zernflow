# Atención 24/7 · 17 de diciembre de 2026

Base 0fe3184. Independiente de la PR #7. Traducidos la barra, los bloques, seis tipos de nodo, el lateral, la espera y parte del historial y del simulador. Se conservan los identificadores, las palabras de activación y los datos del usuario.

## Validación

Se retiraron de la copia de prueba los archivos de conexión de la PR #7 para evitar contar una prueba ajena. Vitest pasó 110 pruebas en 14 archivos. TypeScript sin errores. ESLint con 45 avisos y cero errores. Sin CI en este repositorio.

Playwright con Chromium montó FlowCanvas de forma aislada con datos ficticios y navegación simulada. Se revisaron las capturas y el vídeo del lienzo, la apertura del simulador y la cancelación del borrado. No se validó una sesión real ni se publicó un flujo.

Juanma puede revisar la terminología de los bloques y el diálogo de borrado. Sigue pendiente completar los paneles de configuración y validar el recorrido en el dashboard antes de pasar a Difusiones.

## Segunda revisión del 17 de diciembre · Activadores y condiciones

Sobre 6bfa254 se tradujeron seis activadores, tipos de coincidencia, campos y operadores. Se añadieron nombres accesibles a los controles y se ajustó el ancho de la entrada de palabras clave. Se conservan los valores del motor y el contenido del usuario.

- Vitest pasó 112 pruebas en 15 archivos, incluidas dos de renderizado de los paneles. TypeScript sin errores. ESLint mantiene 45 avisos y cero errores.
- El lanzador local de Chromium carecía de ejecutable. Se usó Chromium de @sparticuz fuera del proyecto con Playwright. Se corrigió la resolución de PostCSS en el montaje de prueba.
- A 360 px se revisaron dos capturas y el vídeo de los componentes aislados. Se añadió «Reserva» con «Empieza por», se activaron los mensajes directos y se alternó de todas a alguna condición. El operador «existe» ocultó el valor y al quitar esa regla se conservó «VIP». Sin desbordamiento horizontal en ambas capturas.
- Juanma puede revisar la diferencia entre comentarios y mensajes directos, y el selector de condiciones. Falta validar en el dashboard con un flujo completo. Seguir por acciones, mensajes, IA y secuencias, después terminar historial y simulador. No publicar ni enviar mensajes reales.

## Tercera revisión · 17/12/2026 · Editor y Difusiones

Base de trabajo 381c9de en la PR #8. Se traducen acciones, mensajes, carruseles, respuestas de IA, inscripción en secuencias y resultados del simulador. Los nombres del usuario se mantienen. El simulador trataba todas las palabras como subcadenas. Ahora respeta coincidencia exacta, inicial o parcial, el formato antiguo y la ausencia de palabras. El motor de entrega no se modifica.

Difusiones incluye estados, fechas, estadísticas, formulario, redacción, botones, filtros y operadores en español. Se ajusta la disposición móvil. Se conservan las claves internas y los valores JSON. Los mensajes de error externos pueden llegar en el idioma del servidor.

### Verificación

- Ejecutar npm ci, npx vitest run, npx tsc --noEmit y npx eslint. Resultado local de la rama con dependencias instaladas, 122 pruebas en 16 archivos, TypeScript correcto y ESLint con 45 avisos y cero errores. Diez pruebas nuevas en lib/editor-broadcast-es.test.ts.
- Playwright y Chromium a 360 y 1280 px con componentes reales montados de forma aislada y Supabase simulado. Las solicitudes externas se bloquean. Revisados vídeos y capturas. Con modo exacto para «menú», «ver menú» se rechaza y «MENÚ» activa la etiqueta ficticia VIP.
- Abrir Crear difusión, elegir destinatarios y cancelar. En el borrador «Menú de temporada», comprobar que el botón de envío solo se activa al escribir. No pulsar Enviar ahora. No se guardaron ni enviaron mensajes.

Juanma puede revisar la claridad de los filtros Y/O y el aviso de todos los suscriptores. Para cerrar la PR falta validar navegación, guardado y reapertura de un borrador con una sesión de prueba en el dashboard, sin entrega real. El siguiente módulo independiente es Secuencias. La PR #7 de conexión firmada sigue separada.
