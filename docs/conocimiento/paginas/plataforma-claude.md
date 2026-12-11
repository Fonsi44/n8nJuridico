---
titulo: Plataforma de Claude para el chat (Haiku 5.5 + Sonnet 5.5)
fuentes: [https://platform.claude.com/docs/en/build-with-claude/prompt-caching, https://platform.claude.com/docs/en/build-with-claude/citations.md]
actualizado: 2026-12-11
---

Comprobado en la documentación oficial de la skill `claude-api` (caché del 2026-11-03).

## Modelos y precios (por millón de tokens)
- `claude-haiku-5-5`: 0,10 $ entrada / 0,50 $ salida hasta 100K de prompt (0,50 / 2,50 por encima).
- `claude-sonnet-5-5`: 2 $ / 10 $; caché leída 0,10 $.
- Haiku 5.5: thinking adaptativo activo por defecto; `effort` por defecto `medium` (fijarlo siempre);
  sin prefill (400); el rechazo llega como `stop_reason: "refusal"` sin respaldo del servidor → abstención.
- Leer los bloques de la respuesta por tipo (`text`), nunca por posición.

## Advisor (D9)
- Beta `advisor-tool-2026-03-01`, herramienta `advisor_20260301`, solo en la API directa.
- Haiku 5.5 como ejecutor con Sonnet 5.5 como advisor es pareja válida.
- `max_uses` limita consultas; `max_tokens` limita la salida del advisor. El consejo llega cifrado.
- Su consumo debe contar en `llm_spend` (comprobar el campo de uso al implementar).

## Otros recursos
- **Caché de prompts**: prefijo estable primero (instrucciones, reglas de cita); mínimo 512 tokens.
  Verificar con `usage.cache_read_input_tokens`.
- **Batches**: −50 %, hasta 24 h. Solo evaluador y precálculo, nunca el chat en directo.
- **Salida estructurada** (`output_config.format`): para el plan de búsqueda. Incompatible con citas.
- **Citas nativas** (documentos con `citations.enabled`): propuesta para la redacción, sin decidir.
- **Workbench**: afinar prompts a mano; su gasto no pasa por nuestro contador.
- **Evidencia como dato**: envolverla en etiquetas con id aleatorio para que no se lea como instrucciones.
