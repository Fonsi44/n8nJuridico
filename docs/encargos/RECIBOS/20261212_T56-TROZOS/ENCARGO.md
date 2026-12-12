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
