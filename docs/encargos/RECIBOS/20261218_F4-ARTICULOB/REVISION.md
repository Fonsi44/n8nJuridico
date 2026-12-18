# F4-ARTICULOB · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-artículo: `claude/articulo-b` (`28c3ecdf`). En main son `44733426`, `9c75fb6e` y `cc6aab5d`, con
`select.ts` y su prueba idénticos a la rama. Revisión independiente:
`tmp_codex/mesas-claude/revision/20261218-1235-articulo-b-06d94df9.md`, sin P1 ni P2.

## Evidencia y límites

- `selectBlocks` acepta las variantes B (`descontarComunes`) y A (`porPalabras`), apagadas por defecto. Ningún llamador
  las activa, así que el producto no cambia.
- La equivalencia por defecto la prueba una propiedad de 500 casos con fast-check frente a una copia literal del código
  anterior.
- `select.test` da 57 pasan. La mutación focal de `select.ts` da 96,53 %, con los supervivientes en líneas anteriores.
- Se adopta una variante solo por la reejecución sin API sellada en `d2d0b679`.
- **P3:** el plural en -ces no casa con el singular en -z, y las palabras de menos de 4 letras no cuentan.

Aprendido: nada nuevo
