# F0-CUERPOF · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (571 focales, 2572 generales y una omitida, 199 mutantes cotejados, 96/104 estrictos tras descontar línea 141, D32)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

Reproduje en el proveedor dos envíos SDK con una sola reserva en normal y beta mediante create enlazado (#0222). Cambiar también las dos expectativas de provider.test.ts. D32 confirma el problema y detecta #0232, liberación tras HTTP 200 ilegible entre CJS y ESM, y #0233, diagnósticos privados en throw síncrono y comprobación de prototipo. Comprobada identidad distinta de las tres clases. Ver regla G y sonda sin red.

Aprendido: nada nuevo

## Commit

fix(llm): preservar la reserva por envío y proteger errores contables

Pendiente de corregir las rutas de delegación y carga mixta.
