---
titulo: Convertir los mutantes supervivientes en encargos (D27)
fuentes: [herramientas/mutantes.mjs, herramientas/lib/mutantes.mjs, stryker.herramientas.json, docs/encargos/RECIBOS/20261211_T23-MUTANTES/RESULTADO.md]
actualizado: 2026-12-11
---

- `pnpm mutar` genera `reports/mutation/mutation.json`. Ejecuta
  `node herramientas/mutantes.mjs [informe]` desde la raíz para obtener por stdout un
  borrador de `ENCARGO.md`. Si hay pendientes, guarda el borrador y pásalo al recibo
  que crea `node herramientas/codex.mjs preparar <TARJETA> <slug>`. Completa la lista
  de archivos permitidos y las órdenes de prueba antes de lanzarlo.
- El borrador agrupa los supervivientes y los mutantes sin cobertura por archivo.
  Indica la línea, el mutador, el código original y el reemplazo. Usa la cobertura del
  informe para localizar un test y, si falta, busca un test homónimo. Si no quedan
  pendientes, imprime «nada que matar» y sale a 0.
- `pnpm mutar:herramientas` toma un turno exclusivo en la cola común y ejecuta
  `node --test herramientas/lib/*.test.mjs` para mutar las librerías. El runner de
  comandos comprueba el estado de salida de la suite y carece de cobertura por test.
  Pasa `tmp_codex/salidas/mutacion-herramientas.json` a `mutantes.mjs` para revisar sus pendientes.
  El corte inicial es 70 % y la medición se ejecuta por separado de `pnpm verificar`.

Ver [[calidad]].

## Rutas de Next con corchetes en la web

La puerta escapa `[id]` como `[[]id[]]` y Stryker 10.1.1 selecciona así exactamente el archivo (H18, 13/12/2026). Si la
salida es «Stryker no produjo informe», lo habitual es que ninguna prueba importe el archivo: Vitest, con `related`, no
ejecuta nada. Pasar `[id]` sin escapar a `--mutate` lo convierte en una clase de glob y omite la ruta.
