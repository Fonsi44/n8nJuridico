# Revisión de T58-REDACTOR

integrar la rama: SÍ
verificado: SÍ (rama `codex/redactor-sonnet`, `053777b`)

Auditado por Claude el 2026-12-12. Visto bueno del propietario para integrar («todo si», 2026-12-12).

- Solo cambian los archivos permitidos. El diff se ajusta al encargo: el papel `redactor` (sobrecargas que exigen
  `general`), `llmRedactor ?? llm` solo en la llamada del redactor, un solo registro y un solo tope de gasto, la cota del
  redactor con sus precios, y la huella con `precios.redactor` y `modeloRedactor` solo si hay redactor propio.
- Precio por defecto de la caché leída de Sonnet 5.5: entrada × 0,05. Es correcto (referencia de la API, skill
  claude-api: 2 $ / 10 $ y caché leída a 0,10 $, sin tramo largo).
- El P2 de la huella circular queda resuelto. El test de T58 corrido sobre `main` (1573234) pasa la huella `510f5dee…`
  y la estimación 0,579436 / 0,289718, y falla solo en la primera aserción de Sonnet, como debe en `main`. Sin
  `LLM_REDACTOR_MODEL`, T58 no cambia la huella ni la estimación.
- Repetido por el coordinador en el worktree: `tsc` y `eslint` a 0; los tests del área con Postgres real dan 610/610 y
  `llm_spend` sigue en 5.792 cargos (no escribe en el registro real). Stryker: `provider.ts` 93,58 %, `pipeline/run.ts`
  90,45 % y `eval/run.ts` 88,37 % (coordinador); `server/deps.ts` 98,15 % tras la reapertura (Codex). `integrar` lo
  vuelve a medir.
- P3: `LLM_REDACTOR_MODEL=` vacío da error de configuración (otras variables usan `?.trim() ||`). Es la opción
  conservadora; queda anotado.
- Cambio del coordinador al integrar (`Autor-claude`): tras rebasar sobre T44 y T44B, el test fija la estimación nueva
  0,580988 / 0,290494, porque el prompt del planificador de T44 es más largo. `main` sin T58 da la misma cifra con el
  mismo caso, así que T58 no la cambia. La huella no varió.
- Sin probar contra la API real: el redactor Sonnet no se ha ejecutado. `.env.local` no lo activa.

Aprendido: nada nuevo

## Commit

T58-REDACTOR: modelo propio para el redactor (Sonnet 5.5), con su precio y el tope compartido

Por qué: decisión del propietario (2026-12-12): «sigue con Haiku y mide también Sonnet como redactor».
Qué: createProvider con papel 'redactor' (mismo proveedor si LLM_REDACTOR_MODEL falta o es LLM_MODEL; Sonnet con sus
precios, sin tarifa larga ni advisor, mismo registro y tope); RunDeps.llmRedactor solo para la llamada del redactor;
chat y evaluador lo crean; la cota, los precios y la huella del evaluador usan los del redactor.
Prueba: tests del área 610/610 con Postgres real (sin escribir en llm_spend); huella y estimación sin redactor iguales a
las de main; tsc y eslint a 0; Stryker de los cuatro archivos ≥ 85 %.
