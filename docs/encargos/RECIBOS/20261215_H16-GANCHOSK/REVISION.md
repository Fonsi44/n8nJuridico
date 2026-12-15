# H16-GANCHOSK · pruebas de #0154

integrar la rama: SÍ
verificado: SÍ (62 pruebas de normas, 392 de herramientas, saber lint y mutación focal del archivo completo. El resultado de la general se detalla aparte).

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude).
D32 sustituido por revisión independiente de Codex (propietario, 14/12).

## Cotejo

El diff coincide con el índice. Añade solo herramientas/lib/normas-cobertura.test.mjs. Retira las expectativas de curl con destino adjunto y de commit -a con rutas. El doble filtra cambios por repositorio, directorio y rutas. Se mantienen los controles y las pruebas previas. La reparación de producción de #0154 sigue pendiente de I.

Repetí Stryker con ambas suites de normas y comprobé el JSON contra el fuente completo de normas.mjs. Hay 1044 eliminados de 1201 (86,93 %), 151 supervivientes, 0 sin cobertura declarada y 6 agotados. Ningún eliminado atribuido a timeout. Los agotados permanecen en el denominador.

La repetición general agotó los 284 s tras 20 de 1201 mutantes (salida 124). Sin JSON general, esa medición queda pendiente conforme al encargo.

## Hallazgos

Sin P1 ni P2 en la entrega. Dos P3 de cobertura de la revisión independiente se contrastaron en una copia temporal.

- El doble de las líneas 153 a 159 preserva el orden de la instantánea sin la cadena vacía terminal del adaptador. La decisión usa some sobre las rutas. Ejecuté las 26 pruebas devolviendo las rutas ordenadas con el elemento vacío terminal. Pasaron todas.
- La aserción every de la línea 220 también acepta cero consultas. En una prueba adicional con cinco variantes de simulación, el commit posterior consultó exactamente una vez el índice y detectó una ruta protegida ya preparada. Conviene conservar esta contraprueba en el siguiente refuerzo de cobertura.

Registradas aparte las discrepancias preexistentes #0229 y #0237. La combinación inválida de Git queda fuera de las expectativas de decisión.

Aprendido: nada nuevo

## Commit

test(ganchos): comprobar rutas y decisiones de las normas de herramientas

Las matrices cubren destinos, alcance del índice, consultas y claves de fallo con entradas sintéticas. La mutación focal del archivo completo alcanza el 86,93 % sin dar crédito a agotados.
