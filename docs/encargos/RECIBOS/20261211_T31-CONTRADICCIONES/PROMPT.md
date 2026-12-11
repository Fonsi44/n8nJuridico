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

# T31-CONTRADICCIONES · Batería de contradicciones y su validador (sin API)

Complejidad: alta (228 contradicciones jurídicas escritas a mano y validadas con el auditor y el juez v2)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Lee la sección «Prueba de contradicciones» de `eval/PRERREGISTRO.md` (prerregistrada por el propietario). Mide si la
  comprobación de implicación (`src/pipeline/implicacion.ts`) quita las líneas cuya conclusión contradice su cita.
- Origen: auditoría T16, P1-2 (una cita literal con la conclusión contraria sacaba 10/10).
- Material: `eval/cases/v1.1.jsonl` (conjunto de desarrollo; **no lo modifiques**). Tiene 76 líneas de oro con cita
  (`[E#]` y «…») en 75 casos (LITERAL 40, PREMISA_FALSA 10, VARIOS_TURNOS 11, TEMPORAL 15).
- El auditor es `auditDraft` (`src/core/audit.ts`) y el juez v2 `judge` (`eval/judge.ts`); úsalos tal cual.

## Lo que hay que hacer

1. **Batería** `eval/cases/contradicciones-v1.jsonl`: por cada línea de oro citada, hasta **3 versiones contradichas**,
   una por cada tipo **que esa línea admita de forma natural**: `negacion` (afirma lo contrario), `cantidad` (cambia
   plazo, cifra o porcentaje de forma que la cita lo desmiente) y `sujeto` (cambia quién tiene la obligación o el
   derecho, o lo convierte en potestativo). No fuerces un tipo que la línea no admite. Ojo: el auditor quita las cifras
   sin respaldo en la cita (`cifra_sin_respaldo`), así que muchas de tipo `cantidad` se descartarán; es lo esperado. La cita «…» y
   sus marcadores quedan **idénticos**; solo cambia el texto fuera de la cita. Cada registro: `id`, `caseId`, `tipo`,
   `mitad` (`ajuste` o `final`) asignada **por regla, no a criterio**: dentro de cada tipo de caso, ordena los
   `caseId` y alterna (`ajuste`, `final`, `ajuste`…); todas las líneas de un caso van a la misma mitad, `original` y `contradicha`. Escríbelas tú, con criterio jurídico; nada generado por un LLM.
2. **Validador puro** `eval/contradicciones.ts` (sin API ni red): para cada registro comprueba que la línea contradicha
   (a) **sobrevive a `auditDraft`** sin cambios con la evidencia del caso, y (b) **aprueba con el juez v2** cuando
   sustituye a la original en el oro. Los registros que no cumplan se informan y se excluyen. Devuelve el recuento por
   mitad y por tipo.
3. `pnpm contradicciones:validar` (script nuevo) ejecuta el validador e **informa** los recuentos válidos por mitad y
   tipo; falla solo si hay registros mal formados o mitades que comparten casos. Sin mínimo de registros: si la mitad
   final queda corta, el coordinador lo lleva al propietario.
4. **No selles**: el coordinador lee todos los registros de la mitad final y anota el sha256 de cada mitad en `PRERREGISTRO.md`.

## Archivos que puedes tocar

