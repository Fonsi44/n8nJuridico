# F4-TEXTOSRETIRADOS · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-auditoría: `claude/textos-retirados`, `a2199732`, integrada en main como el commit siguiente a
`25d468c3`. Revisión independiente de la mesa revisora:
`tmp_codex/mesas-claude/revision/20261218-1205-textos-retirados-a2199732.md`, sin P1.

## Evidencia y límites

- `diagnosticoAuditoria` publica `lineasRetiradas` (`{ motivo, texto }`), solo con la batería v1.1 de SHA público
  (`trazarPlan`, la misma decisión que TRAZAPLAN). En el chat, `abrir` no tiene opciones y `textos` es false.
- Una batería privada llamada v1.1 no lee el texto, y el informe no lo contiene (`tests/eval/textos-retirados.test.ts`).
- Pruebas:
  - rojo visto en 16 de 127;
  - verde en 127 de 127;
  - la suite completa da 3437 pasan;
  - la mutación de `retiradas.ts` da el 100 % (90 muertos y 0 supervivientes).
- Los seis lectores sellados y `norma-casos.py` dan la misma salida con el campo inyectado (lo reprodujo la revisora).
- **Autorización por escrito.** `eval/run.ts` importa el juez. La coordinadora autorizó tocar solo dos hunks: la apertura
  y `diagnosticarAuditoria`. No cambian la huella, el juez ni los veredictos.
- P3: solo se guardan las líneas de las abstenciones por auditoría, no las quitadas de las respuestas publicadas.

Aprendido: nada nuevo
