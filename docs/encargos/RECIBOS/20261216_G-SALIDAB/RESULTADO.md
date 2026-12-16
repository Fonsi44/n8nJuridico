# G-SALIDAB · Frontera de salida del expediente

## Skills usadas

- `superpowers:test-driven-development` para reproducir #0195 antes de modificar el guardián y comprobar los sufijos adicionales en un segundo ciclo rojo y verde.
- `superpowers:verification-before-completion` para ejecutar los dos alcances finales, repetirlos sin Git y cotejar el diff.

## Bloqueado

- Ninguna comprobación pendiente. El primer arranque de pnpm intentó preparar las dependencias y agotó el plazo tras errores de DNS del registro. Las pruebas se ejecutaron después con las dependencias locales ya instaladas, en modo offline y con el entorno limpio de credenciales.
- Stryker queda fuera del encargo, que solo modifica un archivo de pruebas. Las pruebas de salida son sintéticas y no usan Postgres ni proveedores.

## Cambiado

- `tests/salida/arquitectura.test.ts` detecta y señala consumidores del expediente que referencian en tiempo de ejecución los módulos heredados del LLM y añade casos sintéticos de detección y de usos permitidos.
- `tmp_codex/RESULTADO.md` recoge el resultado y las comprobaciones.

## Encontrado

- Rojo inicial de #0195. El guardián devolvía `[]` al importar `crearContadorEntrada` desde `src/expediente/consulta.ts`. Fallaron los seis casos de consumo heredado y pasaron los otros 28.
- El destino se normaliza desde el directorio del consumidor. La sonda del resolvedor de TypeScript confirmó que los sufijos `.js`, `.ts`, `.jsx` y `.tsx`, además del nombre sin extensión, resuelven al proveedor. Los dos casos añadidos de JSX y TSX fallaron antes de ampliar el cotejo y pasaron después.
- Las declaraciones exclusivas de tipos, los homónimos fuera de `src/llm/`, las cadenas ordinarias y el consumo heredado fuera del expediente siguen permitidos. Se conservaron los detectores de SDK, direcciones directas y constructor, así como las entradas autorizadas de la puerta.
- El análisis del árbol real pasó con las cuatro excepciones vigentes y el test individual comprobó la necesidad de cada una. No apareció ningún consumidor productivo adicional. No se modificaron fuentes de producción.

## Órdenes ejecutadas

Las ejecuciones de pnpm usaron `TMPDIR="$PWD/tmp_codex"`, una cola bajo `tmp_codex/pesado` y, tras el primer intento, las opciones `--config.verify-deps-before-run=false --config.offline=true`. Los registros están en `tmp_codex/salidas/`.

| Orden | Código y resultado |
|---|---|
| Lecturas de AGENTS.md, docs/README.md, regla y fase G del plan, REVISION.md y las dos skills | 0 en las lecturas |
| `git status --short --branch` | 0, árbol inicialmente limpio en `codex/g-salidab` |
| `pnpm --version` | 0, 12.8.1 |
| Preparación con enlaces a las dependencias locales | 0 |
| `pnpm test tests/salida/arquitectura.test.ts`, primer arranque | Cancelado al alcanzar 45 s, sin código del proceso ni ejecución de Vitest |
| `pnpm test tests/salida/arquitectura.test.ts`, rojo inicial | 1, 6 fallos esperados y 28 pasan |
| `node`, sonda local de `ts.resolveModuleName` con las opciones del proyecto | 0 |
| `pnpm test tests/salida/arquitectura.test.ts`, rojo de JSX y TSX | 1, 2 fallos esperados y 34 pasan |
| `pnpm test tests/salida/arquitectura.test.ts`, verde final | 0, 36 pasan |
| `pnpm test tests/salida`, verde final | 0, 135 pasan en 5 archivos |
| `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts` | 0, 36 pasan |
| `GIT_DIR=/nonexistent pnpm test tests/salida` | 0, 135 pasan en 5 archivos |
| `node_modules/.bin/tsc --ignoreConfig --noEmit --target es2023 --module esnext --moduleResolution bundler --strict --noUncheckedIndexedAccess --skipLibCheck --esModuleInterop --types node tests/salida/arquitectura.test.ts` | 0 |
| `git diff --check` | 0 |

Siguiente paso: auditar e integrar G-SALIDAB.
