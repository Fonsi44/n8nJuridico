# D1-PLANTILLASE

integrar la rama: NO
verificado: SÍ (19/19 focales, 958/958 generales, tipos, lint, build y dos comprobaciones de retirada del esquema, cinco fuentes de mutación cotejadas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

P1 sin hallazgos.

P2. Redactor detecta 60/75, un 80 % sin agotados frente al 85 % exigido por fuente. Revisar en particular las líneas 131 y 132. La repetición de Hoja supera la objeción inicial de D32 con 41/48 sin agotados. Escrito detecta 63/72 y las rutas de borrador y escrito 16/16 y 5/5. El proceso original terminó con código 143 y resultado parcial.

P3. El rechazo ya distingue versión y huella. Falta comparar la fila completa, incluidos docx_cifrado y huella_vista, sin registrar contenido.

Aprendido: nada nuevo

## Commit

test(web): D1-PLANTILLASE, distinguir el rechazo por versión y por huella

Por qué: evitar atribuir el rechazo al motivo equivocado.
Qué: aislar las condiciones de rechazo con persistencia real.
Prueba: 958 generales y cinco mediciones. Redactor queda por debajo de la aceptación.
