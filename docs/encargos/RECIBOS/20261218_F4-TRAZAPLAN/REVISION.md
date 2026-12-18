# F4-TRAZAPLAN · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-artículo (sesión de Claude, sin Codex): rama `claude/trazaplan`, commits `800d9760` y
`a5b3c3c1`, integrados en main como `7a1696f2` y `3521fbbd`. Revisión independiente de la mesa revisora:
`tmp_codex/mesas-claude/revision/20261218-1110-trazaplan-443afc57.md`, sin P1.

## Evidencia y límites

- Las respuestas del informe llevan `planEfectivo`, con `keyTerms`, `standaloneQuestion` y las búsquedas separadas en
  título y frases. Solo se rellena con la batería v1.1 de SHA público y en el último intento.
- No cambian el chat, el juez, los veredictos ni `configuracionLote`, así que la huella de configuración es la misma.
- Los seis lectores sellados y `norma-casos.py` dan la misma salida con y sin el campo (lo reprodujo la revisora).
- Pruebas en la punta: `pnpm verificar --sin-mutantes` con rc 0, 3809 pasan.
- Mutación de `src/pipeline/run.ts`: 98,58 %. Hay 11 agotados, en textos de `NOTICES` y en el bucle de la línea 130,
  ninguno en los tramos tocados. Mutación de `eval/run.ts`: 92,57 %.
- **Autorización por escrito (P2-1 de la revisora).** `eval/run.ts` y `eval/cli.ts` importan el juez. La coordinadora
  autorizó tocarlos solo en el observador y su cableado, y la entrega se ajusta a eso.
- P3: un fallo del observador se convierte en `ErrorOrdenArticulo`, que es un nombre engañoso. Es el patrón que ya había.

Aprendido: nada nuevo
