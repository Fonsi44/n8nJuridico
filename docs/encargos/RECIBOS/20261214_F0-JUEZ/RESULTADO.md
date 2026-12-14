## Encontrado
Rojo antes de editar producto (rojo3.txt, rc 1, 9 s). 116 pasan y 6 fallan. Juez en vivo y las dos etapas devuelven 0 en lugar de 2. Al interrumpir en r2 y r3 faltan los pendientes de las anteriores. Sin r1 en disco tampoco puede prepararse la colisión de r2.
Rojo ampliado (rojo4.txt). 7 fallan, 116 pasan. Las dos colisiones se resuelven sin rechazar al faltar el primer pendiente.
Rojo temporal2 antes de corregir guardarInforme. rc 1, 124 pasan. El finally borró un temporal ajeno tras EEXIST y su lectura devolvió ENOENT.
