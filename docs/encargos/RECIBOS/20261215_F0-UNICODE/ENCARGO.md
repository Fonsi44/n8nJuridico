# F0-UNICODE · Acreditar solo observaciones Unicode íntegras

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Dictamen 065955 y auxiliares en tmp_codex/mesa/coordinador. Las notas de diseño que se citen se encuentran en tmp_codex/mesa/encargos.

Alta en nueva rama desde `main` en `9b287fe` o posterior. Cierra **#0238 P3** de projectmem y las condiciones **#0244, #0245 y #0246 P3** del dictamen 065955 en el calculador. La limpieza de la prueba del lector corresponde a LECTORD. El cálculo por caso convierte strings de la traza a UTF-8. Node codifica los sustitutos UTF-16 aislados como U+FFFD y puede acreditar una cita distinta.

## Lo que hay que hacer

1. En selección, trozos, verificador y redactor, verifica que `cuerpo`, `prefijo` y `texto` estén formados por secuencias UTF-16 íntegras antes de convertirlos a bytes, medir posiciones o calcular huellas. Al retirar un prefijo de un texto que empieza por él, exige un límite íntegro entre ambos y un fragmento íntegro. Rechaza un prefijo de metadatos de partición presente y mal formado como dato que no acredita cobertura. Conserva comparación exacta de bytes, prefijo, intervalos y huellas.
2. Una observación presente con Unicode mal formado aporta cero cobertura por sí sola. Las observaciones válidas en la misma lista siguen contando. Conserva `no_observado` para datos ausentes incluso parcialmente y para partición indeterminada, el cero de una lista observada vacía y `no_alcanzada` donde proceda. Mantén orden, primera visita, cortes y #0218. Conserva U+FFFD literal y los pares astrales válidos, sin normalización ni reparación de strings.
3. Usa `validarReferencia` real con lectura inventada independiente para acreditar un cuerpo cuya cita tenga U+FFFD literal y un carácter astral. En la traza sustituye U+FFFD por separado por un sustituto alto o bajo aislado en cada uno de `cuerpo`, `prefijo` y `texto`. Para prefijo cubre tanto observación como la parte independiente, con huella e intervalos coherentes donde sea posible. Prueba un prefijo que acaba en el sustituto alto de un par que continúa en el texto. Haz pasar el texto por selección y trozos y por cada observación de supervivencia. Aísla las etapas de supervivencia con selección válida, para que un cero previo no oculte el defecto. Comprueba el control válido con U+FFFD literal y astral en cuerpo, texto y prefijo, el caso mixto con una evidencia válida, y los controles de ausencia. Usa posiciones UTF-8 exactas y pruebas sin datos reales.
4. **#0244.** Cuando se cotejan trozos, una fila de partición con identidad incompleta impide atribuirla y deja `trozos: 'no_observado'`, aunque exista una fila exacta completa. Prueba falta de norma, bloque, redacción o huella, y ambos órdenes. Conserva cero para lista vacía observada, rechazo de duplicados y control de otra identidad completa.
5. **#0245.** Comprueba correspondencia antes de usar la clase y dentro de la frontera controlada. Para un respondible exige una lista de pasajes no vacía. Rechaza forma o clase inválida como `invalido` de referencia, sin métricas ni clase ajena. Incluye getter de decisión que lanza con centinela, decisión fuera del conjunto, referencia ajena y lista vacía o ausente. Usa un motivo fijo y conserva la ruta válida con el validador real. Este control local no sustituye la acreditación independiente exigida en AGREGADOS.
6. **#0246.** Extiende la prueba #0218 a la víspera del cambio con `validarReferencia` real y un historial inventado que resuelva la redacción anterior para la fecha del hecho. Visitar esa redacción da grado 2, `ndcg10=1` y `todos10=true`. Visitar primero la futura da grado 1, `ndcg10=1/3` y `todos10=false`. Usa la misma referencia congelada para ambos recorridos y conserva los controles del día del cambio.
7. Coteja `recuperacionC-supervivientes.json` (14 Survived y 2 NoCoverage en C). Añade negativos para inicio no entero o negativo, truncado antes y después de la cita incluyendo el recorte de cada extremo, trozo nulo y tipos no cadena en cuerpo, texto y prefijo. Comprueba que ninguno acredita cobertura. Distingue los trozos con datos ausentes de los presentes erróneos.

## Comprobación previa

Ejecuté por tsx el validador real y `calcularRecuperacion` de `9b287fe` con una cita sintética que contiene U+FFFD literal y un astral. En la observación sustituí U+FFFD por U+D800 y por U+DC00. En ambos casos salieron `evidenceRecall5=1`, `trozos=1` y `supervivencia.redactor=1`. Reproduce ese rojo antes de corregir. Los tres valores deben ser cero si la observación está presente y es la única que podría acreditar el pasaje. En 9b287fe también reproduje por tsx una fila de partición sin identidad que deja `trozos=1`, una referencia sin pasajes que devuelve NaN con `todos10` y `completa` verdaderos, el escape del getter de decisión y la clase de una referencia ajena en el resultado.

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

El rojo observado pasa a verde. Ninguna observación mal formada acredita cobertura. Se preservan U+FFFD literal, astrales válidos y las distinciones de ausencia. Una partición sin identidad deja el estado sin observar cuando se cotejan trozos. Una referencia inválida no produce tasas ni difunde su clase. La víspera y el día del cambio acreditan la redacción correspondiente. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Solo dos archivos, datos sintéticos, cero red, gasto y medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