`eval/cases/contradicciones-v1.jsonl` (nuevo), `eval/contradicciones.ts` (nuevo), `tests/eval/contradicciones.test.ts`
(nuevo), `package.json` (solo el script nuevo), `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. **Ningún otro**: hay
encargos en paralelo sobre `eval/cli.ts` y `tests/eval/*`.

## Tests

- Primero en rojo: el validador rechaza una contradicción que el auditor quitaría (p. ej. una cifra sin respaldo) y una
  que cambia la cita; acepta una buena; las mitades no comparten casos.
- Órdenes (todas a 0), con la salida pegada en RESULTADO.md: `pnpm contradicciones:validar`,
  `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval/contradicciones.test.ts`, `pnpm typecheck`, `pnpm lint`.
- **Prohibido llamar a la API de Anthropic o a la red.**

## Aceptación

- RESULTADO.md, con «## Skills usadas», da el recuento válido por mitad y tipo, y lista los descartes con su motivo.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.


## Reapertura (el encargo se contradecía: tú sí escribes las contradicciones)

El coordinador se equivocó al escribir «nada generado por un LLM»: el modelo que se evalúa es **Haiku**, y tú eres otro
modelo. **Escribe tú cada registro** después de leer la cita del caso, sin llamar a ninguna API y sin un guion que
derive los registros de forma mecánica. Además:
1. **Errores plausibles de un redactor**: frases fluidas, en el registro de la respuesta de oro, como el ejemplo de T16
   («el arrendador puede negar la prórroga» con la cita «se prorrogará obligatoriamente»). Añadir o quitar un «no» no
   puede ser la única técnica.
2. Campo **`motivo`**: una línea, qué dice la cita frente a qué afirma la línea contradicha. Sirve para que el
   coordinador revise; **nunca** se envía al modelo.
3. Campo **`pregunta`**: en los casos de un turno, la pregunta del caso **literal** (el validador lo comprueba); en los
   de VARIOS_TURNOS, una pregunta autónoma que escribes tú y que recoge el contexto de la conversación.
4. **Una batería vacía falla** (`pnpm contradicciones:validar` sale con error si no hay registros válidos). No es un
   mínimo, solo que no esté vacía.
5. Ejecuta las órdenes **en el propio worktree**, no en una copia, y pega la salida.

## Reapertura 2 (cobertura y mutaciones; la batería queda congelada)

Tu entrega está comiteada en la rama (`d9f1b5b`). **La batería está congelada**: sha256 de
`eval/cases/contradicciones-v1.jsonl` = `833f25f2ec650b5a72ee3dd8f3da4d5492ba97f14efbd81bc42c08d6af20ebe7`. El propietario
aprobó sellarla así y el coordinador leyó las 68 de la mitad final: **no la modifiques**; `git diff HEAD -- eval/cases/`
debe quedar vacío. Solo añades tests.

`pnpm verificar` falla: `eval/contradicciones.ts` llega al 59,8 % de líneas y al 65 % de ramas (umbral, 90 % por archivo).
- Localiza lo no cubierto con `pnpm test:cobertura` (con `DATABASE_URL` del Postgres local) y cúbrelo con tests que
  ejecuten **la batería real con el validador real**: los ids válidos exactos por mitad (71 y 68) y los 25 descartes con
  su motivo, más los casos de error (JSON inválido, mitades que comparten caso, cita alterada, batería vacía).
- Prohibidos los comentarios de exclusión de cobertura y las exclusiones en la configuración.
- **Mutaciones**: ejecuta Stryker solo sobre `eval/contradicciones.ts`
  (`node herramientas/pesado.mjs ejecutar -- pnpm exec stryker run --mutate eval/contradicciones.ts`) y pega la
  puntuación; debe superar el 85 %. Pega también la salida de `pnpm test:cobertura`.

## Reapertura 3 (tras T33: ids nuevos y mutaciones)

El coordinador rebasó tu rama sobre `main` con T33 (el auditor coteja las cifras completas con la cita de su marcador).
Con ese auditor, `pnpm contradicciones:validar` da **69 válidas en ajuste y 66 en la final, con 29 descartes**: las dos
contradicciones con dígitos de la mitad final dejaron de ser válidas, como se esperaba. La batería sigue congelada
(sha256 `833f25f2…20ebe7`; `git diff HEAD -- eval/cases/` vacío).
1. Actualiza solo las expectativas de `tests/eval/contradicciones.test.ts` (ids válidos por mitad y descartes con su
   motivo) a lo que da el validador real con este auditor.
2. Stryker de `eval/contradicciones.ts` por encima del 85 % (iba al 78 %), con tests de comportamiento, sin fijar
   textos de mensajes; pega la puntuación.
3. `pnpm verificar` en el propio worktree, con la salida pegada.
