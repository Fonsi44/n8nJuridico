# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# T64-FRESCURA-POR-NORMA · La búsqueda local comprueba la frescura por norma, no con la marca global

Complejidad: media (migración aditiva, carga y conector; cambia cuándo el chat se abstiene)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: P2 de la REVISION de T61 (`docs/encargos/RECIBOS/20261212_T61-BUSQUEDA-LOCAL/REVISION.md`)

## Antecedentes

- `src/sources/boe/local.ts:13-21,54` exige que `boe_trozos_marca.started_at` sea igual o posterior a
  `boe_copy_checkpoint.started_at`. Cada `boe:sincronizar` mueve esa marca aunque no cambie ninguna norma (hoy:
  12:03:17 → 12:04:36 → 12:48:38 con 0 normas). Hasta que `pnpm indice:cargar` termina (112 s en la base del
  proyecto), `search` y todas las lecturas lanzan `SourceUnavailableError('boe', 503)` y el chat se abstiene en todo.
  Si la carga falla, se queda así.
- La sincronización diaria (12:00, launchd) encadena `boe:sincronizar` y `indice:cargar`, pero la ventana existe.
- `src/indice/cargar.ts:28` solo carga normas con copia completa (`copy_updated_at = source_updated_at`).

## Reanudación (2026-12-12, 16:35 UTC)

La primera ejecución se detuvo sin `RESULTADO.md` mientras repetía la verificación. **Incidencia**: ejecutaste
`pnpm verificar` sin aislar la base y las pruebas aplicaron la 005 en la base del proyecto (`chat.public`; la columna
quedó a NULL en los 528.303 trozos). No lo deshagas: lo decide el coordinador tras auditar. Para cualquier verificación
usa **siempre** una base temporal propia (`CREATE DATABASE t64_tmp` en el mismo servidor, con 001-005 aplicadas) y
`GITHUB_ACTIONS=true DATABASE_URL=<t64_tmp> pnpm verificar --sin-mutantes`; lo mismo para `vitest` y `pnpm mutar`
(siempre con `DATABASE_URL` de `t64_tmp`). Esta nota **prevalece** sobre la regla general «Postgres del proyecto». Bórrala
al terminar. **La 005 queda congelada** (sha256 `1986840024c525de…`): ya consta aplicada en la base del proyecto y un
cambio en el archivo no llegaría a ella; si necesitas otro cambio de esquema, va en una 006. Revisa tus cambios sin
comitear antes de seguir y termina el encargo, con `tmp_codex/RESULTADO.md`.

## Lo que hay que hacer

1. Migración aditiva `db/migrations/005_frescura_por_norma.sql`, idempotente: columna `norma_copy_updated_at text`
   en `boe_trozos`, con índice si lo necesita la consulta.
2. `src/indice/cargar.ts`: al cargar, cada trozo guarda el `copy_updated_at` de su norma.
3. `src/sources/boe/local.ts`:
   - Quita la comprobación global de la marca.
   - Una norma solo puede casar por frase si sus trozos son de su copia actual:
     `t.norma_copy_updated_at = d.copy_updated_at`. Una norma reformada tras la última carga no casa por frase hasta
     la siguiente carga, pero sí por título.
   - Las lecturas (`getIndex`, `getBlock`, `getMetadata`, `getFullText`) salen de la copia, que siempre está al día:
     ya no dependen del índice. Solo lanzan `SourceUnavailableError` si la norma no está copiada.
   - Sin ninguna fila en `boe_trozos_marca` (índice nunca cargado), `search` lanza `SourceUnavailableError('boe', 503)`.
4. `boe_trozos_marca` se mantiene como dato informativo.

## Comprobación previa

- Rojo esperado sobre `main` (`2a9e301`): con la marca de la copia posterior a la del índice y ninguna norma cambiada,
  `search` lanza 503. Reprodúcelo en un test antes de cambiar nada.
- Los tests siguen siendo autocontenidos (esquema propio con 001-005 y los fixtures de la LAU, como `tests/indice/copia.ts`).
- **No apliques la migración a la base del proyecto**: la aplica el coordinador tras auditar.

## Archivos que puedes tocar

`db/migrations/005_frescura_por_norma.sql`, `src/indice/cargar.ts`, `src/sources/boe/local.ts`,
`tests/indice/copia.ts`, `tests/indice/cargar.db.test.ts`, `tests/sources/local.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: marca de la copia posterior y 0 normas cambiadas → `search` responde con los mismos resultados que
  antes. Una norma con `copy_updated_at` nuevo tras la carga → no casa por frase y sí por título. Las lecturas de una
  norma copiada funcionan aunque el índice esté atrasado. Índice nunca cargado → `search` lanza 503. La migración 005 se
  aplica dos veces sin error sobre una base con 004.
- Órdenes, a 0 y pegadas: `pnpm exec vitest run --maxWorkers=2 tests/indice tests/sources/local.db.test.ts`,
  `pnpm typecheck`, `pnpm lint`, `GITHUB_ACTIONS=true pnpm verificar --sin-mutantes` y Stryker focal de
  `src/sources/boe/local.ts` y `src/indice/cargar.ts` (≥ 85 % cada uno).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada al BOE ni a la API de Anthropic.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
