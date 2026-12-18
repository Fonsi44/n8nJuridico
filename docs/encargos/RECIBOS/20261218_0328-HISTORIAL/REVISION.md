# #0328 · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-conversación: `claude/conversacion-a`, con `494e65b1` (A) y `401b7945` (cota). En main son
`a6f0ff6d` y `8ae38388`. Revisión independiente de la mesa revisora:
`tmp_codex/mesas-claude/revision/20261218-1015-conversacion-0328-cf5910c9.md` y `20261218-1155-conversacion-a-final.md`,
sin P1.

## Evidencia y límites

- `historialParaPlan` (`src/pipeline/plan.ts`) deja enteros los turnos del usuario y corta a 2000 caracteres los del
  asistente. Es la regla única de `makePlan`, `eval/plan-congelado.ts` y la cota D3 de `eval/run.ts`.
- **Producto.** Un primer mensaje largo con la fecha o una negación tras el carácter 2000 ya no fuerza «fecha por
  precisar».
- **La batería no cambia.** Comparadas las peticiones con la regla antigua y con la nueva, hay 0 distintas en v1.0 y v1.1:
  cada una tiene 10 casos con historial y ningún turno pasa de 161 caracteres.
- Pruebas:
  - rojo visto en las tres de `tests/pipeline/conversacion.test.ts` y en la de la cota;
  - 634 pasan en 5 archivos;
  - `pnpm verificar --sin-mutantes` en la punta: rc 0, 3814 pasan;
  - mutación focal del 100 % en `plan.ts:117-121` y en `eval/run.ts:624-625`.
- **Cifras de los mensajes de commit.** «1263 pasan» y «180 pasan» se midieron con B en el árbol. Las buenas son las de
  esta revisión.
- **Autorización por escrito (P2-1 de la revisora).** `eval/plan-congelado.ts` y `eval/run.ts` importan el juez, de
  forma directa o indirecta. La coordinadora autorizó tocarlos solo en la regla de turnos. No cambian el juez, la
  batería ni ninguna petición de la batería.
- **P3:**
  - `slice(-6)` se hace dos veces;
  - el planificador puede recibir unos 8000 caracteres más;
  - B (#0326) sigue apagada en `claude/conversacion` hasta su terna.

Aprendido: nada nuevo
