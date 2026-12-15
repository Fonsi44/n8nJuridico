# F0-REFERENCIASC

## Skills usadas

- `superpowers:test-driven-development` para reproducir P2 y P3 por `validarReferencia` antes de editar el producto.
- `superpowers:verification-before-completion` para contrastar las comprobaciones finales con sus salidas y los informes de mutación.

## Bloqueado

Sin bloqueos pendientes.

## Cambiado

- `eval/referencias.ts` valida la funcionalidad de la tabla antes de seleccionar una fila y exige un límite Unicode tras la segunda etiqueta de cabecera.
- `tests/eval/referencias.test.ts` añade regresiones sintéticas de fechas con la misma redacción, permutaciones con soportes repetidos, identidades y multiplicidades distintas, decimales equivalentes, contradicciones fuera de las filas elegidas y cabeceras con y sin sangría.

## Encontrado

- En rojo, las dos fechas del dictamen admitían conclusiones opuestas al permutar los pasajes y sus anclas. También se aceptaba una contradicción en una fila que no se elegía. Las dos variantes de margen de «Fecha valorada por el tribunal.» fallaban con `parrafo`. El rojo dio 5 fallos y 42 pruebas aprobadas. El verde dio 47 de 47.
- La clave de la tabla conserva el multiconjunto de norma, bloque, redacción y disposición, y usa `null` como dato efectivo en `fechaHecho`. Para los demás campos emplea el texto exacto. Los valores se comparan con la equivalencia decimal existente. La selección y el cotejo posteriores conservan el orden y verifican los soportes, literales y anclas originales.
- La comprobación de cabecera ignora el margen para clasificar y conserva los bytes UTF-8 de las citas. Una letra, marca combinante, número o guion bajo continúa la segunda etiqueta. Los tabuladores siguen excluidos.
- El primer arranque de pnpm intentó descargar dependencias ausentes y la conexión al registro fue denegada. La copia local se recuperó del repositorio principal después de verificar la igualdad de los lockfiles. Se desactivó la reinstalación automática para las comprobaciones.
- El oráculo independiente completó las 516 combinaciones. Las pruebas nuevas usan únicamente datos inventados.

- Verificación de producto con Postgres Docker temporal en `127.0.0.1:5433` y `GIT_DIR=/nonexistent`. Pasaron typecheck, lint y 89 archivos de pruebas, con 2215 pruebas aprobadas y 3 omitidas. El detector encontró dos duplicados fuera del alcance del encargo.
- Se cotejaron los dos informes JSON completos con `Instrumenter.instrument()` sobre la fuente final y con los mismos ajustes. Coinciden la fuente y el multiconjunto de rutas, posiciones iniciales y finales, operadores y reemplazos. Se incluyeron los 65 mutantes multilínea, ninguno cruzó el corte y no hubo mutantes sin cobertura ni tiempos agotados.

| Tramo | Inventario | Errores de compilación | Muertos | Supervivientes | Puntuables | Puntuación |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–182 | 325 | 97 | 217 | 11 | 228 | 95,18 % |
| 183–332 | 285 | 81 | 192 | 12 | 204 | 94,12 % |
| Total | 610 | 178 | 409 | 23 | 432 | 94,68 % |

Informes conservados en `tmp_codex/Ctramo1.json` y `tmp_codex/Ctramo2.json`. Inventario en `tmp_codex/integraC.json` y cotejo en `tmp_codex/salidas/Ccotejo.txt`.

## Órdenes ejecutadas

```text
lecturas 0  AGENTS.md, docs/README.md, skills, contrato 825a3b3, dictamen D32, recibo B, regla y oráculo
memoria 0  cd /Users/fonsi/Documents/n8nJuridico && timeout 8 pjm search "F0-REFERENCIAS" (sin coincidencias)
entorno 0  test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local
Crojo 1  timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts (falló el acceso al registro)
lock 0  cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml
deps 0  timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
Coraculo 0 0s node tmp_codex/mesa/coordinador/regla-referencias.cjs
Crojo2 1 4s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
Cverde 0 2s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
Cfocal 0 0s node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/referencias.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
Cinventario 0 1s node tmp_codex/instrumentarC.mjs
Cmut1 0 155s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-182 tmp_codex/focal.json
Ccopia1 0 1s cp reports/mutation/mutation.json tmp_codex/Ctramo1.json
Cmut2 0 121s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:183-332 tmp_codex/focal.json
Ccopia2 0 0s cp reports/mutation/mutation.json tmp_codex/Ctramo2.json
Ccotejo 0 0s node tmp_codex/cotejarC.mjs
Cverificar 0 23s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
Cdiff 0 0s git diff --check
Ccached 0 1s git diff --cached --check
```

Salidas en `tmp_codex/salidas/`. Las comprobaciones usaron `TMPDIR="$PWD/tmp_codex"`, `GITHUB_ACTIONS=false`, `N8N_LIVE=0`, la cola de trabajo del worktree y la verificación automática de dependencias de pnpm desactivada.

Siguiente paso: auditar F0-REFERENCIASC y sus informes antes de integrar.
