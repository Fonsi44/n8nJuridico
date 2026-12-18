# Selección del verificador y clasificador de retiradas · Revisión de coordinación

integrar la rama: SÍ

Dos entregas de la mesa chat-auditoría. Revisión independiente:
`tmp_codex/mesas-claude/revision/20261218-1810-seleccion-verificador-cf1f1f86.md` y
`20261218-1820-clasificador-v2-c44a91de.md`, sin P1 ni P2.

## Evidencia y límites

- **Selección del verificador** (`cf1f1f86`): el informe publica `seleccionVerificador`, que da las claves de bloque y la
  huella en el orden E1…En. Solo se publica con la v1.1 pública (`trazarPlan`). No cambia el juez, los veredictos, la
  huella ni lo que se pide al modelo. Pruebas 197/197; mutación focal del 100 %; los lectores sellados no cambian.
- **Clasificador de retiradas** (`3b9134a4` y `c44a91de`): `eval/clasificar-retiradas.ts` atribuye cada retirada por
  `cita_no_literal` a su causa. Con el verificador activo y sin selección publicada, no interpreta el marcador (clase m).
  Admite `--atribuidas`. Pruebas 38/38; sobre e975eb40 cuadra con `retiradas-terna.py`.
- **Autorización por escrito.** `eval/run.ts` y `eval/cli.ts` importan el juez. La coordinadora autorizó tocar solo el
  observador y su cableado.
- **P3:**
  - `f_mayusculas` significa cosas distintas con y sin numeración;
  - un consumidor debe distinguir el verificador apagado de un informe antiguo sin selección;
  - un v3 del clasificador usará `seleccionVerificador` para atribuir b, c y fc.

Aprendido: nada nuevo
