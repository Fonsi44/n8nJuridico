# G-REGISTROS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-registros` sobre `main` en `27a2211`)

## Pruebas repetidas por el coordinador

- Lectura del diff: `src/core/registro.ts` con eventos cerrados (`error_inesperado`, `modelo_no_disponible`), campos de la
  lista permitida y valores numéricos o con forma de identificador (otro valor → `[omitido]`); `run.ts` registra solo el
  nombre saneado del error y desaparece `logDetail` (mensaje y traza); `anthropic.ts` registra la causa sin texto.
- Del RESULTADO: mutación focal 100 % (`registro.ts`), 91,75 % (`run.ts`) y 93,26 % (`anthropic.ts`); test sin consola en
  `src/` fuera de las CLI listadas.

## Hallazgos

Ninguno.

Aprendido: nada nuevo

## Commit

feat(core): G-REGISTROS, registro por lista permitida y fin de los mensajes y trazas en los errores del chat

Por qué: Plan 3, fase G (G-REGISTROS); spec del motor §9: registros por lista permitida.
Qué: registrar(evento, campos) con lista permitida y valores saneados; run.ts y anthropic.ts sin console.error ni
mensaje ni traza; test que falla con console fuera de las CLI listadas; la regla está en el plan del motor.
Prueba: mutación 100 %, 91,75 % y 93,26 %; tests de registro, run y proveedor.
