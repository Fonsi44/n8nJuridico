# Revisión de T57-EMBEDDINGS

integrar la rama: NO

Todavía no: falta T57B (el tope no avisa si la liquidación supera la estimación) y su `src/` y `package.json` no pueden
entrar en `main` antes del último brazo de medición. Se reabre con una revisión nueva cuando se cumplan las dos cosas.
verificado: SÍ (rama `codex/embeddings`, commit `4c03d5c`)

Auditado por Claude el 2026-12-12.

- Repetido por el coordinador: 90 tests del índice, typecheck y lint a 0. Stryker de `src/indice/embeber.ts` 90,80 %
  (Codex, incremental); se repite completo en la verificación de integración.
- Sonda que debe fallar: un tope menor que la estimación se niega sin subir nada (rc 1).
- Piloto real con 100 trozos: 100 vectores de 3.072, 0 errores, 36.728 tokens reales (estimación 48.041). Cada vector cae
  en la fila de su huella: coseno ≥ 0,999997 contra los tres vectores grabados de `lote-salida.jsonl`. La salida se
  asocia por `custom_id` línea a línea (`embeber.ts:342`). Reanudar no sube nada nuevo (mismo lote, un intento).
- Fichero completo lanzado desde `4c03d5c` con tope de 22 $ (previsión conservadora 21,34 $; por tokens contados, ~17 $),
  salida en `~/.local/state/n8njuridico/embeddings/boe-2026-12-12-large`.
- Sin verificar con OpenAI real: la forma de un error por entrada (una entrada vacía también devuelve 200) y la forma del
  rechazo por cola llena. Lo segundo se comprueba en el lote completo.
- P2 (A08): el tope se comprueba con la estimación al admitir y el uso real se registra al terminar; si el real supera
  la estimación, nada avisa al cerrar. Aquí el margen es amplio (estimación por bytes/3, 21,34 $; real esperado ~17 $),
  pero hay que comprobar la liquidación al acabar y corregirlo en un encargo antes de integrar (T57B).
- P3: el CLI no imprime progreso; el avance solo está en `estado.json`.

Aprendido: [[recuperacion]]

## Cierre (13/12/2026)

Se integra dentro del lote de T57B (recibo `20261213_T57B`), con el arreglo del tope y la excepción de la puerta de
salida; el último brazo de medición ya terminó. El commit del gasto real queda etiquetado `medido/t57-embeddings-pagados`.
