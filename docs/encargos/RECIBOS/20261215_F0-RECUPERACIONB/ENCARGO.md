# F0-RECUPERACIONB · Acreditar la parte observada de cada trozo
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-RECUPERACION.resultado.md y F0-RECUPERACION.d32.md. Las dos repeticiones de mutación íntegra de A agotaron el plazo con la cola compartida. Puedes empezar directamente por tramos completos con el cotejo indicado abajo.

Sobre el índice acumulado de F0-RECUPERACION A. Cierra los dos P2 de medición de F0-RECUPERACION.d32.md en F0-BATERIAS e incorpora la regresión #0218. Rige `docs/evidencia/2026-12-15-baterias-recuperacion.md`. Lee el RESULTADO de A. Solo cálculo y pruebas inventadas.

## Lo que hay que hacer

1. Añade a la traza de eval la partición observada, independiente de los aciertos y de la referencia. Para cada identidad de norma, bloque y versión con huella de cuerpo, conserva las partes en orden. `parte` empieza en 1 según `src/indice/trozos.ts:215`. Contrasta el acierto con su entrada en esa posición, incluidos desplazamiento e intervalo real en bytes del cuerpo, prefijo y SHA-256 del texto prefijado. Exige también coherencia con el texto, el cuerpo y el pasaje del cálculo de A. Una posición positiva inexistente, una parte ajena o una parte presente con valores incoherentes no acredita nada. No derives la partición ni su orden desde los resultados ni unas trozos para acreditar un pasaje.
2. Una lista observada vacía da cero. Si falta la observación de aciertos o, para cualquiera de los aciertos observados, faltan metadatos de trozo o de su partición, devuelve `no_observado` para trozos, incluso junto a otro acierto completo. Una partición declarada completa sin la posición pedida es un dato presente que no acredita. No descartes silenciosamente registros incompletos antes de distinguir ausencia y error. Conserva las demás métricas, estados y diagnósticos seguros de A.
3. Para #0218 obtén una referencia sintética con `validarReferencia` real y un lector inventado con versiones. Pasa exactamente la misma referencia validada a `calcularRecuperacion` con dos trazas que cambian solo la visita exacta por la anterior del mismo bloque. Para un solo bloque requerido y una sola visita, comprueba grado 2 frente a grado 1 mediante nDCG@10 de 1 frente a 1/3 y la pérdida de cobertura completa del artículo. Comprueba que ninguna llamada modifica el objeto de referencia ni sus campos anidados. Conserva el control de primera visita y evita dobles de buscador.

## Comprobación previa

Reproducido con tsx y las declaraciones sintéticas de la prueba de A. `medir({ trozos: [{ ...exacto, parte: 999 }] }).trozos` devuelve 1 y, al omitir `sha256` del trozo exacto, devuelve 0. La lista vacía devuelve 0. Traslada las dos primeras comprobaciones a TDD con partición independiente que solo contiene la parte 1. Espera respectivamente 0 y `no_observado`.

## Archivos que puedes tocar

- `eval/recuperacion.ts`
- `tests/eval/recuperacion.test.ts`

## Tests

Conserva las pruebas de A. Varía posición, norma, bloque, versión, huella de cuerpo, huella de trozo, prefijo e intervalo de cada parte, con controles exactos y cruces entre bloques y versiones. Cubre aciertos repetidos sin doble conteo, pasajes repartidos entre partes, bytes UTF-8 frente a caracteres y datos parcialmente ausentes en ambos lados, también junto a un acierto exacto. Prueba que no se filtran texto, fragmentos ni huellas de la partición en resultados o errores. Pruebas focales puras con trazas inventadas.

Una orden cada vez y de hasta cinco minutos. Verificación y mutación mediante el envoltorio con Postgres efímero. Mantén el gestor normal, sin definir `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` ni `N8N_PESADO_PROCESOS`. Si da EPERM, consigna el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/recuperacion.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/recuperacion.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/recuperacion.ts tmp_codex/focal.json
git diff --check
git diff --cached --check
```

Si la cola impide completar la mutación íntegra dentro del plazo, conserva los informes y usa tramos completos con el mismo focal y el gestor normal. Coteja el inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Conserva la puerta vigente.

## Aceptación

Las dos regresiones dan rojo en A y verde con la corrección. La prueba #0218 verifica la pérdida real de grado manteniendo la referencia. Solo los dos archivos del acumulado. Sin adaptador, captura, agregación, datos reales o privados, medición, API ni commits. RESULTADO con órdenes, estados y recuentos.

No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
