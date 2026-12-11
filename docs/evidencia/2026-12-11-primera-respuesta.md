# Primera respuesta real (2026-12-11)

Prueba de extremo a extremo por la API (`POST /api/chat`, SSE): Haiku 5.5, BOE en vivo y Postgres 17.

- Pregunta: «¿Cuál es el plazo mínimo de un alquiler de vivienda?» (sin número de artículo).
- Progreso: `planning`, `searching`, 8 `fetching` de la LAU, `drafting` y `auditing` (6 líneas).
- Evidencia citada: LAU (`BOE-A-1994-26003`) art. 9 y 9 bis, versión vigente desde el 2026-10-08.
- Auditoría: 6 de 6 líneas aprobadas (`failedRatio` 0); cada una con una cita literal del BOE.
- Coste: 3 llamadas a Haiku (incluida la del primer intento), 15 370 tokens de entrada y 2 251 de salida: **0,0028 €**.
- Antes de este resultado, la misma pregunta destapó la issue 0004 (BOE sin resultados → `data: ""`), ya corregida.

Respuesta:

> El plazo mínimo de un contrato de vivienda habitual es de cinco años, o de siete si el arrendador es persona jurídica, según
> «Si esta fuera inferior a cinco años, o inferior a siete años si el arrendador fuese persona jurídica» [E2]
> (… cinco líneas más, todas con cita literal del art. 9 o del 9 bis)
