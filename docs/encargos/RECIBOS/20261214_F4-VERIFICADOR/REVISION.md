# F4-VERIFICADOR · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (376 pruebas y sonda de seis capturas sin red, cotejo de mutación y reproducción independiente)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y reproducción

P1 #0143, eval/diagnostico-verificador.ts:108-118,151,175-176. El nombre sintético privado de la excepción llega al registro ordinario antes de la captura exterior. Eliminar el dato dentro del instrumento antes de cruzar la frontera de src/pipeline/run.ts:342. Probar nombre además de mensaje y revisar ambos canales.

P2 #0144, líneas 85,106-117,122-127. La segunda devolución cambia la parada del informe a max_tokens aunque se utilice la primera respuesta con end_turn. Exigir correspondencia unívoca y rechazar la captura duplicada. Sin P3 adicional.

Repetí líneas 65-127 de la revisión. Base una llamada y cero fugas, error una fuga, doble dos llamadas con seis inválidas y tres controles aceptados. La sonda del encargo da seis capturas iguales y cero red. Se trata de dobles y no identifica la causa histórica de #0009.

mutacion2.json coincide con la fuente. 121 muertos, dos supervivientes, uno sin cobertura, 117 errores de compilación y cero agotados. 121/124 supera 85 %.

Revisión única en tmp_codex/salidas/verificador-independiente.md. Las sondas adicionales se guardan bajo tmp_codex/salidas/coord-relevo.

Aprendido: nada nuevo
