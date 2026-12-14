# F4-HECHOSC · Revisión de coordinación

integrar la rama: NO
verificado: NO (regresión reproducida en el diagnóstico)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Evidencia y límites

P1 #0146. El contrato de transporte separa los ocho pares y el verificador recibe el original. La lista de archivos de coordinación omitió los dos observadores que seguían exigiendo la reformulación y el formato de R en V. En eval/diagnostico-hechos.ts:201 falla la extracción del identificador y tests/eval/diagnostico-hechos.test.ts:116-125 también presupone una entrada común.

Repetí las dos órdenes de Tests en procedencia-hechos sobre 97191e6. Focales rc 1 con 197 correctas y 10 fallidas. Verificación sin mutantes rc 1 con 1991 correctas, 10 fallidas y una omitida. D32 y coordinación ejecutaron diagnosticarHechosSinteticos con red desactivada y obtuvieron 128 TypeError y «Ensayo sintético incompleto», rc 1. No procede afirmar que los 136 recorridos estén preservados ni medir adopción. Sin mutación por regresión previa.

Conservar la prueba de R, observar la reformulación devuelta por P y verificar por separado el contenido efectivo de V. Repetir los controles SSE y de aislamiento, incluidas las ejecuciones en orden inverso.

Aprendido: nada nuevo
