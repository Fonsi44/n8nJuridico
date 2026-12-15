# F0-VIGILANCIAF · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (168 focales, 2241 generales y una omitida, 1194 mutantes cotejados, 644/736 estrictos, D32)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

El WeakMap cierra #0231 y los 24 casos habituales de #0230 pasan. D32 reprodujo #0236 P1. La fábrica crea la función bajo otro contexto y una denegación concurrente recibida por su consulta pendiente deja el mensaje del conector en el JSON. Se requiere saneamiento desde la fábrica hasta el fin de ese caso.

Aprendido: nada nuevo

## Commit

fix(eval): proteger los rechazos en todas las consultas de cada caso

Pendiente de corregir #0236 en el acumulado.
