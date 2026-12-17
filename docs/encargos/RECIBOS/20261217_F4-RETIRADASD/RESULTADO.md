# F4-RETIRADASD · Resultado

## Skills usadas

- superpowers:test-driven-development para reproducir los dos defectos de C, probar la reapertura y refactorizar las validaciones con la focal verde.
- superpowers:verification-before-completion para contrastar las salidas, el inventario de mutación y los diffs.

## Bloqueado

Nada pendiente. El permiso denegado en context-mode se resolvió en la terminal ordinaria con la misma cola.

## Cambiado

- src/pipeline/retiradas.ts conserva la factoría de C y valida longitud, motivo, cantidad y suma antes de publicar. Descarta el ciclo si el dato es inválido.
- src/pipeline/run.ts conserva íntegro C, con apertura pública del canal interno, toma por intento y atribución por identidad.
- tests/pipeline/retiradas.test.ts conserva C y añade 42 casos de entradas ajenas al contrato, espías, límites y reutilización del emisor.
- tests/pipeline/run.test.ts conserva íntegra la integración real de C y los umbrales 0,49 y 0,5.
- tmp_codex/RESULTADO.md recoge decisiones y comprobaciones.

## Encontrado

- El índice inicial ya contenía exactamente los cuatro archivos del diff C. SHA-256 del recibo y de git diff --cached idénticos, d786f48a0761e1b19b1781bf0644af35c2f14e3e2e2a8da2fc15bba588e15639. La comprobación inversa confirmó compatibilidad. Dejé el índice como estaba.
- La revisión de METAPRUEBAS se encuentra en 20261217_F4-METAPRUEBAS, en lugar de la ruta 20261216 indicada. Consulté esa revisión, las lecturas del encargo, la guía local de Vitest y el recibo, dictamen, regla y sonda de C del principal.
- La sonda se reproduce en la factoría aislada. Al eliminar la conversión desaparece también el cierre que ejecutaba valueOf. Por eso un dato inválido consume la apertura y libera el emisor, incluso antes de un cierre explícito. Las colisiones conservan el comportamiento de C. La longitud admite hasta 2 ** 32 − 1. Para cantidad se aplica el límite de entero seguro y se protege también la suma. Solo se aceptan las siete claves propias antes de incorporar implicacion.
- No se infieren causas de las 49 abstenciones, cortes ni atribuciones por sitio o modelo. Sin ensayos, API, red, credenciales ni instalación. Sin cambios en eval ni en la respuesta pública. Ninguna prueba nueva abre Pg directamente.

## Órdenes ejecutadas

En cada shell se desactivó la red de Corepack, npm y pnpm, con GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR dentro de tmp_codex. Ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0. Terminal ordinaria tras el fallo del socket en context-mode, con la cola heredada y el verificador de producto para Pg. Salidas en tmp_codex/salidas.

- mkdir -p, git status --short, git diff --stat, shasum -a 256 del parche e índice, git apply --stat y git apply -R --check del recibo, rc 0. Lecturas y resúmenes locales con context-mode, grep, sed, tail, head, find, cat y python3, rc 0 salvo wc de la revisión ausente, rc 1. En el principal pjm brief, pjm search "F4-RETIRADAS" y pjm precheck src/pipeline/retiradas.ts, rc 0.
- Ediciones locales con cat, sed, mv y python3, rc 0. Sonda con node y typescript.transpileModule en memoria, C rc 0 con una conversión, un acceso y retención. Primer ajuste rc 1, cero conversiones y accesos pero la segunda toma quedó sin abrir. Tras consumir la apertura inválida y tras refactorizar, rc 0 en ambas ejecuciones, cero conversiones, cero accesos y retiene false.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/pipeline/retiradas.test.ts` en cada focal. rojo rc 1 en 0 s por permiso del socket de Docker. rojo2 rc 1 en 12 s con 40 fallos y 195 aciertos por conversiones, lecturas y publicación indebidas. verde rc 0 en 9 s con 235/235. rojo3 rc 1 en 11 s con 40 fallos y 197 aciertos por la segunda toma ausente. verde2 rc 0 en 9 s y verde3 rc 0 en 12 s, ambas 237/237.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` rc 1 en 54 s por complejidad 13 de 10 en auditoria. Extraje dos validadores puros. Repetición verificar2 rc 0 en 135 s, tipos, lint, cobertura y duplicación dentro de límites, 94 archivos, 3699 pruebas superadas y 4 omitidas.
- git diff --check y git diff --cached --check preliminares, rc 0.

### Mutación por tramos

Cada tramo usa `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate` seguido de la fuente o rango indicado. El neto mantiene los agotamientos en el denominador y excluye del numerador los Killed debidos solo al reloj.
- Inventario completo con timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module -e con Instrumenter 10.1.1 local sin exclusiones, rc 0 en 135 s. 116 apariciones en retiradas y 465 en run.
- src/pipeline/retiradas.ts, líneas 1–126, ret rc 0 en 101 s. Copia del JSON y cotejo con python3 rc 0. Coinciden las 116 apariciones, 52 CompileError y 64 Killed con motivo, sin agotamientos. Neto 64/64 (100 %).
- src/pipeline/run.ts:1-200, run1 rc 0 en 253 s. Copia y cotejo rc 0. 191 apariciones, 57 CompileError, 121 Killed, 2 Timeout y 11 Survived. Neto 121/134 (90,30 %). El bloque de 190:64 a 201:2 cruza el corte y requiere comenzar de nuevo en 190.
- src/pipeline/run.ts:190-293, run2 rc 0 en 161 s. Copia y cotejo rc 0. 123 apariciones, 57 CompileError, 65 Killed y 1 Survived. Solape exacto de 21 apariciones, acumulado único 293/465, neto 177/190 (93,16 %). El inventario permite subdividir en 347–348 sin cruzar mutantes.
- src/pipeline/run.ts:294-347, run3 rc 0 en 134 s. Copia y cotejo rc 0. 89 apariciones, 42 CompileError, 45 Killed y 2 Survived. Acumulado 382/465, neto 222/237 (93,67 %).
- src/pipeline/run.ts:348-416, run4 rc 0 en 140 s. Copia y cotejo rc 0. 83 apariciones, 50 CompileError, 32 Killed y 1 Survived.
- Cotejo final con python3, rc 0. Los JSON conservados coinciden con el texto fuente local. Normalicé a base uno el inicio y fin por línea y columna y comparé los multiconjuntos por posición, operador y reemplazo, respetando la multiplicidad. La unión cubre las 416 líneas de run y las 126 de retiradas, sin huecos ni excesos. En run se computan una vez las 21 apariciones repetidas. De las 465 únicas, 195 CompileError, 254 Killed, 14 Survived y 2 Timeout. Neto 254/(465 − 195) = 254/270 (94,07 %).
- Revisé statusReason, killedBy y duración de los informes con python3 y grep, rc 0. Los dos Timeout de run1, línea 116, alcanzaron el límite de ejecuciones y solo cuentan en el denominador. No encontré Killed solo por agotamiento de Vitest. Los tres de más de 35 s en las líneas 57–59 registraron fallos de aserción. El cálculo excluye los CompileError de ambas fuentes y se limita a estas pruebas y a los motivos que registró Stryker.
- git diff --check, git diff --cached --check, git diff HEAD --check, git status --short y repetición de la huella SHA-256 del índice, rc 0 cada uno. Escrituras y actualizaciones del recibo con cat y python3, rc 0.

Siguiente paso: auditar el diff acumulado frente a HEAD y dejar la conexión con el informe para F4-UNION.
