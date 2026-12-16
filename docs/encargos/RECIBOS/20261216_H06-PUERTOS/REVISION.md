# H06-PUERTOS

integrar la rama: SÍ
verificado: SÍ (META, diff, límites, 47/47 focales y 937/937 generales, tipos, lint y build a cero, 18/18 mutantes compilables eliminados en lib/puertos.ts, 159 recorridos descubiertos en cada carril, C 3103/3202 y E 3105/3204 comprobados sin abrir sockets)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- P1 ninguno. P2 de D32 por pruebas pendientes resuelto por coordinación al repetir las ocho órdenes en la cola compartida con salida 0.
- P3 documental. El resultado parcial omite cuatro vencimientos 124. El ejecutor terminó con 143. Los resultados completos son los de la repetición.
- Los listados acreditan descubrimiento. La prueba simultánea queda pendiente de la parte A del chat y del cotejo conjunto. Se mantienen los recorridos en serie.

Aprendido: nada nuevo

## Commit

fix(web): H06-PUERTOS, separar puertos por carril

Por qué: los recorridos concurrentes pueden disputar los mismos puertos.
Qué: asigna puertos según el carril y prueba los límites de la configuración.
Prueba: 47 focales, 937 generales, 18 mutantes eliminados y listados C y E.
