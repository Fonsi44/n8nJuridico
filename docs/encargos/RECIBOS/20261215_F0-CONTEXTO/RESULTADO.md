# F0-CONTEXTO · #0191

## Skills usadas

- `superpowers:test-driven-development`: añadí las dos reproducciones y las propiedades antes de editar el reconocedor. La prueba focal registró el rojo esperado y pasó tras el cambio mínimo.
- `superpowers:verification-before-completion`: ejecuté la prueba focal, el oráculo, la verificación de producto y las comprobaciones del diff con las salidas guardadas. Cotejé los seis informes de mutación con el inventario íntegro.

## Bloqueado

Ninguno. La ejecución monolítica agotó el límite de 280 s. La instrumentación directa de Stryker autorizada por coordinación produjo el inventario íntegro.

## Cambiado

- `src/pipeline/plan.ts`: el contexto temporal conserva locuciones completas y admite `año` y `ejercicio` con `de/del` opcionales.
- `tests/pipeline/plan.test.ts`: fija las dos regresiones y comprueba cada marcador, límites de palabra, separación, fechas independientes, turnos y tarifas.

## Encontrado

- Con la propuesta 2018-01-01 y hoy 2026-12-14, las dos consultas de #0191 devolvían hoy. El rojo dio 14 fallos por la misma pérdida de contexto y 135 pruebas pasaron. El verde dio 149/149. Las propiedades de A a D siguen en la suite.
- Se conservaron los ocho marcadores simples, las cuatro formas de año o ejercicio con preposición y las ocho locuciones del oráculo. Se mantuvo la regla de las alternativas con unidad compartida y de los indicios cuantitativos.
- El oráculo pasó 2408/2408. La verificación de producto pasó 2192 pruebas en 88 archivos, con 3 omitidas, y reportó 100 % de cobertura de `plan.ts`. El envoltorio creó su base temporal en 127.0.0.1:5433. Los tests se ejecutaron con `GIT_DIR=/nonexistent`.
- El sondeo de #0186 confirmó que «3000 €/mensual» devuelve null y «3000 € /mensual» devuelve hoy. Esa incidencia queda abierta.
- El worktree carecía de dependencias. Cotejé los dos manifiestos con el repositorio principal y copié sus dependencias ignoradas al worktree. Para mutación recuperé la configuración focal del cotejo de D y actualicé el listado de tests TypeScript para excluir también `tests/server/chat-route.test.ts`. La prueba seca del primer tramo ejecutó las 149 pruebas focales.

- Los seis tramos completos suman **290 muertos de 300 puntuables (96,67 %)**. Hubo 9 supervivientes, 1 error de ejecución incluido en el denominador, 36 errores de compilación excluidos y 0 tiempos agotados en los tramos. El tramo 1 devolvió código 1 por quedar bajo el umbral individual y emitió su informe completo.
- El inventario monolítico se descartó al vencer el plazo. La primera comparación de la instrumentación directa detectó que las posiciones internas usan base cero. Apliqué la conversión a base uno de Stryker y confirmé la identidad de la fuente y el multiconjunto de 336 mutantes, incluidos 17 multilínea, por ruta, posición inicial y final, mutador y sustitución.

| Tramo | Total | Muertos | Supervivientes | Errores de compilación | Errores de ejecución |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1–50 | 36 | 15 | 8 | 12 | 1 |
| 51 | 68 | 67 | 1 | 0 | 0 |
| 52–58 | 85 | 84 | 0 | 1 | 0 |
| 59–91 | 54 | 39 | 0 | 15 | 0 |
| 92–101 | 70 | 69 | 0 | 1 | 0 |
| 102–115 | 23 | 16 | 0 | 7 | 0 |

## Órdenes ejecutadas

Las salidas y los informes están en `tmp_codex/salidas/`. Las duraciones se redondean a segundos.

- Consultas locales y de skills por context-mode, lectura de antecedentes y guía de Vitest de Next, cotejo con `cmp` de `package.json` y `pnpm-lock.yaml`, copia y ajuste de `focal.json`, comprobación de ausencia de los dos `.env.local`, edición de la prueba y del reconocedor, y conservación de los seis informes. Código 0 en las operaciones aplicadas, sin cronometraje individual.
- La primera consulta de archivos confirmó la ausencia de `node_modules` (código 2 de `ls`). La salida del primer cotejo era extensa, quedó en `salidas/cotejo_base_cero.txt` y se excluyó de la aceptación.

```text
dependencias rc=0 19s timeout -k 8 280 cp -cR /Users/fonsi/Documents/n8nJuridico/node_modules node_modules
rojo rc=1 21s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
verde rc=0 3s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
oraculo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
verificar rc=0 59s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
diff rc=0 0s git diff --check
cached rc=0 0s git diff --cached --check
frontera0186 rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/frontera-0186.cjs
parte1 rc=1 49s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:1-50 tmp_codex/focal.json
parte2 rc=0 120s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:51-51 tmp_codex/focal.json
parte3 rc=0 37s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:52-58 tmp_codex/focal.json
parte4 rc=0 27s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:59-91 tmp_codex/focal.json
parte5 rc=0 34s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:92-101 tmp_codex/focal.json
parte6 rc=0 22s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:102-115 tmp_codex/focal.json
completa rc=124 280s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --testFiles tests/pipeline/plan.test.ts --timeoutMS 10000
inventario rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/inventario.mjs
cotejo rc=1 0s timeout -k 8 280 python3 tmp_codex/cotejar.py
inventario_normalizado rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/inventario.mjs
cotejo_normalizado rc=0 0s timeout -k 8 280 python3 tmp_codex/cotejar.py
estado rc=0 0s git status --short
```

Siguiente paso: auditar e integrar #0191.
