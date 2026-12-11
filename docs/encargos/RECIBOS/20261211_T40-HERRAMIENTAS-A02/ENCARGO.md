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
