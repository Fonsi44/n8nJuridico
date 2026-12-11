# T36-EVAL · Evaluación: cota de coste segura, IMPLICACION, etiqueta de aprobado y arnés de contradicciones

Complejidad: alta (decide cuánto se gasta y qué se declara aprobado)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Auditoría A01 (`docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`): P1-3 (la estimación del lote usa el coste
  medio histórico y una evaluación puede quedarse sin saldo a mitad; D3 exige que nada quede a medias), P1-4 (la CLI no
  cablea `IMPLICACION`), P2 de D30 (`v1Aprobada` se etiqueta con una sola réplica de la v1.1, que es de desarrollo).
- `eval/PRERREGISTRO.md`, «Prueba de contradicciones»: unidad por línea; salida inválida o error técnico invalida la
  ejecución. Tras T34, `comprobarImplicacion` distingue `rechazadas` de `salida_invalida`.
- Stryker de `eval/run.ts`: 74 % (67 supervivientes).
- Los tests no dependen del `.git` del repositorio (`docs/conocimiento/paginas/trampas-encargos.md`).

## Lo que hay que hacer

1. **Cota de coste (P1-3)**: la estimación del lote es una **cota superior** (por caso: entrada estimada y `maxTokens` de
   cada llamada posible, incluidos el verificador y la implicación si están activos), nunca el coste medio histórico. Si
   la cota no cabe en el saldo, se para antes de la primera llamada y pide la aprobación del propietario.
2. **`IMPLICACION` en la evaluación (P1-4)**: `eval/cli.ts` lee `leerImplicacion`, la pasa al pipeline y la incluye en la
   huella de configuración y en la cota.
3. **Etiqueta (D30)**: `v1Aprobada` solo puede ser `true` con la batería de publicación (`v1.2`), 3 réplicas y la puerta
   completa; en otro caso el resumen dice `aprobadoDesarrollo` y `v1Aprobada: false`.
4. **Arnés de contradicciones** (sin ejecutarlo contra la API): `pnpm contradicciones:medir --mitad ajuste|final
   --replicas 3` llama a `comprobarImplicacion` **por línea** con la pregunta de cada registro, mide detección (líneas
   contradichas quitadas) y falsas retiradas (líneas de oro quitadas, también las intactas), por mitad y tipo; una salida
   inválida o un error técnico invalida la ejecución. Reutiliza la reserva de gasto, el coste liquidado, la revisión
   inyectada y la negativa con árbol sucio. Lee los ids válidos sellados de `eval/PRERREGISTRO.md` (los anota el
   coordinador). El campo `motivo` nunca se envía al modelo.
5. **BOE en vivo (decisión del propietario: «todas las mediciones con datos reales y en entornos reales»)**: `pnpm eval`
   usa **el mismo conector que el chat** (`createBoeConnector` con `withCache` y el repositorio de Postgres, como en
   `src/server/deps.ts`; respeta su intervalo de 1 s entre peticiones), no `createFixtureConnector`. La validación previa
   de la batería (oro aprueba, corrupta suspende) también usa el conector en vivo. Los fixtures quedan solo para los
   tests, que no pueden usar la red. Un caso cuyo texto en vivo ya no coincide con lo esperado al sellar (el BOE cambió)
   se informa aparte como **deriva**, nunca se oculta ni se cuenta como acierto. El informe guarda la fecha y hora de las
   consultas al BOE. La cota de coste no cambia (el BOE no cuesta), pero la duración sí: informa del tiempo estimado.
6. **Mutantes de `eval/run.ts`** hasta ≥ 85 % en ese archivo, con su puntuación pegada.

## Archivos que puedes tocar

`eval/run.ts`, `eval/cli.ts`, `eval/fixtures.ts`, `eval/contradicciones.ts`, `eval/judge.ts` (solo `summarize` y la etiqueta), `package.json`
(solo el script nuevo), `tests/eval/*` (sin cambiar las expectativas de `contradicciones.test.ts`),
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, a partir de las reproducciones de A01 (`/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a01/tmp_codex/`).
- Órdenes (todas a 0), con la salida pegada: `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval`,
  `GIT_DIR=/nonexistent` delante de lo mismo, `pnpm typecheck`, `pnpm lint`, Stryker de `eval/run.ts` y `pnpm verificar`
  en el propio worktree.
- **Prohibido llamar a la API de Anthropic o a la red** (los tests usan fixtures; la medición en vivo la hace el coordinador).

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto → test → archivo:línea. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
