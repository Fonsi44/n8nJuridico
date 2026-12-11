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

# T30-CI · CI ligera con caché de pnpm y Stryker semanal

Complejidad: media (workflow de GitHub Actions y etapas seleccionables en verificar.mjs)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- `.github/workflows/verificar.yml` tiene **un solo trabajo** en `ubuntu-latest` (repositorio privado: runner gratuito de
  2 núcleos) que ejecuta en serie `node herramientas/verificar.mjs todo`: gitleaks, osv-scanner, lychee, actionlint,
  typecheck, lint, cobertura (con el servicio `postgres:17` de T26), jscpd y Stryker. Primera ejecución medida (run
  48826318939): preparación y dependencias en 35 s; `verificar.mjs todo`, la mayor parte.
- El propietario pide **caché de pnpm** y **dividir en paralelo**. Nada de pago: solo runners gratuitos (plan privado,
  2.000 min al mes). La cola de pesados (`herramientas/pesado.mjs`) ya adapta los procesos a los núcleos del runner.
- `herramientas/verificar.mjs` y `docs/conocimiento/paginas/ganchos.md` y `calidad.md` describen la verificación.

## Lo que hay que hacer

Decisión del propietario: **la CI hace lo que aporta una máquina limpia y deja Stryker al pre-push**, con una
ejecución **semanal** programada de Stryker en la CI. Stryker ya se ejecuta en el Mac en cada pre-push; repetirlo en un
runner de 2 núcleos era lo que más tiempo y minutos gastaba (la primera ejecución pasó de 30 min).

1. **Etapas seleccionables** en `verificar.mjs`: además de `todo` (sin cambios; es lo que usa el pre-push), un grupo
   `ci` = todo **menos** Stryker (gitleaks, osv-scanner, lychee, actionlint, typecheck, lint, cobertura con Postgres,
   jscpd, saber lint y tests de herramientas), y un grupo `mutaciones` = solo Stryker. Un test comprueba que `ci` ∪
   `mutaciones` es exactamente `todo`, a partir de la lista de comprobaciones (función pura).
2. **Workflow de push y PR**: ejecuta `verificar.mjs ci`. Puede dividirse en dos trabajos en paralelo (seguridad, y
   estático con pruebas) si así baja el tiempo de reloj; decide con los tiempos y justifícalo.
3. **Workflow semanal** (`schedule`, una vez por semana, y `workflow_dispatch` para lanzarlo a mano): ejecuta
   `verificar.mjs mutaciones` con el servicio `postgres:17`.
4. **Caché de pnpm**, con el orden comprobado por el coordinador en la documentación de `actions/setup-node`
   (Context7): `pnpm/action-setup` va **antes** que `actions/setup-node` con `cache: 'pnpm'` (hoy están al revés). Anota
   la duración del paso de dependencias antes y después; si la caché no lo acelera, dilo.
5. `concurrency` por rama con `cancel-in-progress` **solo fuera de `main`** (en `main` cada push tiene su veredicto).
6. **Progreso visible**: `verificar.mjs` imprime el inicio, el fin y la duración de cada etapa en cuanto ocurre (hoy no
   imprime nada hasta terminar: la CI cancelada a los 39 min no dejó ni una línea de qué etapa iba).
7. **`timeout-minutes`** en cada trabajo (por defecto son 6 h): 20 en el de push y 90 en el semanal.
8. **El semanal va en un archivo propio** `.github/workflows/mutaciones.yml` (así un fallo de condición no vuelve a meter
   Stryker en cada push); si la comprobación de estructura (D26) exige mapearlo, añádelo a `docs/README.md`.
9. **Aceptación real, la hace el coordinador**: tu sandbox no puede subir ramas. El workflow ya se dispara con
   `pull_request`; el coordinador abrirá un PR en borrador desde `codex/ci` y medirá la ejecución. El semanal (`schedule`)
   solo corre desde `main`: el coordinador lo lanzará a mano una vez tras integrar.
10. Documenta en `ganchos.md` y `calidad.md` qué hace el pre-push, qué hace la CI y qué hace la ejecución semanal.

## Archivos que puedes tocar

`.github/workflows/verificar.yml`, `.github/workflows/mutaciones.yml` (nuevo), `docs/README.md` (solo el mapa), `herramientas/verificar.mjs`, `herramientas/lib/*` (solo si sacas la lista de
comprobaciones a una función pura, con su test), `docs/conocimiento/paginas/ganchos.md`,
`docs/conocimiento/paginas/calidad.md`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo: la unión de los grupos es igual a `todo` y cada grupo ejecuta solo lo suyo (`node --test`).
- Órdenes (todas a 0), con su salida pegada en RESULTADO.md: `node --test herramientas/lib/*.test.mjs`, `actionlint`,
  `node herramientas/saber.mjs lint`, y cada grupo nuevo en local (`node herramientas/verificar.mjs estatico`, etc.).
- Prohibido llamar a la API de Anthropic.

## Aceptación

- RESULTADO.md, con «## Skills usadas», resume cada punto. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
