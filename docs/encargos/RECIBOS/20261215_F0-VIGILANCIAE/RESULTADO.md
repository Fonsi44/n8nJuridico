# F0-VIGILANCIAE

## Skills usadas

- `superpowers:test-driven-development`. Reproducción de los fallos de D32 con dos vigilancias y transportes sintéticos antes de cambiar el producto.
- `superpowers:verification-before-completion`. Comprobación focal y general con Postgres efímero, oráculo, diffs e inventario de mutación.

## Bloqueado

Todas las comprobaciones solicitadas se completaron. La primera ejecución de pnpm descargó dependencias del registro npm al preparar el worktree. El código de evaluación y sus verificaciones usaron transportes sintéticos. No hubo llamadas a BOE ni Anthropic, coste de proveedor ni medición.

## Cambiado

- `eval/run.ts`. El historial identifica la vigilancia. La medición delimita la etapa de la ejecución y cada intento mantiene su propio estado transitorio. Los cortes de validación y réplica se construyen desde el estado HTTP.
- `tests/eval/run.test.ts`. Matrices de identidad y 403/429 envueltos, contraste con 503 propio, conservación de consultas y causa técnica, y barreras para consultas concurrentes y tardías.

## Encontrado

- La primera prueba en rojo registró 16 fallos. El 503 y el fallo de transporte de B activaban reintentos de A. El 403 y el 429 de B adquirían el id de A. Los seis cortes envueltos publicaban el texto centinela. La comprobación ampliada reprodujo un fallo adicional cuando el 503 de B se propagaba por la validación de A.
- Se mantuvo la ruta compatible para los dobles que solo exponen el array. Los diagnósticos ajenos al corte conservan su tratamiento anterior. Una consulta tardía conserva el historial global de la vigilancia. Si su intento ya terminó, su bloqueo no adquiere el id ni los tiempos del intento siguiente.
- El primer verde aisló una aserción equivocada sobre el contador de reintentos de la validación. El total de validación y réplica se comprueba en el resumen. La primera verificación general detectó una ampliación de tipo en la matriz del test y se corrigió.
- Oráculo de mesa con 27 ventanas, 280 intercalados y 48 combinaciones de identidad y corte. Focal final con 135 pruebas. La verificación general pasó 2205 pruebas en 88 archivos y omitió 4. También pasaron TypeScript, lint, cobertura y duplicados. Se usó el envoltorio normal de Postgres y `GIT_DIR=/nonexistent`. La guarda confirmó la ausencia de los dos archivos `.env.local`.
- El índice inicial ya contenía el trabajo acumulado de D en los dos archivos. E quedó en el árbol de trabajo. Se consultó projectmem en solo lectura desde el repositorio principal. No se modificó la configuración de pnpm ni las variables de la cola.

## Órdenes ejecutadas

```text
rojo rc=1 29s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
oraculo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
rojo-ampliado rc=1 8s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
verde rc=1 7s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
verde-final rc=0 9s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
general rc=2 4s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
inventario rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/instrumentar-e.mjs
diff rc=0 0s git diff --check
indice rc=0 0s git diff --cached --check
estado rc=0 0s git status --short
general-final rc=0 27s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
pjm-brief rc=0 2s timeout -k 8 280 sh -c cd /Users/fonsi/Documents/n8nJuridico && pjm brief
pjm-224 rc=0 1s timeout -k 8 280 sh -c cd /Users/fonsi/Documents/n8nJuridico && pjm search "#0224"
pjm-225 rc=0 0s timeout -k 8 280 sh -c cd /Users/fonsi/Documents/n8nJuridico && pjm search "#0225"
pjm-precheck rc=0 0s timeout -k 8 280 sh -c cd /Users/fonsi/Documents/n8nJuridico && pjm precheck eval/run.ts
focal-final rc=0 21s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
artefactos rc=0 0s mv coverage tsconfig.tsbuildinfo tmp_codex/salidas/vigilanciae/
run-1-314 rc=0 279s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-314 --timeoutMS 30000
run-315-432 rc=1 128s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:315-432 --timeoutMS 30000
run-433-570 rc=0 124s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:433-570 --timeoutMS 30000
run-571-732 rc=0 171s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:571-732 --timeoutMS 30000
oraculo-final rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
run-733-896 rc=0 113s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:733-896 --timeoutMS 30000
cotejo-e rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent python3 tmp_codex/cotejar-e.py 1-314 315-432 433-570 571-732 733-896
diff-final rc=0 0s git diff --check
indice-final rc=0 0s git diff --cached --check
estado-final rc=0 0s git status --short
```

Los informes completos y el inventario están en `tmp_codex/salidas/vigilanciae/`. El cotejo compara ruta, posiciones inicial y final, operador, reemplazo y multiplicidad. El tramo 315–432 devolvió código 1 por su puntuación local y dejó un informe completo. Los agotamientos de Vitest y Stryker permanecen en el denominador y se excluyen del numerador.

```text
1-314 372 {'Killed': 218, 'CompileError': 133, 'Survived': 18, 'NoCoverage': 3} Killed por tiempo agotado 0
315-432 159 {'CompileError': 55, 'Killed': 88, 'Survived': 16} Killed por tiempo agotado 4
  Descuentos por id local: 64, 66, 96, 98
433-570 162 {'CompileError': 73, 'Killed': 78, 'Survived': 10, 'NoCoverage': 1} Killed por tiempo agotado 0
571-732 265 {'CompileError': 122, 'Killed': 127, 'Survived': 13, 'NoCoverage': 2, 'Timeout': 1} Killed por tiempo agotado 0
733-896 222 {'CompileError': 65, 'Killed': 135, 'Survived': 19, 'Timeout': 3} Killed por tiempo agotado 0
inventario 1180 multilínea 182
observados 1180 faltan 0 sobran 0 {'Killed': 646, 'CompileError': 448, 'Survived': 76, 'NoCoverage': 6, 'Timeout': 4}
agotados sin acreditar 8
estricto 642/732 = 87.705%
```

Siguiente paso: Auditar E sobre el índice acumulado de D antes de integrar.
