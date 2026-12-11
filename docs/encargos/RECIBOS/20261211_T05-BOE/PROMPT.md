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

# T05-BOE · Conector de legislación consolidada del BOE (parseo + cliente)

Complejidad: alta (parseo de XML real con contenido mixto, notas editoriales que esconden derogaciones, cliente con ritmo, reintentos y timeouts)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 5 (léela entera: interfaces y «Detalles fijados»). Spec §6.1.

## Antecedentes

- Integradas: los tipos (`src/domain/types.ts`), `resolveVigencia` (`src/core/vigencia.ts`), `normalizeText` y
  `verifyQuote` (`src/core/normalize.ts` y `src/core/quotes.ts`), y `auditDraft` (`src/core/audit.ts`).
- Lee `docs/conocimiento/paginas/boe-api.md`: tiene el comportamiento real de la API, las notas editoriales y la
  historia del a38.
- **Fixtures reales ya descargados** en `tests/fixtures/boe/`; no vuelvas a pedirlos:
  - `busqueda-lau.json`: búsqueda `texto:"plazo mínimo" and titulo:arrendamientos`, 2 resultados.
  - `lau-texto.xml`: 672 KB, 90 bloques. **No lo vuelques**: usa `rg -c` o `rg -o` y acota siempre.
  - `lau-metadatos.json`, `lau-indice.xml` (90 bloques; el a9 se titula `Artículo 9`) y `lau-a9.xml`
    (`<bloque id="a9" tipo="precepto" titulo="Artículo 9">`, 9 versiones).
  - `ley30-metadatos.json` (`fecha_derogacion` `20210402`, `estatus_derogacion` `S`, `estatus_anulacion` `N`,
    `vigencia_agotada` `S`) y `ley30-a1.xml`.
  - Campos de cada resultado de la búsqueda (en `data[]`): `identificador`, `titulo`, `vigencia_agotada` («S»/«N»),
    `fecha_vigencia` (AAAAMMDD), `fecha_actualizacion` (`20261113T084105Z`), `ambito: {codigo, texto: 'Estatal'}`,
    `rango: {codigo, texto: 'Ley'}`, `url_eli` y otros que no hacen falta. La respuesta lleva
    `status: {code: '200', text: 'ok'}`.
- **Hallazgo del coordinador (crítico para no dar por vigente algo derogado, D20):** en las versiones derogadas
  el texto legal es `<p class="articulo">Artículo 38. Competencia.</p>` + `<p class="parrafo"><strong>(Derogado)</strong></p>`,
  seguido de `<blockquote><p class="nota_pie">Se deroga por …</p></blockquote>`. Los `nota_pie` y `nota_pie_2` (dentro
  de `<blockquote>`) son **notas editoriales, no texto de la ley**. Si entran en el texto, «(Derogado)» no queda al
  final y `resolveVigencia` toma el artículo por vigente.
- Historia real del a38 de la LAU:

  | fecha_vigencia | Contenido |
  |---|---|
  | 19950101 | Competencia (vigente) |
  | 20010108 | **(Derogado)** |
  | 20261001 | «Sujetos responsables» |
  | 20261002 | **(Derogado)**: se deja sin efecto |
  | 20261008 | «Sujetos responsables» |

  El plan dice que la última versión del a38 contiene «(Derogado)». Hoy **ya no es así**; los tests de abajo usan la
  historia real.
- **fast-xml-parser 5.12.1**, comprobado por el coordinador con la versión instalada y contenido mixto:
  `new XMLParser({ preserveOrder: true, ignoreAttributes: false, attributeNamePrefix: '', trimValues: false })` da
  nodos `{ <etiqueta>: [hijos], ':@': {atributos} }`. El texto va en `{ '#text': '…' }` y el orden del contenido mixto
  se conserva. Por ejemplo, `<p class="parrafo">texto <a href="#x">ref</a> más texto</p>` da
  `{ p: [{ '#text': 'texto ' }, { a: [{ '#text': 'ref' }], ':@': { href: '#x' } }, { '#text': ' más texto' }], ':@': { class: 'parrafo' } }`.
  Usa `preserveOrder: true`; sin él se pierde el orden del contenido mixto.
- **zod 4**: `z.object({...})` descarta las claves desconocidas; valida con `.safeParse`. Comprueba cualquier otra
  API en los `.d.ts` de `node_modules/zod`. Codex no tiene Context7 (D22).
- **Vitest 5**: temporizadores falsos con `vi.useFakeTimers()` y `await vi.advanceTimersByTimeAsync(ms)`.

## Lo que hay que hacer

1. Las interfaces **exactas** de la Tarea 5: `src/sources/types.ts`, `src/sources/boe/schemas.ts` (zod de la búsqueda
   y de los metadatos), `src/sources/boe/parse.ts` y `src/sources/boe/client.ts`, con los «Detalles fijados» del plan.
