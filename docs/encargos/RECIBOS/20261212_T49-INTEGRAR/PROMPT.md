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

# T49-INTEGRAR · Normas fijas en todo encargo, comprobación previa obligatoria e integración por lotes en una orden

Complejidad: alta (todo el ciclo de encargos pasa por aquí)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Auditoría del procedimiento (`docs/evidencia/2026-12-12-auditoria-procedimiento.md`), propuestas 3, 4 y 5, aprobadas
por el propietario («sí, aplica las propuestas 1 a 6»):

- 5 de 19 reaperturas fueron por el entorno de verificación (tests que dependen del `.git`, una herramienta que importa
  TypeScript) y T46 usó el Postgres de Homebrew del propietario porque su encargo no lo prohibía: normas que el
  coordinador reescribe a mano en cada encargo y a veces olvida.
- Otras 5 reaperturas vinieron de encargos con suposiciones sin comprobar (un test en rojo imposible, topes mal
  redactados, cifras sin fuente).
- La integración se hace con un guion temporal (`integrar.sh`, en el borrador del coordinador, copiado abajo en lo
  esencial) y `REVISION.md` se escribe a mano; al cortar por tiempo, `lanzar` apaga el bróker pero no sus procesos
  hijos (esta noche quedó un Stryker huérfano cargando el Mac).

Guion actual, por encargo: restaura `.projectmem/summary.md` en el worktree; `git add -A` y commit con el asunto, el
cuerpo y el trailer `Autor-codigo: codex` (y `Autor-claude: <rutas>` si el coordinador tocó algo); `git rebase main`;
verifica en modo push (`echo "refs/heads/main <oid> refs/heads/main 0000…" | node herramientas/verificar.mjs push`);
`git merge --ff-only codex/<slug>` en main.

## Lo que hay que hacer

1. **Normas fijas** en `REGLAS` (`herramientas/lib/codex.mjs`), que ya se antepone a todo prompt: los tests no dependen
   del `.git` del repositorio (se comprueban también con `GIT_DIR=/nonexistent`); las herramientas (`herramientas/`)
   son Node puro y no importan TypeScript del producto; **Postgres solo el del proyecto** (docker, `127.0.0.1:5433`,
   esquema propio), nunca otro servidor de la máquina; Stryker solo de los archivos del encargo, con su umbral (≥ 85 %),
   y `pnpm verificar --sin-mutantes` (nunca el Stryker global); prohibido llamar a la API de Anthropic.
2. **Comprobación previa** (`comprobarEncargo`): el encargo debe tener una sección `## Comprobación previa` con lo que el
   coordinador comprobó antes de lanzar (que el test en rojo falla con el código actual, la fuente de cada cifra, que
   no hay contradicciones). Sin ella, «encargo NO listo». Añádela a `docs/encargos/PLANTILLA_ENCARGO.md` y al encargo
   de auditoría que genera `encargoAuditoria` (`herramientas/lib/auditoria.mjs:59`), con un test: un encargo de
   auditoría recién generado pasa `comprobar`.
3. **`node herramientas/codex.mjs integrar <TARJETA>… [--autor-claude <rutas>]`**: para cada tarjeta, en orden, exige
   un `REVISION.md` con `integrar la rama: SÍ` y un bloque `## Commit` (primera línea: el asunto; después, el cuerpo).
   Si falta, escribe un esqueleto (con ese bloque, desde `META.json` y `RESULTADO.md`) y se detiene para que el
   coordinador lo complete. **Antes del primer commit**, valida el mensaje de cada tarjeta con la misma regla que el
   gancho `commit-msg` (`lefthook.yml`); si alguno falla, no comitea nada. Después: restaura `summary.md`; comitea con
   el mensaje y el trailer; rebasa sobre la punta anterior. Al final, **una sola** verificación en modo push de la
   última punta; si pasa, imprime la puntuación de Stryker **por archivo** de los archivos que tocó cada tarjeta
   (del informe JSON del Stryker global de esa verificación) y **falla si alguno está por debajo del 85 %**; si todo
   pasa, `merge --ff-only` y `cerrar` de cada una. Si la verificación falla, informa de la comprobación que falló y no
   toca `main` (el coordinador repite con menos tarjetas). Un conflicto detiene el lote sin tocar `main`.
4. **`lanzar`**: al cortar por tiempo o por señal, **lista primero** todos los descendientes del hijo y del bróker
   (también nietos como Stryker) y después los termina: SIGTERM y, tras un margen, SIGKILL a los que sigan vivos. Si no
   hay PID del bróker, busca los procesos cuyo directorio es el worktree. Comprobado por el coordinador: en T44
   (`META.json`: `vencido: true`, `broker_cerrado: true`) el bróker se dio por cerrado y siguió vivo con su Stryker.
5. Actualiza las skills `.agents/skills/encargo-codex/SKILL.md` e `integrar-encargo/SKILL.md` con lo nuevo.

## Comprobación previa

El coordinador comprobó: `REGLAS` existe y se antepone (`componerPrompt`, `herramientas/lib/codex.mjs:67-69`);
`apagarBroker` mata solo el PID del bróker (`herramientas/codex.mjs:140-150`); la plantilla es
`docs/encargos/PLANTILLA_ENCARGO.md`; el encargo de auditoría lo genera `encargoAuditoria`; el modo push verifica solo la punta (`verificarPush`, `herramientas/verificar.mjs:191-202`).

## Archivos que puedes tocar

`herramientas/codex.mjs`, `herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`,
`herramientas/lib/auditoria.mjs`, `herramientas/lib/auditoria.test.mjs`, `herramientas/lib/procesos.mjs`
(nuevo, si lo necesitas) y su test, `docs/encargos/PLANTILLA_ENCARGO.md`, `.agents/skills/encargo-codex/SKILL.md`,
`.agents/skills/integrar-encargo/SKILL.md`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo: un encargo sin «## Comprobación previa» no está listo; `REGLAS` contiene las normas nuevas;
  `integrar` con dos tarjetas hace una sola verificación (doble de la verificación) y, si falla, `main` no se mueve; un
  hijo que lanza un nieto que ignora SIGTERM queda sin procesos tras el corte; un mensaje que no cumple la regla de
  `commit-msg` detiene el lote antes del primer commit; un archivo de una tarjeta por debajo del 85 % hace fallar el lote.
- Repositorios git temporales para los tests de `integrar`, nunca el del proyecto. Órdenes (todas a 0), con la salida
  pegada: `node --test herramientas/lib/*.test.mjs` (también con `GIT_DIR=/nonexistent`) y
  `node herramientas/saber.mjs lint`. No ejecutes Stryker ni `pnpm verificar`.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
