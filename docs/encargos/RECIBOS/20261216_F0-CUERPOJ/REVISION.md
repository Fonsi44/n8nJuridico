# F0-CUERPOJ · Revisión de coordinación

integrar la rama: NO
verificado: NO
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Dos P2 de D32 reproducidos por coordinación con un cliente inyectado. La deserialización JSON ordinaria no crea estos iteradores. La cuenta de éxitos y el desglose de consumo deben comprobar posiciones propias de los arrays.

1. En advisorCharges un array de una sola fila cuyo iterador devuelve dos veces esa fila cubre dos éxitos. Cada una de dos llamadas consecutivas liquida 15+15+15 microeuros.
2. En advisorSuccesses un iterador vacío oculta el éxito de content[0]. Con iterations nulo se liquida dos veces solo el principal, 15 microeuros por envío.

En ambos casos se espera bloqueo sin liquidación ni liberación y un único envío. Los controles ordinarios dan 15+15 por llamada con respaldo y un solo envío sin liquidación ni liberación cuando falta. Sonda local en tmp_codex/salidas/mesa16/sondaj.cjs. Solicitada K acumulada. Sigue abierto #0271.

## Verificación

Salida 143, RESULTADO parcial. Índice idéntico al parche en dos archivos. Controles de espacios limpios. El ejecutor declaró 964 focales antes del último ajuste de tipos y 3217 generales con cuatro omitidas tras él. Cotejé los dos informes contra fuente e inventario. Hay 165 de 331 mutantes, 64 eliminados, 7 vivos y 94 errores de compilación. Faltan 166 tras el límite en 218–345. No certifico el umbral.

#0061. La copia de caché ofrecida a J procedía de PALANCASGC, que había usado la de CUERPOI, a su vez copiada de LECTORE con descargas declaradas. El modo sin conexión no certifica el origen de esa caché.

La instalación de contraste desde el almacén del principal venció en la cola a los 280 s (124). La devolución se basa en los dos errores reproducidos sobre la entrega. Para K se exige exclusivamente el almacén del principal.

Aprendido: nada nuevo

Un array de un cliente inyectado puede exponer por iteración elementos distintos de sus posiciones propias.

## Commit

fix(llm): devolver F0-CUERPOJ por recuentos de asesor dependientes del iterador
