# F4-RETIRADASC

integrar la rama: NO
verificado: SÍ (195 focales, 3660 generales y una omitida, un contraejemplo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

La sonda de B ya da cero accesos y cuatro cierres correctos. Confirmo el P2 de D32. sondaRetC17.cjs devuelve una conversión y un acceso al índice después del cierre al devolver un objeto en length. Solo se demuestra en la factoría aislada con Proxy.

También reproduje el P3 con la misma sonda ampliada. Una longitud objeto que se convierte en cero queda retenida por referencia en frases.
Parche cotejado y pruebas rc 0 en retc17.check. Inventarios de 465 y 78 sin huecos ni duplicados tras descontar 21 solapamientos, 252/270 penalizando el motivo vacío y 36/36. Regla ampliada y D pedida.

## Commit

Sin integración.
