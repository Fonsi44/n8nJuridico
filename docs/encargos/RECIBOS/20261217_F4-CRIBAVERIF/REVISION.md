# F4-CRIBAVERIF

integrar la rama: NO
verificado: SÍ (dictamen negativo reproducido con dobles, autor rc143, falta mutación)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Hallazgos

- P2 D32 en eval/criba-verificador.ts:115. Un doble anterior de verificarEvidencia asigna {type:'string'} a jsonSchema.properties.motivo. Reproducido en proceso efímero. El brazo actual registra e91c835f en vez de cdfd2a4a y se ejecutan las 60 llamadas simuladas con dictamen no_concluyente por JSON vacío. La comprobación externa del transporte no protege al arnés aislado.
- P3 D32 en tests/eval/criba-verificador.test.ts:58. Falta contaminación previa. B debe rechazar ambos desvíos con cero llamadas.
- El criterio de siete exigido al autor quedó sustituido por fbafb870 durante la ejecución. Con guardas aptas, cuatro y un rechazo deben proponer restauración, siete y dos no permiten concluir. A decide al revés en ambos ejemplos.
- META con resultado_md verdadero, informe parcial, solo los tres archivos previstos. Parche 0ad750b4 comprobado con git apply --check. Registros verde.txt y verificar2.txt con 73 focales y 3794 generales verdes, cuatro omitidas. Espera de mutación en la cola compartida sin inventario ni tasa acreditada. No integrar ni ejecutar contra proveedor. Reparación acumulativa pedida al redactor.

## Commit

test(eval): comparar dos versiones del verificador con dobles
