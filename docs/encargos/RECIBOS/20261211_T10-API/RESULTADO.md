# T10-API · Endpoint SSE de chat y persistencia de conversaciones

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills y respetar las reglas del encargo.
- `superpowers:brainstorming` para cotejar el alcance y las decisiones con el diseño y el plan aprobados.
- `superpowers:test-driven-development` para escribir los tests antes de los módulos y comprobar el rojo y el verde.
- `superpowers:verification-before-completion` para ejecutar la puerta por la cola, revisar sus resultados y comprobar el alcance del diff.
- `cierre-de-sesion` para el lint documental y este recibo de Codex.

## Bloqueado

- La prueba con Postgres real se omitió porque faltaba `DATABASE_URL`. El adaptador pasó una prueba unitaria de consultas parametrizadas con un doble local.
- El `POST` responde 503 hasta que coordinación conecte `getChatHandler()` tras integrar T07 y T09. La ruta ya usa la firma real del handler mediante un import de tipo que compila sin el módulo futuro.

## Cambiado

- `src/server/sse.ts` codifica eventos SSE y antepone `data: ` a cada línea del JSON.
- `src/server/chat.ts` valida solicitudes con Zod, recupera historial, guarda mensajes y transmite el progreso y el evento terminal.
- `src/server/conversations.ts` implementa la persistencia PostgreSQL y el repositorio en memoria.
- `app/api/chat/route.ts` exporta el `POST` con configuración Node.js y dinámica y delega en el handler provisional.
- `tests/server/sse.test.ts` comprueba el formato exacto, el escape de saltos y el valor nulo.
- `tests/server/chat.test.ts` prueba validación, progreso, eventos terminales, errores, persistencia, historial y el 503 provisional.
- `tests/integration/conversations.db.test.ts` prueba ida y vuelta, auditoría JSON y límite con PostgreSQL.
- `tmp_codex/RESULTADO.md` documenta la entrega y sus comprobaciones.
- `tmp_codex/salidas/` conserva los registros y el informe de cobertura.

## Encontrado

- Se guarda la respuesta del asistente antes de emitir `final`. Si esa escritura falla, el stream termina con `error` y la pregunta ya guardada sigue en el historial.
- En PostgreSQL, `id` resuelve de forma determinista los empates de `created_at`. El esquema actual carece de una secuencia que permita reconstruir el orden de inserción dentro de un empate.
- La cancelación del lector detiene las emisiones. El handler deja terminar la persistencia porque el contrato de `RunQuestion` carece de señal de cancelación.
- El adaptador en memoria devuelve solo `role` y `content`, la misma proyección que PostgreSQL.
- El primer typecheck detectó que `Promise.withResolvers` exige ES2024 y el proyecto usa ES2023. El test de cancelación se adaptó al objetivo del proyecto.

## Órdenes ejecutadas

- `pjm brief`, `pjm search "SSE conversaciones"` y `pjm precheck <archivos del encargo>` desde el repo principal → 0. La búsqueda no devolvió coincidencias y el precheck no publicó avisos.
- `pnpm install --frozen-lockfile --store-dir .pnpm-store` → 0, lockfile congelado. [Registro](salidas/install.txt)
- `pnpm test tests/server` antes de implementar → 1, dos suites fallaron al importar los módulos nuevos, como se esperaba. [Rojo](salidas/tests-rojo.txt)
- `pnpm test tests/server` tras implementar → 0, 17 pruebas verdes en 2 suites. [Verde](salidas/tests-verde.txt)
- `pnpm test tests/integration/conversations.db.test.ts` → 0, una prueba omitida al faltar `DATABASE_URL`. [Registro](salidas/tests-pg.txt)
- `node herramientas/saber.mjs lint` → 0, 11 páginas válidas y aviso de tamaño de `DECISIONES.md` (26/30). [Registro](salidas/saber-lint.txt)
- `pnpm verificar --tempDirName tmp_codex/stryker` por la cola, primer intento → 2, por `Promise.withResolvers` en el test. [Registro](salidas/verificar-inicial.txt)
- `pnpm verificar --tempDirName tmp_codex/stryker` por la cola, segundo intento → 0. Typecheck y ESLint verdes. Vitest ejecutó 212 pruebas verdes y omitió 2. Cobertura de `src/server/` al 100 % en líneas, sentencias, funciones y ramas. jscpd detectó 0 clones. Stryker global 92,68 % (umbral de 85 %), `src/server/` 88,71 % (55 detectados de 62). Por archivo, `chat.ts` 88,37 %, `conversations.ts` 92,86 % y `sse.ts` 80,00 %. [Registro](salidas/verificar.txt)
- `git diff --check` y `git status --short --untracked-files=all` → 0. La revisión de espacios de los archivos nuevos tampoco produjo avisos. El estado muestra solo los siete archivos nuevos de producto y pruebas autorizados. El recibo y los registros están ignorados por Git.

Siguiente paso: conectar el handler en coordinación tras integrar T07/T09 y ejecutar la prueba de persistencia con PostgreSQL 17 configurado.
