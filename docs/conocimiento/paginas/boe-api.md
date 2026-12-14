---
titulo: API de legislación consolidada del BOE
fuentes: [docs/evidencia/2026-12-14-boe-cobertura.md, src/server/deps.ts, src/sources/boe/local.ts, tests/fixtures/boe/lau-texto.xml, docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, https://www.boe.es/datosabiertos/api/legislacion-consolidada]
actualizado: 2026-12-14
---

Las secciones Búsqueda y Texto y metadatos se comprobaron con llamadas reales el 2026-12-11.

## Búsqueda
- Endpoint: `https://www.boe.es/datosabiertos/api/legislacion-consolidada?query=<json>`
  con `{"query":{"query_string":{"query":"..."}},"sort":[]}`.
- Campos útiles: `titulo`, `texto`, `materia@codigo`, `vigencia_agotada`, `rango@codigo`.
- Varias palabras sin comillas → **0 resultados**. Los signos `¿?` dentro del valor → 0.
- No ordena por relevancia: por defecto, `fecha_actualizacion` descendente. Hay que puntuar en código.
- `texto:a and texto:b` sobre toda la norma da mucho ruido.
- Funciona: `texto:"plazo mínimo" and titulo:arrendamientos` → LAU `BOE-A-1994-26003`.

## Texto y metadatos
- `/id/{id}/texto` da el texto completo (LAU ≈ 672 KB, 90 bloques). Se elige el artículo por contenido.
- `/id/{id}/texto/bloque/{bid}` **solo en XML**; pedirlo en JSON devuelve 400.
- `/id/{id}/metadatos` (JSON) trae `fecha_derogacion`, `estatus_derogacion`, `estatus_anulacion`.
  Ley 30/1992 (`BOE-A-1992-26318`): `fecha_derogacion` 20210402, `vigencia_agotada` S.
- Artículo derogado = versión nueva cuyo texto legal es «Artículo 38. Competencia.» + «(Derogado)» (LAU a38).
  El motivo («Se deroga por…») va en `<blockquote><p class="nota_pie">`: es una **nota editorial**, no texto de la
  ley. Se excluye del texto de la versión; si no, «(Derogado)» no queda al final y el artículo parece vigente.
- LAU a38 (comprobado el 2026-12-11): 5 versiones. Vigente en 1995 → derogado en 2001 → «Sujetos responsables» el
  2026-10-01 (RDL 26/2026) → sin efecto el 2026-10-02 (derogación del RDL) → «Sujetos responsables» desde el 2026-10-08.
  La LAU tiene 90 bloques; ninguno tiene hoy como última versión una derogada. Clases de `<p>`: `parrafo`, `articulo`,
  `nota_pie`, `nota_pie_2`, `parrafo_2`, tablas, `sangrado`, títulos y capítulos.
- Fixtures reales en `tests/fixtures/boe/` (descargados el 2026-12-11, 1 petición por segundo).
- La consolidación solo recoge cambios expresos, con 1 a 3 días de retraso.

## Uso responsable
El conector de consulta usa 1 petición por segundo, sin reintento en 403 y con un reintento en 5xx. Ver [[reutilizacion-fuentes]].
- Hay redacciones con `fecha_vigencia=""` (LAU a10, `BOE-A-2026-20822`: un cambio que quedó sin efecto antes de
  entrar en vigor). El parser las descarta: sin fecha no se puede decidir su vigencia (T05).
- Los metadatos llegan como un array de un elemento en `data`. El preámbulo no tiene título.
- El BOE marca un artículo que deja de regir con «(Derogado)», «(Sin contenido)» **o «(Suprimido)»** (LSC art. 4 bis desde
  el 2022-10-19, encontrado al construir la batería). El resolver reconoce los tres.
- El id de bloque no siempre es el número de artículo (LOPDGDD: el art. 12 era `a1-4`), y la LPH escribe los números con
  letras en los títulos: se identifican por el índice (`/texto/indice`), no por el número.

## Copia propia y sincronización (T42)
- Guarda `DATABASE_URL` en `.env.local` y expórtala al ejecutar `pnpm db:migrate`.
  `pnpm boe:copiar` y `pnpm boe:sincronizar` cargan ese archivo con `tsx`. Ambas órdenes aceptan
  `--concurrencia N` (por defecto 4) y `--tamano-pagina N` (por defecto 1.000).
- El BOE corta `limit=-1` en 10.000 normas (comprobado el 2026-12-12). Las dos órdenes
  usan `limit` y `offset` hasta recibir una página vacía y procesan cada identificador una vez.
- La ficha se pide en `/id/{id}/metadatos` y el texto en `/id/{id}/texto`. La revisión del listado
  y la ficha delimitan la descarga. Cada norma se guarda en una transacción y se omiten
  revisiones completas ya copiadas.
- `pnpm boe:sincronizar` usa `from=AAAAMMDD` con un día de solape. Solo avanza tras el lote completo. La ficha incluye las derogaciones.
- Ambas paran ante 403/429, SIGINT o SIGTERM (salida 2), reintentan timeout/5xx hasta tres veces y devuelven JSON por stdout.
  En stderr, cada fallo al ocurrir y métricas cada 100 normas. Salida 1 si el lote queda incompleto.
- El chat busca títulos en `source_docs` y frases en `boe_trozos`. La mención al BOE remoto era errónea.
  De [68 fichas sin trozos](../../evidencia/2026-12-14-boe-cobertura.md), 28 solo tienen texto futuro y 40 carecen de versiones.
- [Recarga diaria](../../evidencia/2026-12-14-boe-recarga.md). Tras la copia, `indice:cargar` y, si termina bien,
  `indice:cargar-versiones` confirman por separado. El proveedor omite las filas con marca atrasada.
- Las respuestas reales grabadas del 2026-12-12 están en `tests/fixtures/boe-real/`.
