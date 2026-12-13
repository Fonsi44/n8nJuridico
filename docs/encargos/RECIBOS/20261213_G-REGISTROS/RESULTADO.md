# G-REGISTROS

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para reproducir la fuga antes del cambio y verificar el descarte de propiedades sin leerlas.
- superpowers:verification-before-completion para contrastar las salidas y los códigos de retorno.
- Las tres skills del repositorio reservan al coordinador el encargo, la integración y el cierre de sesión. Para Codex indican este recibo.

## Bloqueado

Ningún bloqueo. Las tres órdenes de aceptación terminaron con rc 0.

## Cambiado

- `src/core/registro.ts` limita los eventos y los nueve campos, sanea valores y escribe una línea JSON en stderr.
- `src/pipeline/run.ts` sustituye logDetail por el nombre saneado del error y conserva la abstención.
- `src/llm/anthropic.ts` registra la causa filtrada y conserva la causa original en la excepción.
- `tests/core/registro.test.ts` comprueba con fast-check y casos límite el JSON, los nombres, los campos descartados y los eventos desconocidos.
- `tests/core/sin-consola.test.ts` recorre los fuentes sin Git y documenta las cinco excepciones, con restricciones de línea para cargar y embeber.
- `tests/pipeline/run.test.ts` comprueba la abstención y el contenido íntegro de stderr ante errores y otros valores lanzados.
- `tests/llm/provider.test.ts` comprueba la línea JSON exacta al agotar los intentos con dobles del cliente.

## Encontrado

- Antes del cambio, el espía de console.error recibió «¿Cuál es el plazo mínimo de un alquiler de vivienda?» en message y en stack de TypeError. La prueba de permanencia señaló run.ts:231 y anthropic.ts:65.
- Los únicos eventos son `error_inesperado` y `modelo_no_disponible`. Se descartan eventos desconocidos incluso en ejecución. Un valor lanzado ajeno a Error y un estado HTTP nulo producen `[omitido]` en el registro. El null original sigue en la causa de la excepción.
- Object.entries leía incluso propiedades descartadas. Una prueba con getters que lanzan reprodujo el problema. Ahora se filtran primero las claves propias enumerables.
- La protección de consola es textual sobre fuentes JS y TS de src. No afecta al registro de la puerta de salida. Sin cambios en la respuesta del chat ni llamadas a Anthropic.
- El worktree carecía de node_modules. Tras fallar el intento sin conexión se comprobó la igualdad del lockfile y se copiaron las dependencias del principal. Al ejecutar la primera prueba pnpm completó automáticamente la instalación desde el registro de paquetes.
- La orden literal con `--` ejecuta la suite ordinaria completa en esta versión. La ejecución independiente sin Git sí seleccionó los cuatro archivos.

## Órdenes ejecutadas

Con TMPDIR en tmp_codex y salidas extensas en tmp_codex/salidas. Límite de 275 s por puerta.

- rc 0 · `git status --short`, consulta local de instrucciones, mapa, plan, spec §9, guía de errores de Next, scripts, configuración y fuentes con cat, rg, head, tail y sed. Al inicio faltaba la carpeta de Next y no había gtimeout. Se usó /usr/bin/timeout.
- rc 0 · `node -v` v24.22.2 y `pnpm -v` 12.8.1.
- rc 1 · `pnpm install --offline --frozen-lockfile --ignore-scripts` por falta de @babel/compat-data en caché.
- rc 0 · `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml && cp -R ../n8nJuridico/node_modules .`.
- rc 1 · `pnpm test -- tests/pipeline/run.test.ts -t 'omite la pregunta'` dio el rojo previo en la sola prueba de fuga (fuga.txt).
- rc 1 · `pnpm exec vitest run tests/core/{registro,sin-consola}.test.ts tests/pipeline/run.test.ts tests/llm/provider.test.ts` dio cuatro archivos en rojo, módulo ausente y 12 fallos. Tras implementar, rc 1 porque stringMatching no admite la bandera i. Se explicitó A-Z en el generador.
- rc 1 y luego 0 · `pnpm exec vitest run tests/core/{registro,sin-consola}.test.ts` reprodujo la lectura indebida y después pasó 20/20.
- rc 1 · Primera `pnpm verificar --sin-mutantes` por complejidad 12/10 en la prueba de consola. Se extrajo la función autorizada.
- rc 0 · `pnpm test -- tests/core/registro.test.ts tests/pipeline/run.test.ts tests/llm/provider.test.ts` (tests.txt).

      Test Files  56 passed | 7 skipped (63)
      Tests  1135 passed | 37 skipped (1172)

- rc 0 · `GIT_DIR=/nonexistent pnpm exec vitest run tests/core/{registro,sin-consola}.test.ts tests/pipeline/run.test.ts tests/llm/provider.test.ts` (sin_git.txt).

      Test Files  4 passed (4)
      Tests  217 passed (217)

- rc 0 · `pnpm verificar --sin-mutantes` (verificar2.txt). Typecheck, lint, cobertura con base temporal verif_* del Docker local 127.0.0.1:5433 y duplicados. El único clon está en cache/migrate.ts e indice/cargar.ts, ambos ajenos al cambio.

      Test Files  63 passed (63)
      Tests  1171 passed | 1 skipped (1172)
      All files | statements 99.68 | branches 98.19 | functions 99.6 | lines 99.96
      Found 1 clones.

- rc 0 · `pnpm mutar --mutate src/core/registro.ts,src/pipeline/run.ts,src/llm/anthropic.ts` (mutar.txt). Stryker instrumentó solo estos tres archivos, con 563 mutantes y umbral del 85 %. Todos lo superan individualmente.

      Archivo        % total   muertos  timeout  supervivientes  sin cobertura  errores
      registro.ts     100.00       22        0               0              0       17
      run.ts           91.75      187        2              17              0      144
      anthropic.ts     93.26       80        3               5              1       85
      Final mutation score of 92.74 is greater than or equal to break threshold 85

- rc 0 · Edición local con Python y redirecciones, lectura de salidas con rg y tail, `git diff --check` y `git status --short`. Solo los siete fuentes y pruebas previstos. Recibo y salidas en tmp_codex. Sin commit.

Siguiente paso: el coordinador puede auditar el cambio e integrarlo.
