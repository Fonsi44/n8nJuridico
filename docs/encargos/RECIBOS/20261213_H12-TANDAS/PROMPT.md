# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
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

# H12-TANDAS · La tabla de tarjetas pasa a ser una puerta del lint

Complejidad: baja (enganchar una comprobación existente al lint, con sus tests)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- H09 (`fe95440`) creó `herramientas/lib/tarjetas.mjs` y `herramientas/tarjetas.mjs`. Los datos están en
  `herramientas/tarjetas.json` (120 tarjetas; lo escribe el coordinador) y la tabla generada en `docs/PLANES.md`.
- `node herramientas/tarjetas.mjs comprobar` no lo ejecuta ninguna puerta: si alguien desordena la tabla, cambia una
  viñeta de un plan o deja el bloque de `docs/PLANES.md` sin regenerar, nada lo detecta.
- El orden entre tarjetas va en sus dependencias (`depende`); la tanda solo agrupa. `siguientes` no cambia.

## Lo que hay que hacer

1. `node herramientas/saber.mjs lint` ejecuta también las comprobaciones de `tarjetas.mjs comprobar` (validación, cotejo
   con los planes y bloque de `docs/PLANES.md` al día) y falla, con sus mensajes, si hay problemas. Reutiliza la lógica
   de `herramientas/lib/tarjetas.mjs` (extrae a la librería lo que haga falta); no dupliques el cotejo.
2. Una línea en `docs/conocimiento/paginas/encargos-codex.md` (máximo 60 líneas): la tanda agrupa y el orden va en
   `depende`; el lint comprueba la tabla.

## Comprobación previa

- Rojo actual: con un bloque de `docs/PLANES.md` desfasado respecto a `herramientas/tarjetas.json`, `saber lint` sale a 0.

## Archivos que puedes tocar

`herramientas/lib/tarjetas.mjs`, `herramientas/lib/tarjetas.test.mjs`, `herramientas/tarjetas.mjs`,
`herramientas/saber.mjs`, `herramientas/lib/saber.test.mjs`, `docs/conocimiento/paginas/encargos-codex.md`,
`tmp_codex/RESULTADO.md`.

## Tests

- Test de la CLI o de la librería con una raíz temporal en `tmp_codex/` (sin depender de `.git`): el lint falla con la
  tabla generada desfasada, con un plan que define un id ausente de la tabla y con una dependencia inexistente; pasa
  con datos correctos.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint`, `node herramientas/tarjetas.mjs comprobar` y
  `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- No modificas `herramientas/tarjetas.json` ni `docs/PLANES.md`. Solo cambian los archivos permitidos. Ninguna llamada a
  APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
