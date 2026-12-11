# T32-PREGUNTA

## Skills usadas

- `superpowers:using-superpowers` para identificar las reglas y skills del encargo.
- `superpowers:brainstorming` para delimitar el cambio al diseño ya fijado por el coordinador.
- `superpowers:test-driven-development` para reproducir los dos defectos antes de editar el código.
- `superpowers:verification-before-completion` para comprobar los códigos de salida y revisar el diff.
- `cierre-de-sesion` para el recibo de Codex y la comprobación documental.

## Bloqueado

La última ejecución con el entorno Git normal quedó en la cola de pesado sin iniciar Vitest. Las muestras de CPU libre fueron de 0,83 % y 0 %, por debajo del umbral del 15 %. Se interrumpió antes de cinco minutos. La ejecución con `GIT_DIR=/nonexistent` sí completó las 134 pruebas con el mismo cambio.

## Cambiado

- `src/pipeline/implicacion.ts` incluye la pregunta en el JSON de entrada y explica cómo evaluar una corrección de premisa falsa.
- `src/pipeline/run.ts` pasa `plan.standaloneQuestion` a la llamada de implicación por medio de `auditarRespuesta`.
- `tests/pipeline/run.test.ts` verifica con un proveedor simulado el envío de la pregunta del plan y la regla de premisa falsa. Actualiza la expectativa exacta del JSON en la prueba de recomposición.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo y los registros de comprobación.

## Encontrado

- La pregunta del plan difiere de la consulta original en la regresión, de modo que usar la consulta original también haría fallar el test.
- El esquema de salida, el parseo y la abstención por salida inválida conservan su comportamiento.
- El parámetro de la función privada `auditarRespuesta` forma parte del cableado de la llamada, porque el plan está en el ámbito de `runQuestion`.
- El precheck de projectmem sobre `run.ts` avisó de seis cambios en 30 días. La búsqueda temática no devolvió coincidencias.
- Faltaba `node_modules`. Se copiaron las dependencias del repositorio principal tras comprobar que ambos lockfiles coincidían. En el primer intento, pnpm inició descargas de dependencias automáticamente pese a la variable de instalación sin red. Se interrumpió ese intento y se desactivó la verificación automática de dependencias para las siguientes órdenes. No se llamó a la API de Anthropic.
- La cola de pesado se situó dentro de `tmp_codex/salidas/`.

## Órdenes ejecutadas

- `pjm brief`, `pjm search 'implicación pregunta'` y `pjm precheck` de ambos archivos de producción desde el repositorio principal, todos con rc 0. Véase `salidas/projectmem.txt`.
- `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml` y las copias de dependencias locales con `cp -cR`, rc 0.
- Primer intento en rojo con `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm test tests/pipeline`, rc 130 por interrupción de la instalación automática.
- Rojo verificado con `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline`, rc 1. `Tests 1 failed | 133 passed (134)`. Fallaron las dos aserciones previstas del mismo test, por ausencia de la pregunta y de la instrucción sobre la premisa. Véase `salidas/rojo2.txt`.
- Primera pasada después del cambio, con y sin `GIT_DIR=/nonexistent`, rc 1 en ambos casos. `Tests 1 failed | 133 passed (134)`. La prueba de recomposición comparaba el JSON completo con el contrato anterior. Se actualizó su expectativa. Véanse `salidas/verificar-0.txt` y `salidas/verificar-3.txt`.
- `pnpm typecheck`, rc 0. Salida `$ tsc --noEmit`.
- `pnpm lint`, rc 0. Salida `$ eslint --max-warnings 0`.
- `node herramientas/saber.mjs lint`, rc 0. Salida `ok: 15 páginas`, con avisos de topes para CLAUDE.md (40/40) y DECISIONES.md (30/30).
- `git diff --check`, rc 0, sin salida.

- Último intento de `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline`, rc 130 al interrumpir la espera de admisión. `salidas/final-0.txt` quedó vacío.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline`, rc 0. Véase `salidas/final-3.txt`.
  ```text
   Test Files  5 passed (5)
        Tests  134 passed (134)
  ```

Siguiente paso: repetir la orden con el entorno Git normal cuando haya margen de CPU y auditar el diff.
