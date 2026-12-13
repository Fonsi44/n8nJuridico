# T57B · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (rama `codex/embeddings` rebasada sobre `main`; worktree `n8nJuridico-wt-embeddings`)

## Pruebas repetidas por el coordinador

- Un solo commit con T57-EMBEDDINGS y T57B: `integrar` no retoma un commit previo con otro mensaje, así que el coordinador
  hizo `reset --soft` al punto de partida y el lote entra entero con este mensaje. Rebase de la rama sobre `main` (`f8cd396`; solo chocaba `package.json`, con los scripts `indice:cargar` e
  `indice:embeber`); el commit del gasto real queda etiquetado `medido/t57-embeddings-pagados` (`4c03d5c`).
- Del RESULTADO: mutación 91,71 % en `embeber.ts` y 89,47 % en `embeber-cli.ts`; `pnpm verificar --sin-mutantes` con 1139
  pruebas y un único fallo, el previsto en `tests/salida/arquitectura.test.ts`.
- Cambios del coordinador (D33, `--autor-claude`): `src/indice/embeber.ts` en `src/salida/excepciones-transitorias.ts`
  (G-SALIDA-MIGRAR); el test de arquitectura acepta como excepción necesaria un archivo que llama directamente a la API
  (no solo el que importa el SDK); el ejemplo de «ruta nueva» del test pasa a `src/indice/nueva-salida.ts`. Con ellos, el
  test de arquitectura y la suite pasan (1105).

## Hallazgos

Ninguno de T57B. Cierra el P2 de A08 y el P3 de la CLI (progreso por lote).

Aprendido: nada nuevo

## Commit

feat(indice): T57-EMBEDDINGS y T57B, embeddings por lotes con tope que comprueba la liquidación real

Por qué: P2 de A08 (T57-EMBEDDINGS): el tope solo se comprobaba con la estimación; integrar los embeddings ya pagados abre
la búsqueda híbrida (F4-PALANCAS).
Qué: embeddings por la API por lotes, reanudables, con tope; al cerrar, error si el real supera el tope y aviso si supera
la estimación; progreso por lote en la CLI; embeber.ts como excepción transitoria de la puerta de salida.
Prueba: mutación 91,71 % (embeber.ts) y 89,47 % (embeber-cli.ts); test de arquitectura y suite en verde.
