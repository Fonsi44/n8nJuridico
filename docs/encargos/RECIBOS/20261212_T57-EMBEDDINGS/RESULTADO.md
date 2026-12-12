# T57-EMBEDDINGS

## Skills usadas

- `superpowers:using-superpowers`, `brainstorming` y `writing-plans`. Usé el encargo ya delimitado como diseño autorizado. La implementación siguió estimación y partición, estado y API, publicación y pruebas.
- `superpowers:test-driven-development` y `systematic-debugging`. Ejecuté el rojo inicial y reproduje antes de corregir la cola asíncrona, la interrupción y la repetición de subidas.
- `superpowers:requesting-code-review`. Revisé con un subagente la recuperación, el gasto y la escritura tras un fallo de disco.
- `superpowers:verification-before-completion` y `cierre-de-sesion`. Comprobé los scripts, la batería, las mutaciones, la documentación y el alcance del diff. El coordinador conserva la integración y el registro en projectmem.

## Bloqueado

- La aceptación real queda reservada al coordinador. Primero corresponde el piloto de 100 trozos y luego el fichero completo. Según el encargo, los lotes deben terminar antes del 17-12-2026.
- Queda sin verificar la forma de error por entrada en OpenAI real. La respuesta con `response: null` usa el ejemplo de la guía. El HTTP de error dentro de `response` y las variantes de cola también se ejercitaron con simulaciones. La entrada vacía grabada devuelve HTTP 200.

## Cambiado

