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

# T40-HERRAMIENTAS-A02 · Ganchos y lanzador: hallazgos de A02

Complejidad: media (herramientas; sin producto)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Auditoría A02 (`docs/encargos/RECIBOS/20261211_A02-AUDITORIA/RESULTADO.md`), hallazgos P2-3, P2-4, P3-6, P3-7 y P3-8; reproducciones en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a02/tmp_codex`.
- Nota del coordinador (2.ª vez, T20 y T31): `codex.mjs lanzar` calcula `codex.diff` contra una base vieja cuando un
  encargo se reabre tras rebasar, y el recibo pasa de 1 MiB.

## Lo que hay que hacer

1. **D33, autoría mixta (P2-3)**: un commit con trailer `Autor-codigo: codex` que también lleva cambios de Claude no se
   pierde: el trailer admite una lista de rutas de Claude (p. ej. `Autor-claude: docs/…`) y `pendientesDeAuditar` los
   audita. Documenta el trailer en la skill `integrar-encargo` y en `auditoria-cruzada.md`.
2. **D32, falso positivo (P2-4)**: una orden que **lee** `DECISIONES.md` y escribe **otro** archivo no es una escritura
   protegida; solo cuenta si la ruta protegida es el destino de la escritura.
3. **D32, selectores de test (P3-6)**: `--test-name-pattern`, `-t` y similares forman parte de la clave del contador.
4. **D24 (P3-7)**: `Complejidad:` solo admite `baja|media|alta|muy alta`; otra cosa → `comprobar` falla.
5. **D32, documentación (P3-8)**: `gancho-advisor.md` explica que la orden protegida debe ir en una llamada posterior a la
   consulta (la respuesta del advisor aún no está en la transcripción).
6. **codex.diff**: `lanzar` calcula el diff contra el commit de `main` del que parte la rama en ese momento (`git
   merge-base`), no contra una base anterior; un test lo comprueba con una rama rebasada.

## Archivos que puedes tocar

`herramientas/lib/*`, `herramientas/gancho.mjs`, `herramientas/codex.mjs`, `.agents/skills/integrar-encargo/SKILL.md`,
`docs/conocimiento/paginas/auditoria-cruzada.md`, `docs/conocimiento/paginas/gancho-advisor.md`, `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`.

## Tests

- Primero en rojo, uno por punto. Los tests no dependen del `.git` del repositorio (si necesitan git, repositorio
  temporal propio).
- Órdenes (todas a 0), con la salida pegada: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint`.
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
