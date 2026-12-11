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

# T20-GASTO · Gasto: reserva antes de cada llamada (D3)

Complejidad: alta (dinero real; concurrencia entre instancias)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Auditoría independiente T16: lee `docs/encargos/RECIBOS/20261211_T16-AUDITORIA/RESULTADO.md` entero; tus hallazgos se citan por su número. Todos se reprodujeron.
- Decisiones vigentes: `docs/DECISIONES.md` (D3, D20, D30, D31, D33). Spec: `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`.
- Hay otros encargos en paralelo sobre archivos disjuntos; no salgas de tu lista.

## Lo que hay que hacer

1. **P1-8**: antes de cada llamada se **reserva** el coste máximo posible (tokens de entrada estimados + `maxTokens`
   al precio de salida). Si la reserva no cabe bajo el tope, no se llama y se abstiene con `presupuesto`. Tras la
   respuesta, la reserva se sustituye por el coste real. Una llamada que falla libera su reserva.
2. La reserva es **atómica entre instancias**: transacción en Postgres (bloqueo o `INSERT … WHERE suma + reserva <= tope`),
   no un candado en memoria. El adaptador de memoria hace lo mismo para los tests.
3. El tope sigue en configuración (lo cambia el propietario con su OK, D3); no se valida contra un máximo fijo.
4. Las dos simulaciones de T16 (`D3_CRUCE_5_EUROS`, `D3_DOS_INSTANCIAS`) pasan a tests: nunca se supera el tope.

## Archivos que puedes tocar

`src/llm/*`, `tests/cache/migrate.test.ts`, `tests/llm/*`, `eval/cli.ts`, `tests/eval/*`, `src/cache/migrate.ts` y migraciones nuevas solo para la tabla de gasto, `src/server/deps.ts` (solo el cableado del gasto), `tests/llm/*`, `tests/server/deps.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: convierte la reproducción de cada hallazgo de T16 (scripts en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria/tmp_codex/`: `juez-repro.ts`,
  `pipeline-repro.ts`, `pipeline-repro-cache.ts`, `controles-*.ts|mjs`; léelos, no los copies tal cual) en un test
  de Vitest o `node --test` que falle por el motivo descrito. Después, el cambio mínimo que lo hace pasar.
- Donde aplique, una propiedad con fast-check.
- Órdenes (todas a 0): `pnpm install --frozen-lockfile --store-dir .pnpm-store`, los tests del área, `pnpm test`, y
  `pnpm verificar` **por la cola común** en el propio worktree. Ejecuta el test de concurrencia contra el Postgres local (`docker-compose up -d db`, `DATABASE_URL` de `.env.example`) si está disponible; si no, dilo.
- **Prohibido llamar a la API de Anthropic o a la red del BOE.**

## Aceptación

- Cada hallazgo asignado tiene su test, que falló antes y pasa ahora, y RESULTADO.md, con «## Skills usadas», lo
  enumera hallazgo por hallazgo (`P1-n`/`P2-n` → test → archivo:línea del arreglo).
- Solo cambian los archivos permitidos. Sin `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`.
- Si un hallazgo te parece incorrecto o el arreglo exige tocar un archivo no permitido, no lo fuerces: explícalo en
  RESULTADO.md con la prueba.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (T20, segunda ejecución)

Tu primera entrega está en el worktree y es correcta, pero `pnpm test` falla en `tests/cache/migrate.test.ts` (sus
dobles fijan 001 como única migración). Ese archivo ya está permitido: actualízalo para que no dependa del número de
migraciones, sin debilitar lo que comprueba. Tu entrega ya está comiteada y rebasada sobre main (con T18, T19 y T21).
Nada más.

## Reapertura 2 (T20, tercera ejecución)

`pnpm verificar` falla por cobertura: `src/llm/budget.ts` llega al 61 % de líneas (umbral del 90 % por archivo), porque
los tests de Postgres se saltan sin `DATABASE_URL` y la verificación se ejecuta sin base de datos. Añade tests de
`createPgSpendStore` con un cliente de Postgres **simulado** (como `tests/cache/migrate.test.ts`), que cubran la
reserva, la liquidación, la liberación, el rechazo por tope y los errores, sin necesitar base de datos. Los tests con
Postgres real se quedan como están. Comprueba con `pnpm test:cobertura` sin `DATABASE_URL`. Todo lo anterior ya está
comiteado en la rama; no lo cambies salvo que un test nuevo revele un fallo real (explícalo).

## Reapertura 3 (sustituye a la reapertura 2: nada de dobles)

El propietario decidió en D27 probar el código de base de datos **contra Postgres real**, nunca con dobles; T26 ya lo
hace en `pnpm verificar` (levanta `db` y exporta `DATABASE_URL`). Con Postgres real, `src/llm/budget.ts` cumple
líneas, pero las **ramas** se quedan en el 78,57 % (umbral 90 %). Añade tests **contra el Postgres local**
(`DATABASE_URL` de `.env.example`; el contenedor `db` ya está levantado en el puerto 5433) para las ramas sin cubrir:
errores de conexión o de consulta, liberación de la reserva cuando falla la llamada, liquidación fallida, reserva que
no cabe y concurrencia. Encuentra las ramas con `pnpm test:cobertura` y su informe por archivo. No uses dobles de
Postgres. Si una rama no se puede alcanzar con Postgres real, quítala si es código muerto o explícalo en RESULTADO.md.

## Reapertura 4 (choque con T24 al integrar)

Tus tests de Postgres real están bien. Al rebasar sobre `main`, `pnpm typecheck` falla: T24 (juez v2) envuelve el
almacén en `eval/cli.ts:18` para contar el gasto de la ejecución (`totalEur` y `add`), y tu `SpendStore` exige
`reserve`. Haz que el envoltorio delegue también la reserva y cuente el gasto **liquidado** (el real, no el reservado),
sin romper la atomicidad: la reserva sigue yendo al almacén de Postgres. Añade un test que lo demuestre contra
Postgres real. Tu rama ya está rebasada sobre `main`. Archivo añadido a los permitidos: `eval/cli.ts` (solo el
envoltorio del gasto) y `tests/eval/*` si el test va ahí.

**Precisión del coordinador (tras consultar al advisor):** el proveedor registra el gasto **liquidando la reserva**
(`reservation.settle` en `src/llm/anthropic.ts`), no con `add`. Un envoltorio que solo reenvíe `reserve` compila pero
cuenta 0 €, y entonces la estimación de coste de T24 siempre daría el visto bueno. **Aceptación**: el coste que informa
la ejecución es igual a la diferencia del registro de gasto en Postgres real antes y después (test contra el Postgres
local). Tu rama está rebasada sobre `main` (con T23, T28 y T29; T29 cambió `eval/cli.ts`). Ejecuta tú y pega la salida
de `pnpm typecheck`, `pnpm lint` y `N8N_VERIFICAR=1 DATABASE_URL=… pnpm test:cobertura`.
