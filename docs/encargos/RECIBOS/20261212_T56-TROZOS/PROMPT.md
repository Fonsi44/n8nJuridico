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
