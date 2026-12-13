# Mapa de la documentación

Todo lo que se decide, se aprende o se encarga queda aquí, en Markdown, versionado con git.
Adaptado del «segundo cerebro» de corpushonduras, en versión ligera (decisión D8).

## Dónde va cada cosa

| Qué | Dónde | Cómo |
|---|---|---|
| Decisión del propietario o técnica | [DECISIONES.md](DECISIONES.md) | Una fila: Id, Fecha, Quién, Regla. Con cita literal si es del propietario. Si cambia, se reescribe su fila; el porqué va en el commit. |
| Término del dominio | [GLOSARIO.md](GLOSARIO.md) | Una línea por término. |
| Algo aprendido y comprobado (API, fuente, herramienta) | `conocimiento/paginas/<slug>.md` | Frontmatter `titulo`, `fuentes`, `actualizado`. Máximo 60 líneas. Enlaces `[[slug]]`. |
| Error ya visto y su arreglo | `conocimiento/paginas/errores/<slug>.md` | Frontmatter `titulo`, `patron`, `causa`, `arreglo`, `actualizado`. |
| Mapa de todos los planes y su relación | [PLANES.md](PLANES.md) | Una fila por plan: archivo, dueño, estado y qué parte de la beta cubre. Se actualiza en el mismo commit que cambia un plan. |
| Diseño aprobado | `superpowers/specs/` | Lo escribe el brainstorming; no se toca sin aprobación. |
| Plan de implementación | `superpowers/plans/` | Tareas TDD. Las casillas se marcan al integrar. |
| Plan de empresa y de producto | `empresa/plan-de-empresa.md` | Producto, mercado, integraciones, economía y hoja de ruta por puertas. Cada afirmación lleva su etiqueta (medido, construido, maqueta, no existe, hipótesis). |
| Encargo a Codex y su recibo | `encargos/RECIBOS/<AAAAMMDD>_<TARJETA>/` | Solo `ENCARGO.md`, `INICIO.json`, `PROMPT.md`, `codex_salida.log`, `RESULTADO.md`, `codex.diff`, `META.json` y `REVISION.md`; nada de scripts. Ver [[encargos-codex]]. |
| Ciclo de trabajo que se repite | `.agents/skills/<nombre>/SKILL.md` (≤ 60 líneas, `name` = carpeta) | Guía corta que remite a su página; `.claude/skills` es un enlace a esa carpeta. |
| Algo que debe cumplirse siempre | Un test o una comprobación en `herramientas/` | No un texto: un texto se olvida. |

El índice de páginas, [conocimiento/indice.md](conocimiento/indice.md), lo genera
`node herramientas/saber.mjs indice`. `node herramientas/saber.mjs lint` comprueba frontmatter,
fuentes locales y enlaces. Para buscar: `rg -i "<tema>" docs/`.

## Reglas

- Topes que comprueba `saber.mjs lint`, con aviso desde el 80 %: CLAUDE.md ≤ 40 líneas sin contar el
  bloque de projectmem; DECISIONES.md ≤ 30 filas (al acercarse, se fusionan las que se solapan).
- Los documentos dicen solo lo vigente: nada de tachados (`~~`) ni `sustituye a` (D25; lo comprueba el lint).
  Si un texto jurídico lo necesita (`la Ley X sustituye a…`), va entre comillas invertidas y el lint lo ignora.
  Lo anterior está en git.

- Antes de investigar algo, busca si ya está: `rg -i "<tema>" docs/`.
- Lo verificado lleva su fuente (ruta del repo, URL oficial o ruta absoluta de otro proyecto local;
  el lint solo comprueba las del repo) y la fecha de la comprobación.
- Lo que no está verificado se dice («sin verificar»), no se omite.
- Esta documentación es **memoria del desarrollo**. El chat nunca responde desde aquí: responde
  solo con evidencia oficial recuperada y verificada en el momento (ver D4).