2. **Texto de una versión**:
   - sus `<p>` **directos** (no los que hay dentro de `<blockquote>`) **cuya clase no empiece por `nota_pie`**;
   - de cada uno, todo su texto en orden, entrando en `strong`, `a`, `em`, etc.;
   - con los espacios de cada párrafo colapsados y sin espacios a los extremos;
   - unidos con `\n`.
3. `parseMetadata`:
   - `fechaDerogacion` con `boeDateToIso` si existe; si no, `null`;
   - `anulada` = `estatus_anulacion === 'S'`;
   - `vigenciaAgotada` = `vigencia_agotada === 'S'`;
   - `url` = `https://www.boe.es/buscar/act.php?id={id}` y `urlEli` = `url_eli ?? null`.
4. `parseSearch`: `fechaDerogacion: null` y `anulada: false`, porque la búsqueda no los trae. Lanza un error si
   `status.code !== '200'` o si el JSON no cumple el esquema.
5. `rankNormas`: primero las estatales; después, `vigenciaAgotada` false; después, por rango:
   Ley / Real Decreto Legislativo / Real Decreto-ley > Real Decreto > Orden > resto. La ordenación es estable.
6. Cliente:
   - `minIntervalMs` (por defecto 1000) entre el **inicio** de dos peticiones;
   - `timeoutMs` (por defecto 10 000) con `AbortSignal`;
   - un 403 no se reintenta; un 5xx se reintenta una sola vez; un 4xx, otro 5xx o un timeout lanzan
     `SourceUnavailableError`;
   - User-Agent `chat-juridico-local/0.1`;
   - `Accept: application/json` en la búsqueda y en los metadatos, y `application/xml` en el texto, el índice y el bloque.
7. `tests/live/boe.live.test.ts` (fuera de `pnpm test`): una búsqueda real y un bloque real. Ejecútalo **una sola vez**
   con `pnpm test:live`, respetando 1 petición por segundo. Si el BOE da 403, no reintentes: anótalo.
8. Comentario de cabecera `// NUEVO-PORQUE: ...` en cada archivo nuevo. Complejidad ≤ 10 por función.

## Archivos que puedes tocar

`src/sources/types.ts`, `src/sources/boe/schemas.ts`, `src/sources/boe/parse.ts`, `src/sources/boe/client.ts`,
`tests/sources/boe/parse.test.ts`, `tests/sources/boe/client.test.ts`, `tests/sources/boe/vigencia-real.test.ts`,
`tests/live/boe.live.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y
`.pnpm-store/`. Los fixtures son solo lectura. Todo lo demás es solo lectura.

## Tests

Primero en rojo, con los fixtures reales:
- Los de los Steps 2 y 3 del plan, **salvo** el del a38. `parseFullText(lau)` → 90 bloques.
- `parseBlock(lau a9)`:
  - 9 versiones;
  - la primera empieza por `Artículo 9. Plazo mínimo.`;
  - ninguna contiene `Ref. BOE-` ni el texto de un `nota_pie`.
- **a38 real con `resolveVigencia`** (`tests/sources/boe/vigencia-real.test.ts`), con el bloque a38 de
  `parseFullText(lau)` y los metadatos de la LAU:

  | refDate | Resultado |
  |---|---|
  | `2000-06-01` | `vigente` (Competencia) |
  | `2010-01-01` | `articulo_derogado` desde `2001-01-08` |
  | `2026-10-01` | `vigente` (Sujetos responsables) |
  | `2026-10-05` | `articulo_derogado` desde `2026-10-02` |
  | `2026-12-11` | `vigente` (Sujetos responsables) |

  Este test demuestra que las notas no esconden la derogación.
- `parseMetadata(ley30)` → `fechaDerogacion` `2021-04-02`, `anulada:false` y `vigenciaAgotada:true`. Con la LAU →
  `fechaDerogacion:null`.
- Contenido mixto: un `<p>` con `<a>` en medio da el texto en orden.
- Cliente:
  - un timeout → `SourceUnavailableError` con `status:'timeout'`;
  - un 404 → error y una sola llamada;
  - dos 503 seguidos → error y exactamente 2 llamadas;
  - la URL de la búsqueda lleva `limit=20` y la consulta codificada.

Órdenes (todas a 0, en este orden):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/sources` (primero en rojo; copia la línea del fallo en RESULTADO.md)
- `pnpm test:live` (una vez)
- `pnpm verificar` (incluye Stryker con corte del 85 %). Ejecútalo en el propio worktree: `coverage/` y
  `.stryker-tmp/` están en `.gitignore`. No copies el repo.

## Aceptación

- Las órdenes de «## Tests» salen a 0. Su salida resumida, con la puntuación de Stryker de `parse.ts` y `client.ts`,
  está en tmp_codex/RESULTADO.md, con «## Skills usadas».
- Solo cambian los archivos permitidos.
- No hay `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`. Los datos externos se validan con zod en la frontera.
- Ninguna salida de más de 20 líneas se vuelca entera: redirígela a `tmp_codex/salidas/`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
