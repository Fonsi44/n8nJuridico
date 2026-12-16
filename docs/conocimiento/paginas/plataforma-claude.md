---
titulo: Plataforma de Claude para el chat (solo Haiku 5.5)
fuentes: [https://platform.claude.com/docs/en/build-with-claude/prompt-caching, https://platform.claude.com/docs/en/build-with-claude/citations.md]
actualizado: 2026-12-16
---

Comprobado en la documentación oficial de la skill `claude-api` (caché del 2026-11-03).

## Modelos y precios (por millón de tokens)
- `claude-haiku-5-5`: 0,10 $ entrada / 0,50 $ salida hasta 100K de prompt (0,50 / 2,50 por encima).
- `claude-sonnet-5-5`: 2 $ / 10 $; caché leída 0,10 $.
- Haiku 5.5: thinking adaptativo activo por defecto; `effort` por defecto `medium` (fijarlo siempre);
  sin prefill (400); el rechazo llega como `stop_reason: "refusal"` sin respaldo del servidor → abstención.
- Leer los bloques de la respuesta por tipo (`text`), nunca por posición.

## Modelo del chat (D9, D12)
- El chat usa solo `claude-haiku-5-5` por la API de Anthropic, en desarrollo y en producción. Se permiten modelos locales para embeddings y reordenado
  si una medición real demuestra que sirven (D12). El redactor Sonnet 5.5 solo se mide; F4-PALANCAS entera tiene un tope de 200 USD (170 €).
- Para la híbrida se usa `text-embedding-3-large` con 3.072 dimensiones como en T57 y dominio configurable.
  Solo las preguntas públicas de la batería de desarrollo pueden ir al dominio global de OpenAI. Las consultas
  reales requieren residencia europea acreditada. El propietario y Claude la comprueban antes de la fase G (D12).
- Todo el gasto, también el del desarrollo, cuenta en `llm_spend` y en el tope de gasto (D3).

## Advisor (D9): apagado por defecto
- Solo se enciende con decisión expresa, con `ANTHROPIC_ADVISOR_MODEL` definido y `ANTHROPIC_ADVISOR_MAX_USES > 0` (por defecto 0), y con tope de usos y de gasto propios.
- Beta `advisor-tool-2026-03-01`, herramienta `advisor_20260301`, solo en la API directa.
- `max_uses` limita consultas; `max_tokens` limita la salida del advisor. El consejo llega cifrado.
- Si se enciende, su consumo debe contar en `llm_spend` con sus precios (comprobar el campo de uso al implementar).

## Otros recursos
- **Caché de prompts**: prefijo estable primero (instrucciones, reglas de cita); mínimo 512 tokens.
  Verificar con `usage.cache_read_input_tokens`.
- **Batches**: −50 %, hasta 24 h. Solo evaluador y precálculo, nunca el chat en directo.
- **Salida estructurada** (`output_config.format`): para el plan de búsqueda. Incompatible con citas.
- **Citas nativas** (documentos con `citations.enabled`): propuesta para la redacción, sin decidir.
- **Workbench**: afinar prompts a mano; su gasto no pasa por nuestro contador.
- **Evidencia como dato**: envolverla en etiquetas con id aleatorio para que no se lea como instrucciones.
- **Proveedor (T07)**: `src/llm/`. Reintentos del SDK desactivados (evitan contar dos veces un gasto); si no se puede
  anotar el gasto, no se hacen más llamadas; la caché se cobra con sus precios (lectura 0,1×, escritura 1,25× del de entrada).
- **Desglose de caché (#0279)**. Regla local de `src/llm/anthropic.ts` en c1f93bee. Para cada cargo del modelo principal
  o del asesor, completa el cálculo histórico antes de leer `cache_creation`. Si falta o es nulo, conserva el cálculo.
  Si existe, toma los dos descriptores propios de cinco minutos y una hora antes de ejecutar sus accesores.
  Exige enteros seguros no negativos cuya suma segura coincida con `cache_creation_input_tokens` (cero por defecto).
  Se solicita caché de cinco minutos. Cualquier cantidad positiva de una hora carece de tarifa acreditada aquí.
  Si el desglose falla o hay creación de una hora, conserva la reserva, bloquea el almacén y evita tanto la liquidación
  parcial como otro envío. Esta regla procede del recibo F0-CACHED. D34 exige formular la regla tras dos devoluciones.
- **Verificaciones inválidas en evaluación**. Desde 869257b9, cada fila de `fallosVerificador` con estado
  `disponible` incluye la parada del proveedor (`stop_reason`) y los tokens de salida del cargo principal
  (`output_tokens`) antes de liquidar. La atribución exige una sola verificación del intento elegido y una entrega
  identificada. Si el motivo es `json_ilegible` o `esquema_invalido` y falta la pareja válida, el estado es
  `no_disponible`. Si el motivo es `indeterminado`, por ejemplo cuando falta una verificación única, el estado
  también es `indeterminado`. Una parada nula admitida y cero tokens son datos.
  `max_tokens` permite investigar un corte por límite. El motivo del fallo se cuenta aparte. Las réplicas anteriores
  carecen de esta información. Véase el recibo F4-METADATOS.
- **Clave**: en el Llavero (servicio `anthropic-api-key-n8njuridico`), copiada a `.env.local` (chmod 600, fuera de git).
  Precios de Haiku con 1 $ = 1 € a propósito: sobreestiman el gasto y el tope salta antes.
