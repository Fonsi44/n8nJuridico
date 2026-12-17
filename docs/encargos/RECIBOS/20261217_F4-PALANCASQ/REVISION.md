# F4-PALANCASQ

integrar la rama: NO
verificado: SÍ (228 focales, 3703 generales y una omitida, tres contraejemplos ejecutados sobre el control)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Dictamen

Tres P2 de D32 confirmados con la función control de la prueba. En cada caso clasificarArticulo devolvió sin_plaza y recuperable true para una traza imposible. La comprobación de la copia y el cotejo del par en el guion pueden detectar otras incoherencias. No se ha ejecutado un ensayo.

1. Anteponer tres candidatas con bolsas vacías a las dos existentes deja cinco para una única búsqueda. En src/pipeline/run.ts cada búsqueda aporta como máximo tres. La prueba de cinco visitas debe usar al menos dos búsquedas.
2. Cambiar B/2 por B/firma en bolsa, copia y oro acepta en bolsa lo que src/pipeline/select.ts excluye. Comprobar también preambulo. La copia sí puede contenerlos.
3. Sin términos, invertir los dos primeros bloques de la copia de B y conservar la bolsa produce incluso un acierto de entrada. La selección por número conserva el orden de entrada y sin números ni términos no habría miembros.

Cotejados META con resultado y salida 0, diff de los dos archivos y mutación sobre fuente idéntica. 339 mutantes, 100 errores de compilación, 238 muertos sin agotados y un superviviente, neto 99,58 %. Autor 3700 generales y cuatro omitidas. Pedida QB acumulativa.

## Commit

fix(eval): descartar trazas incompatibles con la búsqueda y la selección
