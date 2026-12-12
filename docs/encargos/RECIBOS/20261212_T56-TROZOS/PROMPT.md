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

# T56-TROZOS · Fichero de trozos del BOE por artículo, con jerarquía, troceado y huella

Complejidad: alta (es la unidad que indexarán todos los brazos de recuperación)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- La copia propia del BOE está en Postgres (`source_docs`, `source_blocks` con `copy_position`; 12.504 normas). El plan
  de `docs/conocimiento/paginas/recuperacion.md` indexa por artículo con su jerarquía.
- Medido por el coordinador en 100 normas reales al azar (tokenizador oficial de OpenAI, `cl100k_base`): 5.369 bloques,
  1,94 M tokens, 3,93 bytes por token; el 0,19 % de los bloques pasa del límite de entrada de los embeddings de OpenAI
  (**8.192 tokens**, guía oficial de embeddings), con un máximo de 42.905.
- Tokens por bloque en esa muestra: p50 178, p90 725, p99 3.209; el reordenador local de corpushonduras leía 1.280
  tokens o 3.000 caracteres por candidato. **2.625 bloques de la copia** tienen su última versión con entrada en vigor
  futura: «la última» no es «la vigente hoy». En la copia hay bloques de muchos tipos (prefijos `a` 305.068, `ci-`,
  `s`, `ar-`, `da-`, `df-`, `art`, `pr`…) y 2.009 normas derogadas.

## Lo que hay que hacer

1. `src/indice/trozos.ts` (lógica pura) y `src/indice/exportar-cli.ts` (entrada fina): leen de la copia de Postgres y
   escriben un JSONL con un trozo por bloque de la **versión vigente en una fecha de referencia** (argumento obligatorio),
   elegida con `src/core/vigencia.ts` como hace el chat; los bloques sin versión vigente en esa fecha no entran. Un
   manifiesto junto al JSONL guarda la fecha, el número de trozos y la huella del fichero. Entran todos los tipos de
   bloque; cada trozo lleva `derogada: true|false` de su norma (la recuperación puede encontrarla; el chat decide). Campos: `id` (`norma#bloque#parte`),
   `normaId`, `blockId`, `parte`, `fechaVigencia`, `texto` y `sha256` del texto.
2. **Texto con su jerarquía**: «<título de la norma> › <título del bloque>» en la primera línea y después el texto.
3. **Troceado**: un trozo (prefijo incluido) no pasa de **8.000 bytes** (≈ 2.000 tokens; garantiza el límite de 8.192
   tokens de OpenAI sin tokenizador). Un bloque mayor se parte por párrafos (saltos de línea), cada parte con el prefijo;
   solo se corta dentro de un párrafo si ese párrafo solo pasa del límite.
4. El orden del fichero es estable (por norma y `copy_position`) y el resultado es idempotente: dos ejecuciones dan el
   mismo fichero byte a byte. `pnpm indice:exportar <salida.jsonl>`.

## Comprobación previa

El coordinador midió la muestra (Antecedentes) y comprobó el límite de 8.192 en la guía oficial de embeddings de
OpenAI; las columnas de la copia, en `db/migrations/003_boe_copy.sql` y `src/cache/repo.ts`.

## Archivos que puedes tocar

`src/indice/*` (nuevo), `tests/indice/*` (nuevo), `package.json` (solo el script), `docs/conocimiento/paginas/recuperacion.md` (una línea con el formato del fichero),
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo: un bloque corto da un trozo con el prefijo; uno de 20.000 bytes en párrafos de 500 da 3 partes de
  ≤ 8.000 bytes con el prefijo y sin cortar párrafos; una versión futura no entra; la fecha de referencia cambia el trozo; dos ejecuciones dan el mismo fichero; solo entra la última versión. Contra el **Postgres
  del proyecto** con un esquema propio (nunca las tablas `public`, que tienen la copia real).
- Órdenes (todas a 0), con la salida pegada: los tests del área, `pnpm typecheck`, `pnpm lint`, Stryker de
  `src/indice/trozos.ts` (≥ 85 %) y `pnpm verificar --sin-mutantes`. **Sin red.**

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos. La aceptación final es una exportación real
  del coordinador sobre la copia.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (jerarquía completa desde los bloques de encabezado; sin encabezados sueltos ni trozos vacíos)

Aceptación real del coordinador sobre la copia (fecha 2026-12-12): 610.132 trozos de 12.436 normas, máximo 8.000 bytes,
dos exportaciones idénticas. El propietario pidió cuidar dónde se corta («es muy importante saber cortar donde toca»).
Comprobado en la copia:

- Los encabezados son bloques propios, en orden de `copy_position`: en la LAU, `ti` «TÍTULO I / Ámbito de la ley», `tii`
  «TÍTULO II / De los arrendamientos de vivienda», `ci` «CAPÍTULO I / Normas generales», `cii` «CAPÍTULO II / De la
  duración del contrato»… Los textos más cortos del fichero son esos encabezados (2.726 «CAPÍTULO I / Disposiciones
  generales», 782 «TÍTULO I…», 607 «TÍTULO PRELIMINAR…», 484 «Sección 1.ª…») y hay 881 trozos vacíos.
