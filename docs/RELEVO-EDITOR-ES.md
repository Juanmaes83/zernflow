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
