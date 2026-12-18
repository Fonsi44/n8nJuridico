# F4-A2DACTIVO · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-artículo: `claude/a2d-activo`, `25bd3737`. Revisión independiente:
`tmp_codex/mesas-claude/revision/20261218-2000-a2d-activo-25bd3737.md`, sin P1 ni P2.

## Evidencia y límites

- `collectEvidence` llama a `selectBlocks` con `{ porPalabras: 'desempate' }` (`src/pipeline/run.ts:339`).
- Activa lo que se adoptó fuera de muestra sobre `eb1d8e3f` (`0aed238d`): mete el oro en 10 pares de 8 casos, no saca
  ninguno y reordena 172 pares. La revisora comprobó que `reejecutar_v2` llama a `selectBlocks` igual que el pipeline.
- Pruebas: run + select 257/257. Con el `run.ts` anterior falla la prueba del empate. La mutación focal de `run.ts` da
  98,31 %, sin supervivientes en la línea 339.
- **P3:** la reejecución no mide qué hacen el verificador y el redactor con lo reordenado. Lo decide su terna, con la
  guarda de estables y P0.

Aprendido: nada nuevo
