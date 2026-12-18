# F4-ARTICULOA2 · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-artículo: `claude/articulo-a2`, `60ec1379`. Revisión independiente:
`tmp_codex/mesas-claude/revision/20261218-1615-articulo-a2-60ec1379.md`, sin P1 ni P2.

## Evidencia y límites

- Añade `porPalabras: 'desempate'` (A2d), apagado por defecto. Dentro del empate literal, las palabras solo deciden el
  orden, y nunca entra un bloque sin término literal. `run.ts` no lo activa, así que el producto no cambia.
- Pruebas: 251/251, más las propiedades de equivalencia por defecto y de «solo reordena dentro del empate». La mutación
  focal de las líneas nuevas da el 100 %.
- Se adopta solo fuera de muestra, por la regla y los scripts sellados en `64f5061d`.
- P3: la propiedad no comprueba el sentido del desempate; solo lo cubre el ejemplo.

Aprendido: nada nuevo
