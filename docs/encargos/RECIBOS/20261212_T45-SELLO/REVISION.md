# Revisión de T45-SELLO

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Huellas selladas comprobadas antes de medir contradicciones (A03 P2). Stryker del coordinador: contradicciones.ts 86,14 %, medir-contradicciones.ts 86,07 %.

Aprendido: [[metodo-evaluacion]]

## Commit
fix(eval): el arnés de contradicciones comprueba las huellas selladas antes de medir (T45-SELLO)

Por qué: auditoría A03 (P2): una lista reordenada conservaba los ids, cambiaba la huella y el arnés medía igual.
Qué: sha256 de la batería y de las dos listas contra las constantes selladas antes de cualquier llamada; un test ata
cada constante a eval/PRERREGISTRO.md.
Prueba: Stryker de los dos archivos 86,14 % y 86,07 % (medido por el coordinador).
