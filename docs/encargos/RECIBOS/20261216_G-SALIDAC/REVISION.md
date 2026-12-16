# G-SALIDAC

integrar la rama: SÍ
verificado: SÍ (48/48 en arquitectura, 147/147 en salida, diff limpio. Solo pruebas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2. Se coteja la identidad del archivo que resuelve TypeScript con la configuración del proyecto. La barra inversa resuelta al proveedor se detecta y el homónimo TSX distinto se acepta. El cambio queda limitado al test.

P3 heredado de D32. Un literal entre paréntesis en una importación dinámica tiene como padre ParenthesizedExpression y no se visita como argumento directo. El encargo pide conservar ese detector y sustituir el cotejo del destino. Queda para seguimiento separado.

Aprendido: nada nuevo

## Commit

test(salida): G-SALIDAC, cotejar el destino resuelto de las importaciones

Por qué: el sufijo del módulo omitía referencias reales y confundía archivos homónimos.
Qué: compara las rutas que TypeScript resuelve desde cada consumidor.
Prueba: 48 casos de arquitectura y 147 de salida.
