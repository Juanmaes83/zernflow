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

## Cuarta revisión · Cinco módulos de Atención 24/7

Base 91f1ce9 de la PR #8. Cambios en español sobre las vistas de la aplicación. Los datos de usuario y los identificadores internos se mantienen.

1. Secuencias. Lista, editor, pasos, inscripciones y avisos. El editor y la acción de servidor rechazan la activación sin un mensaje con texto. Se puede guardar un borrador incompleto.
2. Estadísticas. Periodos, indicadores y gráficos en español. Se rechazan fechas invertidas. El intervalo personalizado abarca el último día completo en UTC mediante un límite superior exclusivo.
3. Captación. Reglas de comentarios, coincidencias, respuestas, indicadores y actividad. Revisar la respuesta pública antes de activar cualquier regla.
4. Plantillas. Las nuevas copias usan mensajes y palabras clave compatibles con el editor. La plantilla de preguntas conserva las dos ramas. La de captación requiere los campos name y email. Se explicita la acción de añadir lead porque el motor interpretaba su ausencia como eliminación. Sin migración de flujos existentes.
5. Ficha de cliente. Canales, actividad, suscripción, conversaciones y campos personalizados. Se corrigió el desbordamiento de correos largos y se recuperó la visibilidad del nombre de la secuencia en móvil.

### Pruebas y siguiente acción

Con las dependencias del proyecto, ejecutar npx vitest run, npx tsc --noEmit y npx eslint. 131 pruebas en 17 archivos, nueve nuevas en lib/dashboard-es.test.ts. TypeScript correcto. ESLint con cero errores y 45 avisos. El primer arranque local apuntó al directorio equivocado. Se repitió desde la copia de la PR. Se corrigió una expresión de la prueba visual y se repitió tras detectar los dos fallos móviles.

Playwright con Chromium a 360 y 1280 px. Cinco componentes montados por separado con navegación, servidor y Supabase simulados. Sin solicitudes externas. Diez capturas y dos grabaciones revisadas. Se probó el rechazo de un paso vacío, la activación local con texto, fechas invertidas y un solo día, una regla de prefijo, las tres plantillas y una ficha sin suscripción. Vitest recorre las plantillas en el simulador hasta el primer mensaje o espera.

Juanma puede revisar la redacción de las plantillas y los filtros de captación. Antes de fusionar, validar en el dashboard autenticado la creación y reapertura de borradores y el recorrido de captación de varias respuestas con campos ficticios. Sin publicar ni enviar. Verificar las variantes de mayúsculas de la condición de ayuda. Después, sincronización de clientes con consentimiento y quejas con deduplicación. La PR #7 continúa separada.

Ver [ensayo de integración con Studio](ATENCION-SYNC-ENSAYO.md) para pruebas y pendientes del 17/12.

La cola automática sustituye la lectura manual de mensajes. Ver el apartado de aceptación pendiente en ATENCION-SYNC-ENSAYO.md antes de fusionar.
