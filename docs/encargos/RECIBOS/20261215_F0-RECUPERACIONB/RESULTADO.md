# F0-RECUPERACIONB

## Skills usadas

- `superpowers:test-driven-development` para reproducir los dos P2 de D32 sobre A antes de modificar el cálculo y comprobar las regresiones en verde.
- `superpowers:verification-before-completion` para registrar las comprobaciones, sus códigos de salida y el estado de la puerta de mutación.
- `cierre-de-sesion` en modalidad Codex para preparar este recibo y ejecutar el lint del conocimiento.

## Bloqueado

- La focal mediante el envoltorio, la verificación completa y la mutación devolvieron 1. El gestor normal falló con `EPERM` al crear el temporal del ticket en `/Users/fonsi/.cache/n8njuridico/pesado/`. Se conservó su configuración.
- Stryker quedó bloqueado antes de instrumentar. Quedan pendientes el inventario, el cotejo, los recuentos de mutantes y el umbral del 85 %. Partir la mutación requiere la misma cola, que tampoco llegó a admitir el trabajo.

## Cambiado

- `eval/recuperacion.ts` incorpora la partición observada por norma, bloque, versión y huella del cuerpo. Coteja la parte por posición e intervalo real en bytes, prefijo y SHA-256, y reutiliza el cotejo del pasaje de A.
- `tests/eval/recuperacion.test.ts` conserva los controles de A y cubre los dos P2, los cruces de identidad, las ausencias parciales, UTF-8, los aciertos repetidos, la privacidad y #0218 con dos versiones sintéticas.

## Encontrado

- Sobre A, la parte 999 dio 1 y el acierto sin SHA-256 dio 0. La primera corrida pura dio los dos fallos esperados y 15 pruebas aprobadas. La corrida ampliada sobre A dio 5 fallos esperados y 16 aprobadas, incluida #0218. La fuente final dio 22 aprobadas en la focal pura con `GIT_DIR=/nonexistent`.
- Una posición por parte en el array representa el orden íntegro de la partición. Una posición fuera de su longitud aporta cero y una entrada vacía en una posición existente significa que faltan sus metadatos. Los datos ausentes de un acierto mantienen la métrica en `no_observado` incluso si hay otro acierto exacto. Una lista observada de aciertos vacía aporta cero.
- #0218 valida una sola referencia con el lector sintético. Reutiliza el objeto congelado recursivamente en ambas llamadas y coteja su contenido después de cada una. Cambiar solo la visita exacta por la anterior del mismo bloque reduce nDCG@10 de 1 a 1/3 y hace que `todos10` pase de verdadero a falso.
- Las dos altas del acumulado de A ya estaban en el índice al empezar. Los cambios de B quedan en el árbol de trabajo sobre esos dos archivos. Las comprobaciones de diferencias dieron 0 para el índice y para el árbol de trabajo.

## Órdenes ejecutadas

- `ctx_resume`, `ctx_batch`, `ctx_execute`, consultas con `cat`, `rg`, `sed`, `ls`, `command -v timeout` y `git status --short` — 0 en las consultas de contenido, ubicación y estado. Un sondeo de una ruta anterior de la guía de Vitest se corrigió leyendo la guía instalada en `node_modules/next/dist/docs/app/guides/testing/vitest.md`.
- `cd /Users/fonsi/Documents/n8nJuridico && pjm brief && pjm precheck eval/recuperacion.ts && pjm precheck tests/eval/recuperacion.test.ts` — 0, sin avisos de precheck.
- `export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0` — 0. Se usó `pnpm_config_verify_deps_before_run=false` para las órdenes pnpm con las dependencias ya instaladas.
- `test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local` — 0 antes de invocar el envoltorio en rojo y en verde.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/recuperacion.test.ts` — 1 en ambos intentos por `EPERM`. Salidas `b-rojo.txt` y `b-verde.txt`.
- `timeout -k 8 280 env GIT_DIR=/nonexistent node_modules/.bin/vitest run tests/eval/recuperacion.test.ts` — 1 con dos fallos esperados, 1 con cinco fallos esperados en la ampliación y 0 en verde con 21 y luego 22 aprobadas. Salidas `b-rojo-puro.txt`, `b-rojo-ampliado.txt` y `b-verde-puro.txt`.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` — 1 por `EPERM`. Salida `b-verificar.txt`.
- `node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/recuperacion.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'` — 0.
- `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/recuperacion.ts tmp_codex/focal.json` — 1 por `EPERM`. Salida `b-mutar.txt`.
- `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm typecheck` — 0. Salida `b-typecheck.txt`.
- `timeout -k 8 280 env GIT_DIR=/nonexistent node_modules/.bin/eslint eval/recuperacion.ts tests/eval/recuperacion.test.ts` — 0. Salida `b-eslint.txt`.
- `timeout -k 8 280 env GIT_DIR=/nonexistent node herramientas/saber.mjs lint` — 1, el lint documental necesita Git. `timeout -k 8 280 node herramientas/saber.mjs lint` — 0, 28 páginas, avisos de topes 40/40 en CLAUDE.md y 30/30 en docs/DECISIONES.md. Salidas `b-saber.txt` y `b-saber-normal.txt`.
- `git diff --check`, `git diff --cached --check`, `git status --short` y `git diff --stat HEAD` — 0. Los logs se conservan en `tmp_codex/salidas/`.

Siguiente paso: ejecutar la verificación completa y la mutación focal con el gestor normal cuando pueda crear tickets y, si hacen falta tramos, cotejarlos con el inventario íntegro antes de auditar.
