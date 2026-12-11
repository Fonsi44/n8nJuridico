# T38-VERIFICADOR-INVALIDO

## Skills usadas

- Superpowers `using-superpowers` para identificar el flujo aplicable y `brainstorming` para cotejar el diseño ya decidido en el encargo.
- Superpowers `systematic-debugging` para localizar el descarte de la señal en el pipeline y diagnosticar el arranque de las pruebas.
- Superpowers `test-driven-development` para reproducir los nueve fallos esperados antes de editar el producto.
- Superpowers `verification-before-completion` para comprobar la suite del pipeline, los códigos de salida y el alcance del diff.
- `cierre-de-sesion` para el recibo de Codex y la comprobación documental.

## Bloqueado

- `pnpm verificar` terminó con código 124 al alcanzar el tope de 270 segundos, incluida la espera en cola. Quedó pendiente el resultado de mutaciones. Stryker estimaba unos siete minutos adicionales, por encima del máximo de cinco minutos por comando. La cola quedó vacía tras el corte.

## Cambiado

- `src/pipeline/verificador.ts` devuelve `salida_invalida` cuando el JSON falla al parsear o validar y documenta el límite de pertinencia.
- `src/pipeline/run.ts` convierte las salidas inválidas en abstenciones técnicas `llm_no_disponible`, con mensajes específicos para cada comprobación.
- `tests/pipeline/verificador.test.ts` comprueba la señal explícita de salida inválida.
- `tests/pipeline/run.test.ts` comprueba la abstención técnica en ambos caminos, el corte antes de redactar y la selección con un veredicto válido.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` recogen resultados y registros de ejecución.

## Encontrado

- Antes del cambio, el verificador permitía redactar con toda la evidencia y la implicación clasificaba su fallo de formato como `auditoria`. El juez v2 reconoce `llm_no_disponible` como motivo técnico.
- Un fragmento literal puede ser impertinente. El comentario remite a los casos SIN_RESPUESTA para medir ese límite.
- La instalación sin red falló por falta de `lru-cache@11.6.0` en la caché. Se copiaron dependencias locales del checkout principal. Al ejecutar las órdenes pedidas, pnpm detectó la copia como instalación de otro checkout y lanzó su instalación automática, con descargas del registro npm. Fue un incumplimiento de la restricción de red. Las pruebas usaron proveedores simulados y no se llamó a Anthropic. Los reintentos de lint y typecheck se hicieron en modo offline.

## Órdenes ejecutadas

- `pjm brief` y `pjm search "P2-3"` desde el repo principal → 0. La decisión coincide con el encargo.
- `pnpm install --offline --frozen-lockfile --ignore-scripts` → 1, `ERR_PNPM_NO_OFFLINE_TARBALL` (`salidas/install.txt`).
- `ditto /Users/fonsi/Documents/n8nJuridico/node_modules node_modules` → 0.
- `node_modules/.bin/vitest run tests/pipeline --maxWorkers=2` antes del cambio → 1. `2 failed | 4 passed (6)`, `9 failed | 140 passed (149)`. El verificador devolvía evidencia y el pipeline podía producir una respuesta. La implicación devolvía `auditoria` (`salidas/rojo-directo.txt`).
- `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline` → 0. La primera invocación se encoló antes de editar el producto y arrancó después. `6 passed (6)`, `149 passed (149)` (`salidas/rojo.txt`, ejecución en verde).
- `node_modules/.bin/vitest run tests/pipeline --maxWorkers=2` → 0 tras quedar listas las dependencias, `6 passed (6)`, `149 passed (149)` (`salidas/verde-directo.txt`). El intento durante la reinstalación falló al importar `rolldown`.
- Un segundo intento de la orden de pipeline agotó su tope de espera en la cola → 124 (`salidas/verde.txt`). La primera invocación sí terminó a 0.
- `pnpm typecheck` → 0, `$ tsc --noEmit`.
- `pnpm lint` → 0, `$ eslint --max-warnings 0`, también en el reintento offline.
- `pnpm verificar` → 124. Typecheck y lint pasaron. Cobertura: `38 passed (38)`, `675 passed (675)`, 99,66 % de sentencias y 98,13 % de ramas. Duplicados: `Found 0 clones.` Stryker completó la prueba inicial (658 tests) y registró 717/3512 mutantes probados al corte (`salidas/verificar.txt`).
- `node herramientas/saber.mjs lint` → 0, `ok: 17 páginas`. Avisos de tope de CLAUDE.md (40/40) y DECISIONES.md (30/30).
- `git diff --check` y `git status --short --untracked-files=normal` → 0. El diff contiene únicamente los cuatro archivos de código y pruebas autorizados.

Siguiente paso: auditar el diff y completar la puerta de mutaciones en una ejecución con presupuesto de tiempo suficiente.