- `src/indice/embeber.ts` prepara lotes, aplica la reserva de gasto, mantiene el estado, reconcilia creaciones y procesa la salida por líneas.
- `src/indice/embeber-cli.ts` lee los argumentos y el entorno y permite interrumpir una ejecución activa mediante SIGINT o SIGTERM.
- `tests/indice/embeber.test.ts` prueba el protocolo con respuestas grabadas, deduplicación, gasto, reanudación, errores y correspondencia de vectores.
- `tests/indice/embeber-limites.test.ts` prueba el corte de 200.000.000 bytes sobre un JSONL serializado de más de 200 MB.
- `tests/indice/embeber-cli.test.ts` prueba argumentos, entorno, código de salida e interrupción con la lógica simulada.
- `package.json` añade `indice:embeber`.
- `.env.example` declara `OPENAI_TOPE_USD` vacío.
- `docs/conocimiento/paginas/recuperacion.md` incorpora una línea sobre el comando, el presupuesto y sus artefactos.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` guardan este recibo y la evidencia local.

## Encontrado

- El estado liga la selección de trozos y el modelo al directorio. Usar un subdirectorio independiente para el piloto de 100 y otro para el corpus completo. La deduplicación es por huella dentro de cada ejecución y su estado reanudado.
- El coste previsto usa el tamaño UTF-8 del texto de cada huella única, dividido por tres y redondeado hacia arriba, a 0,065 USD por millón de tokens. `estado.json` registra `tokensReales` por intento a partir de `usage.total_tokens` y `tokensPendientes` para el trabajo restante. La estimación sirve como reserva y el uso de trabajos ya aceptados depende del cómputo de OpenAI.
- Cada intento registra el fichero subido, el lote y su estado. El consumidor puede tomar `tokensReales` presente como confirmación de publicación del conjunto `.f32`, `.huellas.jsonl` y `.errores.jsonl` de ese intento. El binario contiene filas de 12.288 bytes en little-endian. Los JSONL de entrada se conservan para reanudar, por lo que ocupan espacio adicional a los aproximadamente 6,5 GB de vectores.
- Los estados `expired`, `failed` y `cancelled` conservan sus vectores y generan un reemplazo con las huellas pendientes. Si el reemplazo ordinario vuelve a fallar, el proceso registra el fallo y permite reanudar en otra ejecución. El rechazo explícito de cola espera 30 segundos. Si la cola se comunica como lote fallido que consumió cero tokens y produjo cero vectores, el reemplazo reutiliza el fichero subido.
- Ante una creación indeterminada, la reanudación busca el UUID de metadatos y el ID del fichero en la lista de lotes. Si la pareja sigue ausente, el estado conserva el intento para que el coordinador compruebe el resultado antes de autorizar otro POST.
- Si una terminación forzada como SIGKILL deja `ejecucion.lock`, comprobar que el PID guardado terminó antes de retirar ese archivo y reanudar. Las señales manejadas liberan el candado al cerrar la ejecución.
- projectmem devolvió cero coincidencias para T57 y un precheck sin avisos. Las grabaciones de `tests/fixtures/openai-real/` estaban sin seguimiento al inicio y se usaron en lectura. Forman parte de la evidencia necesaria para que el coordinador pueda reproducir la batería.

## Órdenes ejecutadas

- `pjm brief`, `pjm search 'T57-EMBEDDINGS'` y `pjm precheck src/indice/embeber.ts` desde el repo principal, rc 0 cada una. Salidas en `pjm-*.txt`.
- `cp -a ../n8nJuridico/node_modules ./node_modules`, rc 0. El worktree carecía de dependencias locales.
- `pnpm exec vitest run tests/indice/embeber.test.ts`, rojo inicial rc 1. Vitest indicó que faltaba el módulo `src/indice/embeber`. El primer verde funcional fue rc 0 con 14 pruebas.
- La misma orden dio rc 1 en los rojos focales. El reemplazo se detenía ante rechazos repetidos de cola, la interrupción resolvía la ejecución en vez de abortarla y la cola asíncrona volvía a subir cuatro ficheros. Evidencia en `rojo-cola-asincrona.txt`, `rojo-interrupcion.txt` y `rojo-reutiliza-cola.txt`.
- `pnpm exec vitest run tests/indice/embeber.test.ts --coverage --coverage.include 'src/indice/embeber.ts' --coverage.reportsDirectory tmp_codex/salidas/cobertura-t57`, rc 0. En esa tanda, 99,62 % de líneas y 93,75 % de ramas.
- `pg_isready -h 127.0.0.1 -p 5433`, rc 0. Las pruebas de índice usaron el Postgres del proyecto y un esquema propio.
- `node herramientas/saber.mjs lint`, rc 0, 18 páginas. Avisos de tamaño en CLAUDE.md (40/40) y DECISIONES.md (30/30).
- Primera mutación focal de `src/indice/embeber.ts`, rc 1, 77,16 %. Informe `stryker-tanda1.txt`. El análisis de supervivientes orientó el refuerzo de las pruebas.

- Segunda mutación focal, rc 1, 80,35 %. La salida de esa tanda está en `stryker-final.txt` y el JSON en `mutaciones-tanda2.json`.
- `pnpm typecheck` y `pnpm lint`, rc 0 cada uno. Salidas `typecheck-entrega.txt` y `lint-entrega.txt`. El lint intermedio dio rc 1 por complejidad de funciones y se corrigió.
- `pnpm test tests/indice`, rc 0, 90 de 90 pruebas. Salida `indice-entrega.txt`.
- `GIT_DIR=/nonexistent pnpm exec vitest run tests/indice`, rc 0, 90 de 90 pruebas. Salida `indice-sin-git-entrega.txt`.
- `pnpm verificar --sin-mutantes`, rc 0. En la tanda final pasó 1.017 de 1.017 pruebas, cobertura de ramas global del 98,09 % y cero clones. `embeber.ts` alcanzó 100 % de líneas y 97,15 % de ramas. Salida `verificar-entrega.txt`.
- `git diff --check` y `git status --short`, rc 0. El diff rastreado y los archivos nuevos de la entrega se ajustan a la lista autorizada. Las pruebas usaron una clave sintética y un `fetch` falso.
- `pnpm exec stryker run tmp_codex/salidas/stryker-t57-final.json --mutate src/indice/embeber.ts --incremental --incrementalFile tmp_codex/salidas/mutaciones-final-incremental.json --concurrency 8`, rc 0. Resultado focal final **90,80 %**, con umbral del 85 %. Stryker evaluó 567 mutantes en total, con 346 eliminados, 19 por tiempo, 35 supervivientes, 2 sin cobertura y 165 errores de mutación. Evidencia en `stryker-entrega.txt` y `mutaciones-final.json`.

Siguiente paso: auditar la entrega y ejecutar el piloto con `--limite 100` en su propio directorio, con `OPENAI_TOPE_USD` definido.
