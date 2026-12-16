# G-SALIDAC · Destino de las referencias del expediente (#0195)

## Skills usadas

- `encargo-codex` para cotejar el alcance y las pruebas del encargo ya preparado. La integración corresponde al coordinador.
- `superpowers:test-driven-development` para reproducir los dos fallos sobre B, ampliar la matriz y comprobar el cambio mínimo antes de refactorizar.
- `superpowers:verification-before-completion` para repetir las comprobaciones finales y contrastar el árbol real y el diff.

## Bloqueado

Nada pendiente de las comprobaciones solicitadas. El worktree carecía de dependencias instaladas. Usé temporalmente las dependencias locales del repo principal (TypeScript 6.0.3 y Vitest 5.1.2) y retiré los enlaces. En una tanda pnpm ignoró las variables de configuración e intentó descargar paquetes del registro npm. Falló el DNS antes de ejecutar Vitest. Las ejecuciones válidas usaron opciones explícitas sin conexión. No se cargaron proveedores ni se usaron credenciales, APIs o Postgres.

## Cambiado

- `tests/salida/arquitectura.test.ts` aplica B y sustituye el cotejo por sufijo por la resolución de TypeScript con el tsconfig raíz. Añade doce pruebas y aísla los árboles sintéticos en memoria.
- `tmp_codex/RESULTADO.md` recoge el alcance, los resultados y las órdenes.

## Encontrado

El parche de B coincide con SHA256 `3f1d6afc3eff9b81f23c67fe3721f43db9a4f9c99679d809b10b74590be3e721`. Tras aplicarlo, el blob de arquitectura fue `b2e292d5a0a30d675bdb96965889180a0601ea1c`. En el primer rojo pasaron las 36 pruebas de B y las dos precondiciones de resolución. Fallaron exactamente las dos aserciones de `revisar` con consumidor `src/expediente/consulta.ts`.

| Especificador del AST | Destino efectivo | Resultado de B | Resultado final |
|---|---|---|---|
| `../llm\provider` | `src/llm/provider.ts` | `[]` | `['src/expediente/consulta.ts']` |
| `../llm/provider.tsx` al importar `formatear` con ambos ficheros | `src/llm/provider.tsx` | `['src/expediente/consulta.ts']` | `[]` |

- Para cada nombre, `provider` y `anthropic`, la importación con barra inversa, la reexportación profunda con barras inversas y sufijo `.js` y el `import()` profundo con separadores mixtos resolvieron a `src/llm/<nombre>.ts`. Se señaló únicamente al consumidor. Los literales se construyen con `JSON.stringify`.
- El mismo `../llm/<nombre>.tsx` resolvió al `.tsx` con ambos archivos, al `.ts` si solo existía ese archivo y a ningún destino sin ambos. Solo el segundo caso generó aviso. Cada árbol tiene su propio host sin caché compartida.
- El análisis real usa `ts.sys` y las opciones de la raíz (`bundler`). Compara rutas absolutas normalizadas y limita la regla al expediente. Se mantienen los casos de tipos, mixtos y sufijos de B y los controles de SDK, direcciones y constructor. Separé la comprobación de nombres de tipo y la autorización de clientes para cumplir el límite de complejidad de ESLint.
- El árbol real devolvió `[]`. Retirar por separado `src/llm/provider.ts`, `src/llm/anthropic.ts`, `eval/cli.ts` y `src/indice/embeber.ts` confirmó que las cuatro excepciones siguen siendo necesarias. Ningún consumidor adicional. Sin cambios en producción, excepciones ni #0044. No hay fuentes de producción para mutación.

## Órdenes ejecutadas

Órdenes agrupadas por tanda. Se usó `TMPDIR="$PWD/tmp_codex"`, cola en `tmp_codex/pesado`, entorno de pruebas sin secretos y salidas en `tmp_codex/salidas/`. En las filas sin conexión, `pnpm` incluye `--config.verify-deps-before-run=false --config.offline=true`.

| Orden o consulta | Salida y resultado |
|---|---|
| `pwd`, `git status --short --branch`, `git rev-parse --short HEAD`, `mkdir -p tmp_codex/salidas` | 0, inicio limpio en codex/g-salidac, 78f8ca69 |
| Lecturas filtradas con `awk`, `grep`, `sed`, `head`, `tail`, `wc`, `ls` y `find` de AGENTS, mapa, skills, Plan 3, recibo B, guía TypeScript de Next, configuración, código y excepciones | 0 en lecturas, 1 en búsquedas sin coincidencias |
| `node -v`, `pnpm -v`, `pnpm store path` y consulta local de versiones | 0 |
| `ls -ld node_modules node_modules/next/dist/docs`, `node -p "require.resolve('typescript')"` en el worktree inicial | 1 en ambas, faltaban dependencias |
| `shasum -a 256 docs/encargos/RECIBOS/20261216_G-SALIDAB/codex.diff` y verificación con `shasum -a 256 -c -` | 0 en ambas |
| `git apply --check docs/encargos/RECIBOS/20261216_G-SALIDAB/codex.diff` | 0 |
| `git apply docs/encargos/RECIBOS/20261216_G-SALIDAB/codex.diff` y `git hash-object tests/salida/arquitectura.test.ts` | 0 en ambas |
| `mkdir -p tmp_codex/node_modules`, `ln -s` de las dependencias y enlace temporal al directorio | 0 |
| `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts` sin conexión sobre B | 1, dos fallos esperados y 36 aciertos en rojo-b.txt |
| Misma orden con la matriz ampliada sobre B | 1, 10 fallos esperados y 38 aciertos en rojo-ampliado.txt |
| Misma orden tras corregir la resolución | 0, 48/48 en verde-inicial.txt |
| `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts` y `pnpm test tests/salida` con configuración por variables | Error DNS en la primera, segunda interrumpida por el límite de 120 s de la tanda. Sin códigos individuales recuperables ni ejecución de Vitest |
| Diagnóstico con `ps`, `ls`, `grep` y `tail` de los registros | 0 en lecturas, sin proceso identificado |
| Las dos órdenes anteriores con opciones explícitas sin conexión | 0 y 0, 48/48 y 147/147 |
| `node_modules/.bin/eslint tests/salida/arquitectura.test.ts` y `node_modules/.bin/tsc --noEmit --incremental false` | 1 por complejidad y 0 en tipos |
| Repetición final de ESLint y tsc tras refactorizar | 0 y 0, sin diagnósticos |
| `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts` sin conexión | 0, 48/48 en arquitectura-final.txt |
| `pnpm test tests/salida` sin conexión | 0, 147/147 en cinco archivos en salida-final.txt |
| `GIT_DIR=/nonexistent pnpm test tests/salida --reporter=verbose` sin conexión | 0, 147/147 y las cinco comprobaciones del árbol real en arbol.txt |
| `unlink` del enlace temporal y retirada selectiva con `python3` de los enlaces creados | 0 |
| `git diff --check`, `git diff --stat`, `git diff --name-only` y `git status --short --branch` | 0 en todas, solo la prueba de arquitectura en el diff |

Siguiente paso: auditar G-SALIDAC y decidir la integración de #0195.
