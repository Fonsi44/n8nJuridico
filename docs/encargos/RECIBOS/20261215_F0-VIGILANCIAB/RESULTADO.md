# F0-VIGILANCIAB · #0192

## Skills usadas

- `superpowers:test-driven-development`. Ampliación del control previo de búsqueda, reproducción en rojo en la ruta habitual y verificación del arreglo.
- `superpowers:verification-before-completion`. Pruebas con Postgres efímero, comprobación general, diffs y cotejo de los cinco tramos.
- `cierre-de-sesion`. Registro del encargo y de las órdenes en este recibo.

## Bloqueado

Ninguno.

## Cambiado

- `eval/run.ts`. Lee el bloqueo antes de validar en las dos etapas y comparte la construcción del corte de réplica con el despacho concurrente.
- `tests/eval/run.test.ts`. Cruza 403 y 429 con ambas etapas y concurrencia 1 y 3. Comprueba el corte persistido, la ausencia de trabajo y la reutilización de una vigilancia bloqueada por un caso anterior.

## Encontrado

- La ruta habitual intentaba validar `caso-0` y le adjudicaba un 403 o 429 que ya existía. El rojo confirmado tuvo cuatro fallos por una llamada al conector y por el `caseId` improcedente. Las cuatro combinaciones de búsqueda pasaron.
- En la ruta habitual el resumen conserva el recuento de casos sin veredicto. En búsqueda se mantiene el criterio propio de la etapa. Ambas rutas devuelven código 2, el motivo HTTP y un único informe sin `caseId`.
- El sondeo de la cola tardó en asignar cupo bajo el sandbox. Para la reproducción y las comprobaciones siguientes se fijaron 2 trabajadores para el archivo, 4 para la verificación general y un cupo de 6 procesos para la mutación definitiva, manteniendo el envoltorio de Postgres del proyecto.
- Un control intermedio intentó leer el identificador de vigilancia tras un bloqueo de validación. El control de identificador antiguo se añadió al caso concurrente, donde la vigilancia registra la atribución. Se corrigieron también un acceso a una propiedad de una unión y dos excesos de complejidad marcados por ESLint. La comprobación previa quedó en la entrada común a las dos etapas y la validación por caso se mantiene en su función propia.

- La versión definitiva pasó las 108 pruebas del archivo, incluidas las protegidas por Postgres. La verificación general pasó 2179 pruebas en 88 archivos y omitió 3.
- Se descarta el primer informe preliminar (fuente anterior) y el segundo intento preliminar se canceló tras el cambio de fuente.

- El primer intento del tramo 271–384 produjo un JSON completo y Stryker terminó en 135 s con código 1. La herramienta de contexto agotó su espera al recoger la salida del bloque. El tramo se repitió como orden independiente para registrar la salida del envoltorio.
- El cotejo compara el texto completo de la fuente y el multiconjunto de ruta, posiciones inicial y final (línea y columna), operador y reemplazo. Cuenta solo `Killed` en el numerador y deja `Timeout` en el denominador.

## Órdenes ejecutadas

Las salidas están en `tmp_codex/salidas/` y los cinco JSON definitivos en `tmp_codex/salidas/vigilanciab/`. Se usaron `GITHUB_ACTIONS=false`, `N8N_LIVE=0`, `TMPDIR="$PWD/tmp_codex"` y la guarda de ambos `.env.local`.

```text
b-rojo-acotado rc=1 7s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t previo invalida
b-rojo-confirmado rc=1 7s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t previo invalida
b-archivo rc=1 14s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
b-rojo rc=0 151s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t previo invalida
b-archivo-final rc=0 7s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
b-verificar rc=2 2s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=4 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
b-diff rc=0 0s git diff --check
b-indice rc=0 0s git diff --cached --check
b-instrumentar rc=0 1s node tmp_codex/instrumentar.mjs
b-archivo-tipado rc=0 6s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
b-verificar-final rc=1 6s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=4 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
b-run-1-270 rc=0 184s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=4 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-270 --timeoutMS 30000
b-archivo-fuente-final rc=0 6s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
b-verificar-fuente-final rc=1 4s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=4 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
b-instrumentar-final rc=0 1s node tmp_codex/instrumentar.mjs
b-run-1-270 rc=143 42s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=4 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-270 --timeoutMS 30000
b-archivo-definitivo rc=0 8s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=2 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
b-verificar-definitivo rc=0 19s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=4 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
b-instrumentar-definitivo rc=0 0s node tmp_codex/instrumentar.mjs
b-run-1-270 rc=0 135s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=6 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:1-270 --timeoutMS 30000
b-run-385-521 rc=0 134s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=6 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:385-521 --timeoutMS 30000
b-run-522-680 rc=0 114s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=6 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:522-680 --timeoutMS 30000
b-run-681-842 rc=0 100s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=6 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:681-842 --timeoutMS 30000
b-run-271-384 rc=1 72s timeout -k 8 280 env N8N_PESADO_TITULAR=exclusivo N8N_PESADO_PROCESOS=6 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:271-384 --timeoutMS 30000
b-cotejo rc=0 0s python3 tmp_codex/cotejar-b.py 1-270 271-384 385-521 522-680 681-842
b-artefactos rc=0 0s mv coverage tsconfig.tsbuildinfo tmp_codex/salidas/vigilanciab/
b-diff-final rc=0 0s git diff --check
b-indice-final rc=0 0s git diff --cached --check
```

```text
1-270 333 {'Killed': 207, 'CompileError': 107, 'Survived': 16, 'NoCoverage': 3}
271-384 151 {'CompileError': 48, 'Killed': 87, 'Survived': 16}
385-521 156 {'CompileError': 67, 'Killed': 79, 'Survived': 9, 'NoCoverage': 1}
522-680 259 {'CompileError': 113, 'Killed': 133, 'Survived': 12, 'Timeout': 1}
681-842 224 {'CompileError': 66, 'Killed': 136, 'Survived': 19, 'Timeout': 3}
inventario 1123 multilínea 179
observados 1123 faltan 0 sobran 0 {'Killed': 642, 'CompileError': 401, 'Survived': 72, 'NoCoverage': 4, 'Timeout': 4}
estricto 642/722 = 88.920%
```

Siguiente paso: Auditar los cambios y los cinco informes sobre la fuente final.
