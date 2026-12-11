# T02-VIGENCIA · Qué versión de un bloque aplica en una fecha

Complejidad: media (una función pura con reglas exactas, pero es el núcleo de la corrección jurídica: empates, mismo día, derogaciones)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 2 (lee también «Global Constraints» y «Review Focus» 2)

## Antecedentes

- La Tarea 1 está integrada. Los tipos `IsoDate` (con marca, solo los crea `parseIsoDate`), `NormaMeta`, `Block`,
  `BlockVersion` y `Vigencia` están en `src/domain/types.ts`. No los cambies.
- Búsquedas `rg -i "vigencia" docs/` y `pjm search vigencia`:
  - `docs/conocimiento/paginas/boe-api.md`: la derogación de una norma llega en `/metadatos` como `fecha_derogacion`.
    Por ejemplo, la Ley 30/1992 (`BOE-A-1992-26318`) tiene `fecha_derogacion` 20210402 y `vigencia_agotada` S.
  - Un artículo derogado dentro de una norma vigente aparece como una **versión nueva** con el texto
    «Artículo 38. Competencia. (Derogado)» (LAU, `BOE-A-1994-26003`, a38).
  - Lección de corpushonduras (spec §9): que un artículo aparezca en el texto consolidado no prueba que esté vigente.
- Aún no hay fixtures del BOE (llegan en la Tarea 5). Construye los objetos de prueba a mano dentro del test, con los
  identificadores y textos reales de arriba. Las fechas de las versiones son de ejemplo y deben decirlo en un comentario.
- Comparar fechas: `IsoDate` es `AAAA-MM-DD`, así que la comparación de cadenas (`<`, `>=`) es cronológica.
- La normalización completa de textos es la Tarea 3 (`src/core/normalize.ts`) y todavía no existe. Aquí basta con
  `trim()` y convertir cada tramo de espacios en blanco (incluidos los saltos de línea) en un espacio. **No** quites
  tildes, mayúsculas ni puntuación (Global Constraints, §5.3).

## Lo que hay que hacer

Crear `export function resolveVigencia(norma: NormaMeta, block: Block, refDate: IsoDate): Vigencia;` en
`src/core/vigencia.ts`. Es una función pura: sin red, sin reloj, sin mutar sus argumentos.

Reglas, en este orden:
1. Si `norma.anulada` → `{ kind: 'norma_anulada' }`.
2. Si `norma.fechaDerogacion !== null` y `refDate >= norma.fechaDerogacion` → `{ kind: 'norma_derogada', desde: norma.fechaDerogacion }`.
3. Entre las versiones con `fechaVigencia <= refDate`, elige la de `fechaVigencia` mayor; si empatan, la de
   `fechaPublicacion` mayor. Si no hay ninguna → `{ kind: 'no_vigente_en_fecha' }`.
4. Si el texto de esa versión, normalizado como se dice arriba, cumple
   `/^(Artículo|Disposición)[^()]{0,200}\((Derogad[oa]|Sin contenido)\)\s*$/` →
   `{ kind: 'articulo_derogado', desde: <fechaVigencia de esa versión> }`. Si no → `{ kind: 'vigente', version }`.

Además:
- `vigenciaAgotada` **no** decide nada por sí sola, porque no lleva fecha. Añade un test que lo demuestre: una norma
  con `vigenciaAgotada: true`, sin `fechaDerogacion` y no anulada → `vigente`.
- `block.versions` puede llegar desordenado. Un test con las versiones en orden inverso debe dar el mismo resultado.
- Comentario de cabecera de una línea: `// NUEVO-PORQUE: ...`, explicando por qué existe el archivo.

## Archivos que puedes tocar

`src/core/vigencia.ts`, `tests/core/vigencia.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.
También `node_modules/` y `.pnpm-store/`, que están ignorados. Todo lo demás es solo lectura.

## Tests

En `tests/core/vigencia.test.ts`, primero en rojo y en este orden:
- Bloque con tres versiones de vigencia `1995-01-01`, `2013-06-06` y `2019-03-06`:
  - con `refDate` `2024-03-01` → la versión de `2019-03-06`;
  - con `2015-01-01` → la de `2013-06-06`;
  - con `2019-03-06` (el mismo día) → la de `2019-03-06`;
  - con `1994-12-31` → `{ kind: 'no_vigente_en_fecha' }`.
- Ley 30/1992 con `fechaDerogacion: '2021-04-02'`: con `refDate` `2021-04-02` → `norma_derogada` desde `2021-04-02`;
  con `2015-01-01` → la versión vigente.
- LAU a38: la última versión tiene el texto «Artículo 38. Competencia. (Derogado)», también con un salto de línea y
  espacios extra. Con un `refDate` posterior → `articulo_derogado` desde su `fechaVigencia`; con uno anterior → la
  versión con contenido.
- Una «Disposición adicional tercera. (Sin contenido)» → `articulo_derogado`.
- Un texto que solo **menciona** «(Derogado)» en medio de un artículo con contenido → `vigente`.
- `anulada: true` (aunque también tenga `fechaDerogacion`) → `norma_anulada`.
- Dos versiones con la misma `fechaVigencia` → gana la de `fechaPublicacion` mayor.
- `vigenciaAgotada: true` sola → `vigente`.
- Versiones desordenadas → el mismo resultado.

Órdenes (las tres a 0, en este orden):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/core` (antes de implementar debe fallar porque no existe el módulo; copia esa línea en RESULTADO.md)
- `pnpm verificar`

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos.
- No hay `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`. Las fechas de prueba se crean con `parseIsoDate`, nunca con `as IsoDate`.
- RESULTADO.md incluye «## Skills usadas» y dice si `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`
  funcionó desde tu entorno y si viste skills del repo en `.agents/skills`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
