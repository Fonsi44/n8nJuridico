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

# G-CLAVES-LLAVERO · Adaptador del Llavero de macOS para la clave maestra en desarrollo

Complejidad: media (adaptador de sistema; nunca toca el llavero del usuario)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- G-CLAVES (`ee0561d`) dejó el puerto del almacén y la clave maestra (`src/expediente/claves/almacen.ts`,
  `src/expediente/claves/sobre.ts`, tipo `Maestra` con `id` y `clave`) y un adaptador en memoria
  (`src/expediente/adaptadores/claves-memoria.ts`). Spec del motor §11: clave maestra en el Llavero en desarrollo; KMS o
  gestor de secretos en producción.
- Decisiones del coordinador:
  - El adaptador guarda y lee la clave maestra con `security add-generic-password` / `find-generic-password -w` /
    `delete-generic-password`, **siempre con la ruta de un llavero explícita**; nunca sin ella (sin ruta, `security`
    escribe en el llavero del usuario).
  - Servicio fijo `n8njuridico-maestra` y cuenta = id de la maestra; la clave en base64.
  - Los tests crean un llavero temporal propio (`security create-keychain -p <aleatoria> <ruta en tmp_codex>`), lo
    desbloquean y lo borran al terminar (también si fallan); en sistemas distintos de macOS, o si el sandbox no deja
    ejecutar `security`, se omiten con un motivo explícito, y lo dices en el RESULTADO.
  - El secreto nunca aparece en argumentos registrados ni en la salida: pásalo por la entrada estándar si `security` lo
    admite, o explica la alternativa.

## Lo que hay que hacer

1. `src/expediente/adaptadores/llavero.ts`: crear, leer y borrar la clave maestra en un llavero dado.
2. Tests primero, en rojo.

## Comprobación previa

- Módulo nuevo, sin rojo previo.

## Archivos que puedes tocar

`src/expediente/adaptadores/llavero.ts`, `tests/expediente/adaptadores/llavero.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- En un llavero temporal: guardar, leer (misma clave), borrar (ya no se lee); una ruta de llavero vacía o ausente se
  rechaza antes de llamar a `security`; el llavero del usuario no cambia (lista de elementos del servicio antes y
  después, vacía).
- Órdenes, a 0 y pegadas: `pnpm test -- tests/expediente/adaptadores/llavero.test.ts`, `pnpm verificar --sin-mutantes` y
  `pnpm mutar --mutate src/expediente/adaptadores/llavero.ts` con el archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ninguna dependencia nueva; el llavero del usuario no se toca; ningún secreto en el repo ni en los registros. Solo
  cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
