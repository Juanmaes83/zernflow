# Atención 24/7 · 17 de diciembre de 2026

Base 0fe3184. Independiente de la PR #7. Traducidos la barra, los bloques, seis tipos de nodo, el lateral, la espera y parte del historial y del simulador. Se conservan los identificadores, las palabras de activación y los datos del usuario.

## Validación

Se retiraron de la copia de prueba los archivos de conexión de la PR #7 para evitar contar una prueba ajena. Vitest pasó 110 pruebas en 14 archivos. TypeScript sin errores. ESLint con 45 avisos y cero errores. Sin CI en este repositorio.

Playwright con Chromium montó FlowCanvas de forma aislada con datos ficticios y navegación simulada. Se revisaron las capturas y el vídeo del lienzo, la apertura del simulador y la cancelación del borrado. No se validó una sesión real ni se publicó un flujo.

Juanma puede revisar la terminología de los bloques y el diálogo de borrado. Sigue pendiente completar los paneles de configuración y validar el recorrido en el dashboard antes de pasar a Difusiones.
