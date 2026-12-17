# F4-PALANCASSC

integrar la rama: NO
verificado: SÍ (parche y tres contraejemplos de rechazo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

La ejecución terminó con rc 143 y sin RESULTADO.md. El diff coincide con el árbol. Los registros del autor muestran 210 pruebas focales y 3689 generales con cuatro omitidas. La mutación final por tramos quedó incompleta. No certifico el umbral.

Confirmo los dos P2 de D32. sondaSC17.sh da saldo 1 y pasa true al agregar una búsqueda vacía tras ocho evidencias o al permitir 31 intentos donde el plan y sus relajaciones admiten hasta 30. También reproduje con corte-rc-sc.sh el saldo 1 con una búsqueda vacía tras alcanzar las cinco candidatas. Regla común ampliada y SD solicitada.

## Commit

Sin integración.
