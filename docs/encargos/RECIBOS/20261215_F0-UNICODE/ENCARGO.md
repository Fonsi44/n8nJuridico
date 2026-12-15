# F0-UNICODE · Acreditar solo observaciones Unicode íntegras

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Alta en nueva rama desde `main` en `9b287fe` o posterior. Cierra **#0238 P3** de projectmem, recogida en `tmp_codex/mesa/hallazgos.md`. El cálculo por caso convierte strings de la traza a UTF-8. Node codifica los sustitutos UTF-16 aislados como U+FFFD y puede acreditar una cita distinta.

## Lo que hay que hacer

1. En selección, trozos, verificador y redactor, verifica que `cuerpo`, `prefijo` y `texto` estén formados por secuencias UTF-16 íntegras antes de convertirlos a bytes, medir posiciones o calcular huellas. Al retirar un prefijo de un texto que empieza por él, exige un límite íntegro entre ambos y un fragmento íntegro. Rechaza un prefijo de metadatos de partición presente y mal formado como dato que no acredita cobertura. Conserva comparación exacta de bytes, prefijo, intervalos y huellas.
2. Una observación presente con Unicode mal formado aporta cero cobertura por sí sola. Las observaciones válidas en la misma lista siguen contando. Conserva `no_observado` para datos ausentes incluso parcialmente y para partición indeterminada, el cero de una lista observada vacía y `no_alcanzada` donde proceda. Mantén orden, primera visita, cortes y #0218. Conserva U+FFFD literal y los pares astrales válidos, sin normalización ni reparación de strings.
3. Usa `validarReferencia` real con lectura inventada independiente para acreditar un cuerpo cuya cita tenga U+FFFD literal y un carácter astral. En la traza sustituye U+FFFD por separado por un sustituto alto o bajo aislado en cada uno de `cuerpo`, `prefijo` y `texto`. Para prefijo cubre tanto observación como la parte independiente, con huella e intervalos coherentes donde sea posible. Prueba un prefijo que acaba en el sustituto alto de un par que continúa en el texto. Haz pasar el texto por selección y trozos y por cada observación de supervivencia. Aísla las etapas de supervivencia con selección válida, para que un cero previo no oculte el defecto. Comprueba el control válido con U+FFFD literal y astral en cuerpo, texto y prefijo, el caso mixto con una evidencia válida, y los controles de ausencia. Usa posiciones UTF-8 exactas y pruebas sin datos reales.

## Comprobación previa

Ejecuté por tsx el validador real y `calcularRecuperacion` de `9b287fe` con una cita sintética que contiene U+FFFD literal y un astral. En la observación sustituí U+FFFD por U+D800 y por U+DC00. En ambos casos salieron `evidenceRecall5=1`, `trozos=1` y `supervivencia.redactor=1`. Reproduce ese rojo antes de corregir. Los tres valores deben ser cero si la observación está presente y es la única que podría acreditar el pasaje.

## Archivos que puedes tocar

- eval/recuperacion.ts
- tests/eval/recuperacion.test.ts

## Tests

Reutiliza el focal de RECUPERACIONC. Verificación con Postgres efímero. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/recuperacion.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/recuperacion.ts tmp_codex/focal.json
git diff --check
```

Si se agota la orden íntegra, divide toda la fuente en tramos y coteja inventario del instrumentador e informes por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador.

## Aceptación

El rojo observado pasa a verde. Ninguna observación mal formada acredita cobertura. Se preservan U+FFFD literal, astrales válidos y las distinciones de ausencia. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Solo dos archivos, datos sintéticos, cero red, gasto y medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
