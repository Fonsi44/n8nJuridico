# G-SALIDA · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-salida-aprobacion` sobre `main` en `2e326a8`)

## Pruebas repetidas por el coordinador

- `pnpm test -- tests/salida tests/expediente`: 1022 pasan (33 omitidas sin base, como siempre).
- Lectura del diseño: `ContenidoAprobado` solo se emite por `crearContenidoAprobado` y queda en un `WeakSet` privado
  (`src/salida/contenido-aprobado.ts:11-20`); la puerta exige `esEmitido` y que el comprobador inyectado diga vigente justo
  antes del envío (`src/salida/puerta.ts:10`); el test de arquitectura solo permite el constructor desde
  `src/expediente/dominio/aprobacion.ts`; excepciones transitorias: las tres verificadas.
- Del RESULTADO: mutación focal 100 % en los seis archivos (72 muertos, 0 supervivientes).

## Hallazgos

- **P3:** la puerta solo admite los destinos `anthropic` y `openai`; Bedrock UE (decisión de alojamiento C) entra con
  G-SALIDA-RED. Anotado para esa tarjeta.

Aprendido: nada nuevo

## Commit

feat(salida): G-SALIDA y G-APROBACION, puerta de salida con ContenidoAprobado y aprobación vinculada a huellas

Por qué: Plan 3, fase G (G-SALIDA y G-APROBACION, dominio puro); spec del motor §6.4.
Qué: ContenidoAprobado con registro privado de emitidos; puerta que revalida la vigencia al enviar y registra destino,
huellas, tamaño y coste sin el texto; huellas y aprobación con invalidación por pasaje y por conjunto; test de
arquitectura con lista de excepciones transitoria (src/llm/provider.ts, src/llm/anthropic.ts, eval/cli.ts).
Prueba: tests de salida y expediente en verde; mutantes 100 % en los seis archivos.
