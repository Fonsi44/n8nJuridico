# F4-CRIBAVERIFB

integrar la rama: NO
verificado: SÍ (90 focales, 3814 generales y una omitida, 111/113 puntuables, P2 reproducido)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Hallazgos

- P2 D32 en eval/criba-verificador.ts:85,122-135. Antes de ejecutar se comprueban las dos huellas, pero cada celda vuelve a copiar el esquema. Con un doble de structuredClone que falla en la cuarta copia de contrato llega una petición al proveedor. En la última llegan 59. El error está saneado y no hay dictamen. No se observó fallo espontáneo ni gasto real.
- Segunda devolución. Regla general y prueba en tmp_codex/mesa/coordinador/cribaverif-regla.md y .cjs, ejecutada sobre B. Inyectar fallo en cada una de 62 posiciones incumple el requisito de cero llamadas en 59. C debe completar las 62 copias antes del primer efecto externo y consumir las 60 independientes sin volver a copiarlas. Mantener el rechazo previo de contratos contaminados y toda la tabla de fbafb870.

## Evidencia

META con resultado_md verdadero y solo los tres archivos previstos. Diff 9e14796d idéntico al árbol y aplicable a main. Autor 90 focales y 3811 generales con cuatro omitidas. Repetición en cola común con instalación sin red, 90 y 3814 más una omitida. Una pasada completa de mutación sobre fuente idéntica, 167 claves distintas incluyendo reemplazo, 54 CompileError, 111 Killed, un superviviente y un Timeout. Neto 111/113, 98,23 %. No se suma el agotado al numerador.

Comprobación independiente con dobles. La contaminación de motivo ya causa cero llamadas. Pasaron 121 combinaciones de recuentos en firma con guardas aptas usando referencias inexistentes para provocar los false efectivos. No se ha medido el modelo.

## Commit

test(eval): verificar contratos y comparar rechazos efectivos del verificador
