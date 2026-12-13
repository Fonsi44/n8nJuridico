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

# F1-INDICE · El exportador del índice saca todas las versiones con su intervalo (lectura mínima)

Complejidad: media (cambia el trozador y el exportador del índice; sin migración ni cambios en la carga ni en el chat)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjeta F1-INDICE del Plan 5 (`docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:45-46`): «exportar todas
  las versiones con intervalo e id `norma#bloque#version#parte`»; la consumen E4-INDICE (Plan 3) y P1-CONTRATOS (Plan 8).
- Inventario de un subagente (13/12/2026, sobre `main`); el coordinador verificó `trozos.ts:133,176`, `vigencia.ts:9-23` y
  `domain/types.ts:45`:
  - el trozador elige **una** versión por fecha (`src/indice/trozos.ts:133`, `versionEnFecha(bloque.versions, fecha)`),
    el id actual es `norma#bloque#parte` (`trozos.ts:176`) y el tipo `Trozo` solo tiene `fechaVigencia`
    (`trozos.ts:27-36`);
  - exportación a JSONL en `src/indice/exportar.ts:12-70` con CLI `src/indice/exportar-cli.ts`;
  - `BlockVersion {idNorma, fechaPublicacion, fechaVigencia, text}` (`src/domain/types.ts:29-34`); orden y desempate de
    versiones en `src/core/vigencia.ts:9-23`;
  - datos medidos: 578.791 bloques con 698.145 versiones (78.055 bloques con más de una).
- Decisiones del coordinador para este encargo:
  - **Lectura mínima:** solo el exportador. La carga (`src/indice/cargar.ts`), la tabla `boe_trozos`, la migración y la
    búsqueda del chat (`src/sources/boe/local.ts`) **no** cambian; irán en un encargo posterior con F1-FUTURAS.
  - `version` = `<fechaVigencia>~<los 12 primeros hex del sha256 del texto de la versión>`: estable aunque luego
    aparezca una versión intermedia (un ordinal cambiaría y las citas fijadas a versión apuntarían a otro texto) y única
    por texto. La spec del motor (§6.8, `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:198`) fija el
    formato del id, no el de `version`.
  - Intervalo `[vigenteDesde, vigenteHasta)` según el orden de `esPosterior` (`src/core/vigencia.ts:17-23`):
    `vigenteDesde` = `fechaVigencia` de la versión; `vigenteHasta` = `fechaVigencia` de la siguiente; para la última, `null`. El
    exportador no tiene la fecha de derogación (solo el booleano `derogada`, `exportar.ts:18`, `trozos.ts:23,33`): una
    norma derogada conserva `derogada: true` en cada trozo, y `vigenteHasta: null` no significa «vigente» si
    `derogada` es verdadero (dilo en el comentario del tipo). Dos versiones con la misma
    `fechaVigencia`: la que pierde el desempate queda con intervalo vacío (`vigenteHasta = vigenteDesde`), explícito.
  - Dos versiones del mismo bloque con la misma `fechaVigencia` y el mismo texto darían la misma `version`: se funden en
    una (es el mismo texto) y los ids deben ser únicos por bloque.
  - La forma por defecto del exportador debe seguir produciendo lo que consume hoy la carga (o un modo nuevo explícito
    para todas las versiones): `cargar.ts` no puede romperse ni cambiar de resultado. `prefijoPara` y `partir` no
    cambian (los `sha256` de los trozos vigentes deben ser los mismos, por los embeddings de T57).

## Lo que hay que hacer

1. En `src/indice/trozos.ts`, un modo que genere los trozos de **todas** las versiones de cada bloque, con id
   `norma#bloque#version#parte`, `version`, `vigenteDesde` y `vigenteHasta`.
2. En `src/indice/exportar.ts`, la opción de exportar ese modo a JSONL, sin cambiar la salida por defecto. La CLI no
   cambia en este encargo.
3. Tests primero, en rojo.

## Comprobación previa

- Rojo actual: no existe modo de todas las versiones; un bloque con dos versiones exporta un solo trozo con id sin
  versión (comprobable con el fixture de `tests/indice/trozos.test.ts:249-257`, que ya tiene una versión futura).

## Archivos que puedes tocar

`src/indice/trozos.ts`, `src/indice/exportar.ts`, `tests/indice/trozos.test.ts`,
`tests/indice/exportar.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/indice/trozos.test.ts`: bloque con tres versiones → tres familias de trozos con su `version`, intervalos
  encadenados y el último con `vigenteHasta: null` (con `derogada` sin cambios); al añadir una
  versión intermedia, las `version` de las demás no cambian; empate de `fechaVigencia` con intervalo vacío explícito; dos versiones idénticas se
  funden; ids únicos por bloque (propiedad con fast-check); el modo por defecto da exactamente los mismos trozos y `sha256` que antes (regresión).
- `tests/indice/exportar.db.test.ts`: la exportación del modo nuevo escribe una línea por versión y parte; la de por
  defecto, igual que antes.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/indice/trozos.test.ts`, `pnpm verificar --sin-mutantes` (base temporal
  propia) y `pnpm mutar --mutate src/indice/trozos.ts,src/indice/exportar.ts` con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- `cargar.ts`, `local.ts` y `exportar-cli.ts` sin cambios; mismos `sha256` en el modo por defecto. La rama abierta
  `codex/embeddings` toca solo `src/indice/embeber*.ts`, disjunta de esta lista. Solo cambian los archivos permitidos.
  Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
