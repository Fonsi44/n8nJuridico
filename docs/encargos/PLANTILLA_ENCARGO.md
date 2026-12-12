# <<TARJETA>> · <<título corto>>

Complejidad: <<baja|media|alta|muy alta>> (<<por qué>>)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/<<plan>>.md, Tarea <<n>>

## Antecedentes

<<Qué existe ya y dónde. Cita recibos previos (docs/encargos/RECIBOS/…/RESULTADO.md) y páginas de
docs/conocimiento/paginas/. Pon la búsqueda hecha (`rg -i "<tema>" docs/`) y su resultado, aunque sea «sin resultados».>>

## Lo que hay que hacer

<<Copia los pasos de la tarea del plan: interfaces exactas (nombres, tipos, firmas) y los valores de la spec.
Si hay fases, numéralas. Nada de «manejar casos límite»: di cuáles.>>

## Comprobación previa

<<Indica la orden que ejecutaste sobre el código actual y el fallo esperado que observaste. Si el rojo
no aplica, explica por qué. Cita la fuente de cada cifra y registra cómo comprobaste que el alcance,
las órdenes y la aceptación son compatibles.>>

## Archivos que puedes tocar

<<Lista cerrada de rutas. Todo lo demás es solo lectura.>>

## Tests

<<Tests que deben existir (nombre y aserción) y órdenes exactas que deben salir a 0, p. ej.
`pnpm vitest run src/x.test.ts`, `pnpm tsc --noEmit`, `pnpm lint`.>>

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos.
- <<criterio propio de la tarea>>

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
