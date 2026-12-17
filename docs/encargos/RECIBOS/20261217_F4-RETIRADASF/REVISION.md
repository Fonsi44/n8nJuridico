# F4-RETIRADASF

integrar la rama: SÍ
verificado: SÍ (263 focales, 3743 generales y una omitida, 72/72 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Comprobaciones y hallazgos

Revalidación sin red. El autor obtuvo 3740 y cuatro omitidas. Repetí la suite y la sonda retE17.cjs en F. El rechazo conserva cero retiradas y cero motivos aun si después llega una implicación. Antes de F devolvía cero y uno. Cada identidad conserva su entrega. La implicación se acepta una sola vez y hasta el número de frases disponibles. Regresiones para #0295, #0296, #0297 y #0301 sin cambiar umbrales.

D32 SÍ con un P3 preexistente #0302 en tests/pipeline/retiradas.test.ts:204. Ampliar revocación a la lectura del índice 1 y al segundo kind. Las comprobaciones de vigencia existen en producción.

## Mutación

src/pipeline/retiradas.ts cotejado con la fuente del informe. 125 generados menos 53 CompileError. 72 muertos por pruebas, sin agotados explícitos ni ocultos. Neto 100 %.

## Commit

fix(pipeline): F4-RETIRADASF, aislar los rechazos y acotar las retiradas por implicación
