# H16-GANCHOSM

integrar la rama: NO
verificado: SÍ (65/65 focales, 398/398 generales de herramientas y lint en verde. Repetición focal de mutación sobre normas.mjs con 1044 eliminados de 1201, 86,93 % real, 151 supervivientes y 6 agotados)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

PENDIENTE DEL PROPIETARIO. Dictamen técnico favorable de D32 y coordinación para #0250 y #0251. La integración de controles requiere el visto bueno expreso del propietario. No se autoriza el pase a main.

Sin P1 ni P2. El único cambio es normas-cobertura.test.mjs. Las cinco simulaciones conservan el índice y se distingue la segunda edición de MultiEdit. La medición general sigue pendiente. El ejecutor alcanzó los 284 s con código 124 y mi primera repetición agotó el límite en cola. El encargo admite documentar ese límite. La segunda focal coincide con el informe del ejecutor, sin acreditar los seis agotados. #0154 sigue abierta.

P3. El doble ordena por unidades UTF-16 y Git por bytes. U+10000 y U+E000 se ordenarían al revés. No afecta a las rutas ASCII de la matriz.

Aprendido: nada nuevo

## Commit

test(herramientas): H16-GANCHOSM, comprobar escrituras e índice simulado

Por qué: distinguir denegaciones reales y efectos de las simulaciones en el índice.
Qué: ampliar la matriz de escrituras y las comprobaciones del doble de Git.
Prueba: 65 focales y 398 generales en verde, mutación focal real del 86,93 %.