- Los bloques partidos son sobre todo preámbulos (`pr`, `preambulo`: ~3.950), anexos (`ai`, `an`, `ani`, `A`: ~2.250) y
  ~3.300 artículos.

1. **Prefijo con la jerarquía completa**: recorriendo los bloques en orden, se mantiene la pila de encabezados vigentes
   (LIBRO, PARTE, TÍTULO, CAPÍTULO, SECCIÓN, SUBSECCIÓN, reconocidos por el texto del encabezado y su nivel) y cada trozo
   lleva «norma › título › capítulo › sección › bloque» (solo los niveles que existan; un encabezado de un nivel cierra
   los inferiores).
2. **Los bloques de encabezado no son trozos.**
3. **Los trozos con texto vacío no entran.**
4. Lo demás no cambia (fecha de referencia, 8.000 bytes con el prefijo, párrafos, manifiesto, idempotencia).

Tests en rojo primero, con un fixture que imite la LAU real (preámbulo, TÍTULO I, artículos, TÍTULO II, CAPÍTULO I…):
el artículo 9 lleva «Ley… › TÍTULO II De los arrendamientos de vivienda › CAPÍTULO II De la duración del contrato ›
Artículo 9»; un TÍTULO nuevo cierra el capítulo anterior; los encabezados y los vacíos no salen. Tu rama ya tiene el
commit de `integrar`: deja tus cambios sin comitear encima. Órdenes, todas a 0 y con la salida pegada: `pnpm typecheck`,
`pnpm lint`, los tests del área y Stryker de `src/indice/trozos.ts` (≥ 85 %).

## Reapertura 2 (encabezados con contenido: medido en la copia real)

La exportación real de la versión 2 falla: `La jerarquía de BOE-A-1990-2728#anii no deja espacio para un trozo de 8000
bytes`. En esa norma `ci` («CAPÍTULO PRIMERO / Características técnicas…») mide 50.708 bytes y `cii` 62.708: son capítulos
**con su contenido**, no encabezados, y su texto entero acaba en el prefijo. Medido por el coordinador sobre toda la copia:
84.538 bloques empiezan como encabezado (LIBRO, PARTE, TÍTULO, CAPÍTULO, SECCIÓN, SUBSECCIÓN); mediana 45 bytes, p99
276; 819 pasan de 300 bytes y 643 de 1.000.

1. Un bloque es **encabezado** solo si su texto vigente cabe en **300 bytes**. Si no, es contenido y se trocea como
   cualquier bloque; su primera línea (el rótulo «CAPÍTULO …») sí actualiza la pila para los bloques que le siguen.
2. Cada encabezado aporta al prefijo como mucho su rótulo y su título (las dos primeras líneas), recortadas a 200 bytes.
3. El prefijo completo (norma incluida) no pasa de **1.000 bytes**: si se pasa, se recortan primero los niveles
   intermedios y nunca el del bloque.

Tests en rojo primero con un fixture que imite `BOE-A-1990-2728` (capítulos de 50 KB dentro de un anexo): exporta sin
error, los capítulos largos salen como trozos y ningún prefijo pasa de 1.000 bytes; el de la LAU sigue igual. Tu rama ya
está sobre el T54 corregido (typecheck y lint a 0): deja tus cambios sin comitear encima. Órdenes, a 0 y pegadas:
`pnpm typecheck`, `pnpm lint`, tests del área y Stryker de `src/indice/trozos.ts` (≥ 85 %).
4. **Reinicio de la pila**: un bloque de disposición (título «Disposición …»), anexo («ANEXO …»), preámbulo o firma
   **vacía la pila** de encabezados: no hereda el último TÍTULO o CAPÍTULO. Un anexo encabeza lo que le sigue hasta el
   siguiente anexo o el final (en `BOE-A-1990-2728`, `ci` y `cii` van bajo «ANEXO I» y `anii` no lleva ningún capítulo).
   Los ids no son fiables (la disposición final segunda de esa norma tiene id `segunda`): decide por el título y la
   primera línea. El XML del BOE trae `tipo="encabezado|precepto|preambulo|firma"`, pero la copia no lo guarda y en la
   muestra 134 de 1.062 «encabezados» traen contenido: no te apoyes en él.

Tests en rojo añadidos: la «Disposición adicional primera» de la LAU no lleva TÍTULO ni CAPÍTULO; en el fixture de
1990-2728, `ci` va bajo ANEXO I y `anii` no lleva capítulo. Aceptación del coordinador sobre el fichero entero: el prefijo
más largo en bytes; 0 trozos «Disposición…» con TÍTULO o CAPÍTULO en el prefijo; 20 prefijos al azar leídos; normas sin
trozo explicadas.
