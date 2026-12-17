# F4-PALANCASS

integrar la rama: NO
verificado: SÍ (50 focales, 3653 generales y una omitida, dos contraejemplos reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Dictamen

P1 en eval/balance-articulo.ts, validarPar. Con lote({ 0: 9, 2: 9 }) intercambié ambos brazos entre c1 y c2, sin cambiar el id ni el oro de cada par. Desaparece la pérdida de c2 y pasa cambia de false a true con saldo 1. Comprobar la huella de cada entrada de acuerdo con eval/par-articulo.ts y el historial de su caso.

P2 en validarPar y comprobarOro. Con lote({ 4: 9 }) cambié pares[4].oro[1] por version(9), manteniendo la cita de otra norma. Se concede la ganancia de c4 y pasa cambia de false a true con saldo 1. Comprobar en ordinarios la igualdad de conjuntos de norma y vigencia. El cotejo previo de la copia sigue siendo necesario para acreditar artículo, bloque y fragmento.

D32 identificó los dos casos por lectura. Los ejecuté con las funciones de la prueba y la fuente de la entrega. Ambas entradas originales daban false. Son pruebas sintéticas del balance aislado. No se ha ejecutado el guion ni se deduce que el cotejo externo deje pasar estos casos.

META con resultado y salida 0. Parche cotejado, solo la fuente y su prueba. Autor 178 focales y 3650 generales con cuatro omitidas. Cotejé en el informe la fuente completa, 251 mutantes, 75 errores de compilación, 165 muertos sin agotados y 11 supervivientes, 93,75 % neto. Solicitada SB acumulativa.

## Commit

fix(eval): vincular el balance de artículos con la entrada y las citas de cada caso
