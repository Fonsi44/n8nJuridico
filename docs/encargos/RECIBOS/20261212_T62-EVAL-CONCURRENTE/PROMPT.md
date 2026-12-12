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

# T62-EVAL-CONCURRENTE · El evaluador puede lanzar los casos de una réplica en paralelo

Complejidad: media (concurrencia en el ejecutor, con el orden del informe y el tope de gasto intactos)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: decisión del propietario (2026-12-12): «lanza todas las preguntas al mismo tiempo para testear que nuestro sistema funciona»

## Antecedentes

- `eval/run.ts` ejecuta los casos uno a uno (sin opción de paralelismo; `opcionesEval`, `eval/run.ts:195-209`). Un
  brazo de 3 réplicas tarda ~40 min.
- El tope de gasto es compartido y con reservas (`llm_spend_reservations`); la cota previa se calcula por caso.

## Reanudación (2026-12-12, 15:05 UTC)

La primera ejecución se cortó a los 13 minutos por un reinicio del Mac (exit 143). Tu worktree conserva sus
cambios sin comitear: revísalos antes de seguir, no los des por buenos, y termina el encargo. La base temporal
`t61_tmp`, si la usabas, se ha borrado.

## Lo que hay que hacer

1. Opción `--concurrencia N` (entero ≥ 1, por defecto 1) en `opcionesEval`. Con N = 1 el informe y la estimación son los de hoy salvo `juez`
   (paso 5) y las duraciones nuevas (paso 4); la opción no entra en la huella si vale 1.
2. Antes de paralelizar, haz y pega un inventario del estado por caso en `eval/run.ts` (reintentos, causa técnica,
   peticiones grandes rechazadas, corte de la etapa, contadores de gasto y del BOE): cada uno debe ser local al caso
   o acumularse sin carreras.
3. Con N > 1, los casos de cada réplica corren con un máximo de N en vuelo (cola propia, sin dependencias nuevas).
   Las réplicas siguen siendo secuenciales. El informe conserva el orden de la batería en `respuestas` y `veredictos`.
   `concurrencia` se guarda en el informe y entra en la huella.
4. Cada caso guarda su duración (ms) en el informe, y el resumen la mediana y el p95.
5. Sube la constante `JUEZ` de `eval/run.ts:25` de `'juez-v2'` a `'juez-v3'` (declarado en `eval/PRERREGISTRO.md`:
   T60 cambió `normalizeText`, que usa el juez). Ajusta los tests que fijan huellas con el juez v2.
6. `eval/cli.ts` pasa `concurrencia` de `opcionesEval` a `ejecutarReplicas`, y su `pg.Pool` usa `PG_POOL_MAX`
   (entero ≥ 1, por defecto 20).

## Comprobación previa

- Rojo observado en `main`: `opcionesEval(['--concurrencia', '4'])` lanza «Unknown option '--concurrencia'»
  (`tmp_codex/sonda-t62.ts`).
- El juez v3 está declarado en `eval/PRERREGISTRO.md` («Juez v3»).

## Archivos que puedes tocar

`eval/run.ts`, `eval/cli.ts`, `tests/eval/run.test.ts`, `tests/eval/cli.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/eval/cli.test.ts` sustituye `crearConectorBoe` por un doble (`dobles.crearConector`): mantenlo así, porque
  T61 cambia ese conector en paralelo y no puedes depender de él.
- Primero en rojo: dos casos concurrentes con desenlaces distintos (una respuesta y una abstención técnica) conservan
  cada uno su causa y sus reintentos; con N = 4 y un `runQuestion` falso con retardos distintos, nunca hay más de 4 casos en vuelo, el
  informe sale en el orden de la batería y coincide con el de N = 1 salvo `concurrencia` y duraciones; con N = 1 la
  huella es la misma que con el juez v3 sin la opción; el tope de gasto se respeta con casos concurrentes (reserva antes de cada llamada).
- Genera un informe con fixtures y N = 4 y pasa por él `docs/evidencia/2026-12-12-validez.py`, `2026-12-12-alcance.py`
  y `2026-12-12-bloques.py`: deben leerlo sin error (pega la salida).
- Órdenes, a 0 y pegadas: `pnpm typecheck`, `pnpm lint`, `pnpm exec vitest run tests/eval`,
  `pnpm verificar --sin-mutantes` y Stryker focal de `eval/run.ts` (≥ 85 %).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada real a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
