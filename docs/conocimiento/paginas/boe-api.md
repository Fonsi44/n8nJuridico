---
titulo: API de legislación consolidada del BOE
fuentes: [docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, https://www.boe.es/datosabiertos/api/legislacion-consolidada]
actualizado: 2026-12-11
---

Comprobado con llamadas reales el 2026-12-11.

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
- Artículo derogado = versión nueva con texto «Artículo 38. Competencia. (Derogado)» (LAU a38).
- La consolidación solo recoge cambios expresos, con 1 a 3 días de retraso.

## Uso responsable
1 petición por segundo, sin reintento en 403 y un reintento en 5xx. Ver [[reutilizacion-fuentes]].
