# F4-OBSERVADOR · Revisión de coordinación

integrar la rama: NO
verificado: NO (el observador admite una URL alterada)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Evidencia y límites

El control sintético distingue los ocho pares de #0146. Repetí el focal con 211 pases y la verificación sin mutantes con 2005 pases y una omitida en 87 archivos. El autor informó 2003 y tres omitidas. Ninguna de estas pruebas mide el modelo ni acredita la reducción de abstenciones.

Reproduje el P1 #0147 de la revisión independiente. En eval/diagnostico-hechos.ts:81-84,195-200 la referencia de la norma es compartida. Durante la verificación añadí «-otra» a e[0].norma.url y restauré el valor antes de redactar. El XML cambió en 128 peticiones y el informe de 136 filas permaneció idéntico. La comparación debe partir de una expectativa independiente, fijada antes de entregar referencias. Repetir con mutación y restauración en cada campo compartido.

## Mutación

Contrasté las fuentes de los informes y las claves de ubicación, operador y reemplazo. Para las dos ejecuciones agotadas del autor repetí por tramos. En el diagnóstico añadí los intervalos 69–115 y 266–279 para recuperar dos mutantes que atravesaban cortes, contando una sola vez cada clave. Excluyo errores de compilación y tiempos agotados.

- eval/diagnostico-hechos.ts, 392 únicos, 143 errores de compilación, 224 muertos, 23 supervivientes y 2 sin cobertura. 224/249, 89,96 %.
- src/pipeline/run.ts, 464 únicos, 194 errores de compilación, 250 muertos, 12 supervivientes y 8 agotados. 250/262, 95,42 %. Incluso contando los ocho como supervivientes da 92,59 %.
- src/pipeline/verificador.ts, informe del autor, 48 únicos, 24 errores de compilación, 22 muertos y 2 supervivientes. 22/24, 91,67 %.

Pendiente el contraste pareado de abstenciones antes de adoptar el cambio de transporte. Sin autorización de gasto para este diagnóstico.

Aprendido: nada nuevo

## Commit

test(eval): contrastar la procedencia de la pregunta y la evidencia del verificador
