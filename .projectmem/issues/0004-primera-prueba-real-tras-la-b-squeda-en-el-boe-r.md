# #0004 Primera prueba real: tras la búsqueda en el BOE, runQuestion acaba en abstención genérica llm_no_disponible

- 2026-12-11T11:15:48Z `issue`: Primera prueba real: tras la búsqueda en el BOE, runQuestion acaba en abstención genérica llm_no_disponible [src/pipeline/run.ts]
- 2026-12-11T11:18:25Z `fix`: BOE sin resultados devuelve data:"" (schema lo acepta como []); runQuestion relaja la consulta (relajaciones) y registra los errores inesperados en el log. La pregunta real del plazo mínimo responde con 6 citas literales del art. 9 y 9 bis LAU, auditadas.