- projectmem (`.projectmem/`) es el registro de eventos de sesión. Las decisiones se anotan en
  los dos sitios: `add_decision` y una fila en DECISIONES.md.

## Estructura del repositorio

Lista cerrada del primer nivel (D26). `saber.mjs lint` rechaza cualquier otra entrada versionada o
pendiente de versionar. Para añadir una, primero va su fila aquí, con el porqué en el commit. Lo que está
en `.gitignore` (`node_modules/`, `.next/`, `graphify-out/`, `.env.local`…) no cuenta.

| Entrada | Qué va |
|---|---|
| `app/` | Next.js App Router: página del chat y `app/api/chat/route.ts` (SSE). |
| `web/` | Web pública y workspace: app Next independiente, con su `package.json`, su lockfile y su base `web` (`web/README.md`). Fuera del lint de la raíz; la CI la comprueba en su trabajo «web» y sus tests se aíslan en un esquema por archivo de pruebas. |
| `src/` | Código del producto. Subcarpetas fijadas en el plan: `domain`, `core`, `sources`, `cache`, `llm`, `pipeline`. |
| `tests/` | Tests de Vitest, en espejo de `src/`. `tests/live/` va contra las API reales y `tests/fixtures/`, con respuestas guardadas. |
| `eval/` | Abogado determinista: batería, juez, ejecutor y `PRERREGISTRO.md`. |
| `db/` | Migraciones SQL de Postgres (`db/migrations/`). |
| `docker-compose.yml` | Postgres 17 de desarrollo. |
| `package.json` | Manifiesto, scripts (`pnpm verificar`) y `packageManager`. |
| `pnpm-lock.yaml` | Versiones exactas instaladas. |
| `pnpm-workspace.yaml` | Ajustes de pnpm (`allowBuilds`). |
| `tsconfig.json` | TypeScript estricto. |
| `eslint.config.mjs` | ESLint sin excepciones. |
| `vitest.config.ts` | Configuración de los tests. |
| `next.config.ts` | Configuración de Next.js. |
| `stryker.config.json` | Mutaciones con Stryker (`pnpm mutar`; corte del 85 %). |
| `stryker.herramientas.json` | Mutaciones de `herramientas/lib` con el command runner (`pnpm mutar:herramientas`; corte del 70 %, fuera de `pnpm verificar`). |
| `.jscpd.json` | Código duplicado con jscpd (`pnpm duplicados`). |
| `knip.json` | Código y dependencias sin usar con knip (`pnpm sin-usar`, bajo demanda). |
| `.gitleaks.toml` | Reglas por defecto de gitleaks con una exención de ruta (`herramientas/tarjetas.json`, solo ids). |
| `.env.example` | Variables de entorno sin secretos (los reales, solo en `.env.local`). |
| `.gitignore` | Lo que no se versiona. |
| `docs/` | Segundo cerebro: este mapa, decisiones, glosario, conocimiento, spec, plan, recibos y el encargo inicial. |
| `herramientas/` | CLIs de desarrollo en Node sin dependencias (D13); la lógica pura y sus tests, en `herramientas/lib/`. |
| `lefthook.yml` | Ganchos de git con lefthook (`pnpm exec lefthook install` en cada clon). |
| `commitlint.config.mjs` | Formato del asunto de los commits. |
| `.github/` | CI de push y PR (`workflows/verificar.yml`) y mutaciones semanales (`workflows/mutaciones.yml`). |
| `.claude/` | Configuración de Claude Code del proyecto; `skills` es un enlace a `.agents/skills`. |
| `.codex/` | Configuración de Codex del proyecto (modelo, sin MCP). |
| `.agents/` | Skills del proyecto (`.agents/skills/`). |
| `.projectmem/` | Memoria de projectmem (los eventos no se versionan). |
| `.graphifyrc` | Configuración de graphify. |
| `.graphifyignore` | Lo que graphify no indexa. |
| `CLAUDE.md` | Reglas para Claude (≤ 40 líneas propias). |
| `AGENTS.md` | Reglas para Codex y otros agentes. |
