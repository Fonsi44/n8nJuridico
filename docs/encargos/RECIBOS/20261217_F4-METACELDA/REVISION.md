# F4-METACELDA

integrar la rama: SÍ
verificado: SÍ (25 focales, 3602 generales y una omitida, 34/34 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Dictamen

Sin P1 ni P2. El parche coincide con el diff contra HEAD y afecta solo a observacion.ts y su prueba. La celda sin prototipo evita recuperar datos e identidad heredados tras el borrado. Se conserva la liberación de referencias y el contrato. Verifiqué el rojo del autor en los cuatro casos negativos y el control positivo de parada nula con cero tokens. El hijo aislado restaura los descriptores en finally y distingue arranque y aserción. Cubre #0284.

Repetí focal, verificación sin mutantes y mutación, rc 0. El autor obtuvo 3599 y cuatro omitidas de 3603. Mi informe local mc17.mut.json con SHA-256 1f52d353ca544c2267fff7be2131d8cf4ec5c9f6fe87a7d5d8d0a294e1c85c48 coincide en fuente y en los 61 operadores, ubicaciones y sustituciones del inventario. 27 CompileError, 34 eliminados, ningún vivo ni agotado. Neto 100 %.

P3 de la revisión independiente reproducido en Node. Si se fuerza undefined como identidad tras el cierre se compara igual al campo borrado. El contrato exige object y el proveedor actual pasa la petición real. Pendiente de robustez fuera del contrato. Sin medición ni conclusión sobre fallos históricos.

## Commit

fix(llm): F4-METACELDA, impedir que una observación herede datos o identidad

Crear sin prototipo la celda privada de cada llamada. Comprobar cierre,
conflicto, depósito tardío y control válido en un proceso aislado.
Pasan 25 pruebas focales, verificación general y 34 de 34 mutantes netos.
