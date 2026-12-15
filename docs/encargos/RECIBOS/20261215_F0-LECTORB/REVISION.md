# F0-LECTORB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (69 focales, 2317 generales y una omitida, 673 mutantes cotejados, 442/473 sin agotados, D32)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

El mapa se toma por descriptores sin invocar el accesor de #0227. D32 identificó dos regresiones en la detección del prototipo. Reproduje 19 discrepancias en 32 controles de forma. #0234 P2 una colección con prototipo intermedio se confunde con hechos vacíos. #0235 P3 mapas JSON de otro contexto se rechazan. Requiere la regla de hechos en el acumulado.

Aprendido: nada nuevo

## Commit

fix(eval): proteger la lectura de hechos y las cabeceras normalizadas

Pendiente de corregir la comprobación de forma de los hechos.
