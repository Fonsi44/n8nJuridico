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

# T51-INTEGRAR-A04 · `integrar` admite un lote ya verificado y el corte alcanza a los nietos de subdirectorios

Complejidad: baja (dos casos que faltan en T49)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Auditoría A04 (`docs/encargos/RECIBOS/20261212_A04-AUDITORIA/RESULTADO.md`, hallazgos 5 y 6):

- **P2**: cuando la verificación en modo push dice «producto ya verificado» (T47: la huella del producto no cambió y no
  se ejecuta Stryker), `integrar` (T49) exige igualmente un informe JSON de Stryker recién producido y falla con
  «verificar push no produjo el informe JSON de Stryker», aunque el lote no tenga archivos puntuables. Los commits
  documentales reales `68f35ea` y `cc27cdd` comparten huella.
- **P3**: sin PID del bróker, la búsqueda de procesos por directorio exacto del worktree deja fuera a un nieto huérfano
  cuyo directorio es un **subdirectorio** del worktree (`herramientas/lib/codex.mjs:156-170`; reproducción de A04 con un
  doble de `lsof`: devuelve `[900001]` y deja fuera `900002`).

## Lo que hay que hacer

1. Tras su propia verificación completa, `integrar` guarda las puntuaciones de Stryker **por archivo** con la huella del
   producto como clave (junto a la marca de T47, en `~/.local/state/n8njuridico/`). Si una verificación posterior dice
   «producto ya verificado en <oid>», lee esas puntuaciones y aplica el umbral del 85 % a los archivos puntuables del
   lote (los que casan con los patrones `mutate` de la configuración de Stryker). Si no hay puntuaciones guardadas para
   esa huella, **fuerza** una verificación completa en vez de fallar: añade a `verificar.mjs push` una opción explícita
   (p. ej. `--forzar-producto`) que ignora la marca de T47, y úsala; nunca borres marcas. Un lote solo documental (sin archivos
   puntuables) se integra sin informe.
2. **La puerta de main limpio** no cuenta los cambios bajo `docs/encargos/RECIBOS/` (los recibos que escriben los
   encargos en curso): hoy `integrar` se bloquea en cuanto hay un encargo corriendo o una tarjeta reabierta con sus
   recibos versionados (`herramientas/codex.mjs:426-427`, `git status --porcelain --untracked-files=no`).
3. La búsqueda por directorio incluye los procesos cuyo directorio está **dentro** del worktree (prefijo de ruta con
   separador, sin confundir `…-wt-a` con `…-wt-ab`).

## Comprobación previa

El coordinador leyó los dos hallazgos completos en el recibo de A04 y comprobó que `68f35ea` y `cc27cdd` comparten
huella con `huellaProducto` (también `055053c` y `6df996b`).

## Archivos que puedes tocar

`herramientas/codex.mjs`, `herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`, `herramientas/verificar.mjs`,
`herramientas/lib/verificar.mjs`, `herramientas/lib/verificar*.test.mjs`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.
El directorio de puntuaciones y marcas es un parámetro (variable de entorno o argumento): los tests usan uno temporal,
nunca `~/.local/state`, que está fuera de tus rutas de escritura a propósito.

## Tests

- Primero en rojo: un lote documental con «producto ya verificado» se integra sin informe de Stryker; un acierto de
  la caché con archivos puntuables usa las puntuaciones guardadas, y sin ellas fuerza la verificación completa; con un
  recibo modificado bajo `docs/encargos/RECIBOS/`, `integrar` no se bloquea; un nieto con
  directorio en un subdirectorio del worktree entra en la lista; `…-wt-ab` no cuenta como dentro de `…-wt-a`.
- Repositorios git temporales para `integrar`. Órdenes (todas a 0), con la salida pegada:
  `node --test herramientas/lib/*.test.mjs` (también con `GIT_DIR=/nonexistent`) y `node herramientas/saber.mjs lint`.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
