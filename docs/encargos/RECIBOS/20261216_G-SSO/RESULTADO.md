# G-SSO · Reloj de Postgres para las pruebas locales de readmisión

## Skills usadas

- `superpowers:systematic-debugging` para seguir la referencia temporal desde la firma OIDC hasta la comprobación de Postgres tras el borrado.
- `superpowers:test-driven-development` para observar el fallo de la nueva regresión y comprobar el verde en la primera focal.
- `superpowers:verification-before-completion` para cotejar códigos de salida, recuentos por tanda y alcance del diff.

## Bloqueado

Ninguno. La primera invocación desde el subproceso de context-mode recibió `EPERM` al abrir un archivo temporal de la cola común. Repetí desde la terminal con la misma cola, redirigí las salidas y las resumí con context-mode.

## Cambiado

- `web/pruebas/cuenta-sso.test.ts` toma el segundo de Postgres para `iat` y le suma 300 s para el vencimiento ordinario, conserva el vencimiento absoluto explícito, comparte la referencia con las verificaciones directas y reutiliza la conexión que mantiene el bloqueo.
- `tmp_codex/RESULTADO.md` recoge la regresión y los resultados de la verificación.

## Encontrado

- La regresión suministra un instante sintético de Postgres 30 ms antes del segundo observado en el host, con confianza local y el verificador OIDC real. En rojo, la comprobación de validez justo al alcanzar la emisión esperada devolvió `false`. En verde, `verificarOidc(...) === null` dio `true` a −1 ms de la emisión, y la coincidencia con el índice esperado dio `true` en la emisión y en el instante suministrado de Postgres.
- Durante el bloqueo del `DELETE`, la comprobación de que el reloj seguía antes de la caducidad dio `true`. La espera alcanzó el vencimiento de dos segundos antes de liberar el bloqueo, y el consumo devolvió `false` y dejó cero intentos.
- Las focales conservaron las comprobaciones de retirada, readmisión y miembros vecinos. El diff de código se limita a la prueba, por lo que la mutación de fuentes de producto no aplica.
- El worktree carecía de dependencias instaladas. Para respetar el alcance de archivos, ejecuté las comprobaciones desde una copia temporal del árbol bajo `tmp_codex/`, con dependencias locales copiadas y la configuración del lanzador accesible al runner mediante un enlace. `cmp` confirmó que la prueba verificada coincidía byte a byte con la del worktree.

## Órdenes ejecutadas

| Orden | Salida | Resultado |
| --- | ---: | --- |
| Preparación con `git ls-files`, `tar`, `ln -s` y `cp -cR` | 0 | Copia temporal preparada |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts -t "la emisión local sigue"`, desde context-mode | 1 | `EPERM` en la cola antes de iniciar Vitest |
| Misma orden desde la terminal y por la cola común | 1 | Rojo esperado, 1 fallo de aserción booleana y 42 omitidas por el filtro. `salidas/rojo-ejecucion.txt` |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts`, tanda 1 | 0 | 43/43 en 6,15 s. `salidas/focal-1.txt` |
| Misma orden, tanda 2 | 0 | 43/43 en 6,71 s. `salidas/focal-2.txt` |
| Misma orden, tanda 3 | 0 | 43/43 en 5,71 s. `salidas/focal-3.txt` |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | 891/891 en 67 archivos, 62,96 s. `salidas/suite.txt` |
| `pnpm -C web typecheck` | 0 | Correcto |
| `pnpm -C web lint` | 0 | Correcto |
| `cmp -s web/pruebas/cuenta-sso.test.ts tmp_codex/verificacion/web/pruebas/cuenta-sso.test.ts` | 0 | Misma prueba en el árbol y la copia |
| `git diff --check` | 0 | Correcto |

Siguiente paso: auditoría de G-SSO por el coordinador.
