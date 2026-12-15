# F0-VIGILANCIAD

## Skills usadas

- `superpowers:test-driven-development`. Reproducción del P3 de D32 con el transporte de la vigilancia real, barreras para controlar las consultas concurrentes y verificación del cambio.
- `superpowers:verification-before-completion`. Comprobación focal y general con Postgres efímero, oráculo, diffs e inventario de mutación.

## Bloqueado

Ninguno.

## Cambiado

- `eval/run.ts`. Un ámbito asíncrono por validación común y por réplica de cada ejecución registra los intentos propios y atribuye el corte a su caso causante. El historial y el bloqueo 403/429 siguen siendo globales. Los dobles de array conservan los cortes por índice de C.
- `tests/eval/run.test.ts`. Prueba 403/429 externos y propios, dos ejecuciones con los mismos casos y reloj, consultas exitosas intercaladas, consultas fallidas de validación, argumentos de los dobles y claves del informe publicado.
- `tmp_codex/RESULTADO.md`. Recibo del encargo.

## Encontrado

- El rojo ampliado produjo cinco fallos esperados. Los dos informes con corte externo heredaban una consulta. Los dos recorridos con el mismo identificador se adjudicaban el corte ajeno. Las ventanas de las consultas exitosas mezclaban la actividad de ambos recorridos y del llamador externo.
- El primer verde aisló un error de la propia aserción sobre las claves publicadas. Se corrigió la lista con el esquema observado en C. La primera verificación general detectó complejidad 14 en la validación. Se movió la comprobación de corte a la lectura con reintento.
- Una vigilancia ya bloqueada sigue cortando sin validar y sin atribuir actividad previa. Las consultas globales permanecen en origen y el informe toma su copia antes de publicarse. Se conservó #0192.
- El índice inicial ya contenía el trabajo acumulado de C en los dos archivos. El trabajo de D quedó en el árbol de trabajo. Se usaron `GITHUB_ACTIONS=false`, `N8N_LIVE=0`, `TMPDIR="$PWD/tmp_codex"` y la cola habitual de este worktree sin fijar titular ni procesos. La guarda de ambos `.env.local` pasó en las órdenes del envoltorio.
- Se consultó projectmem en solo lectura desde el repositorio principal. La búsqueda combinada no devolvió coincidencias. El precheck de `eval/run.ts` listó advertencias registradas ajenas a este cambio.

- El oráculo pasó 27 ventanas y 280 intercalados. Pasaron 115 pruebas focales. La verificación general pasó 2185 pruebas en 88 archivos y omitió 4.
- La primera tanda de mutación se archivó como preliminar. Se ejecutó sobre la fuente anterior a la corrección de lint. El cotejo preliminar no tenía informes completos.
- El tramo 291–408 devolvió código 1 por quedar bajo su umbral local y produjo un informe completo.
- El cotejo final compara ruta, posiciones inicial y final, operador, reemplazo y multiplicidad por tramo y en total. El inventario y los informes completos están en `tmp_codex/salidas/vigilanciad/`.
- Resultado estricto **639/732 = 87.295 %**. Los 9 agotamientos permanecen entre los puntuables y quedan fuera de las muertes acreditadas. Los errores de compilación quedan fuera de los puntuables.

## Órdenes ejecutadas


```text
d-rojo rc=1 8s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
d-rojo-completo rc=1 10s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
d-verde rc=1 11s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
d-oraculo rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
d-focal rc=0 9s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
d-inventario rc=0 1s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/instrumentar-d.mjs
d-general rc=1 7s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
d-pjm-brief rc=0 2s timeout -k 8 280 pjm brief
d-pjm-search rc=0 0s timeout -k 8 280 pjm search D32 vigilancia BOE atribución #0192
d-pjm-precheck rc=0 0s timeout -k 8 280 pjm precheck eval/run.ts
d-lint rc=1 3s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm lint
d-lint-2 rc=0 14s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm lint
d-diff rc=0 0s git diff --check
d-indice rc=0 0s git diff --cached --check
d-estado rc=0 0s git status --short
d-run-1-290 rc=0 146s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-290 --timeoutMS 30000
d-cotejo rc=1 0s timeout -k 8 280 env GIT_DIR=/nonexistent python3 tmp_codex/cotejar-d.py 1-290 291-404 405-548 549-711 712-874
d-inventario-final rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/instrumentar-d.mjs
d-focal-final rc=0 7s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
d-general-final rc=0 16s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
d-run-1-290 rc=0 131s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-290 --timeoutMS 30000
d-run-291-408 rc=1 77s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:291-408 --timeoutMS 30000
d-run-409-546 rc=0 78s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:409-546 --timeoutMS 30000
d-run-547-709 rc=0 123s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:547-709 --timeoutMS 30000
d-run-710-872 rc=0 176s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:710-872 --timeoutMS 30000
d-cotejo-final rc=0 0s timeout -k 8 280 env GIT_DIR=/nonexistent python3 tmp_codex/cotejar-d.py 1-290 291-408 409-546 547-709 710-872
d-artefactos rc=0 0s mv coverage tsconfig.tsbuildinfo tmp_codex/salidas/vigilanciad/
d-diff-final rc=0 0s git diff --check
d-indice-final rc=0 0s git diff --cached --check
d-estado-final rc=0 0s git status --short
```

```text
1-290 352 {'Killed': 209, 'CompileError': 123, 'Survived': 17, 'NoCoverage': 3} Killed por tiempo agotado 0
291-408 158 {'CompileError': 54, 'Killed': 87, 'Survived': 17} Killed por tiempo agotado 4
409-546 164 {'CompileError': 73, 'Killed': 81, 'Survived': 9, 'NoCoverage': 1} Killed por tiempo agotado 1
547-709 272 {'CompileError': 121, 'Killed': 132, 'Survived': 16, 'NoCoverage': 2, 'Timeout': 1} Killed por tiempo agotado 0
710-872 222 {'CompileError': 65, 'Killed': 135, 'Survived': 19, 'Timeout': 3} Killed por tiempo agotado 0
inventario 1168 multilínea 183
observados 1168 faltan 0 sobran 0 {'Killed': 644, 'CompileError': 436, 'Survived': 78, 'NoCoverage': 6, 'Timeout': 4}
agotados sin acreditar 9
estricto 639/732 = 87.295%
```

Siguiente paso: auditar el encargo y cotejar el índice acumulado antes de integrar.
