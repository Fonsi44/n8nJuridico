# CONSUMOD

integrar la rama: SÍ
verificado: SÍ (24/24 focales, 419/419 con GIT_DIR=/nonexistent y 419/419 sin él, saber lint y pnpm verificar --sin-mutantes rc 0. Mutación general rc 124 en 288 s. Repetición focal independiente sobre la misma fuente, 116/125 eliminados, nueve supervivientes y cero agotados, 92,80 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2. D32 conforme. El filtro anterior al acceso a payload evita el fallo con null. El CLI rechaza días civiles inválidos y documenta las normalizaciones de Date.parse en eventos. Cotejados diff, resultados y fuente del informe de mutación.
P3 heredado fuera del contrato de JSON no objeto. Un objeto session_meta cuyo payload.cwd sea 42 aún puede provocar ERR_INVALID_ARG_TYPE al clasificar una sesión con llamadas. Se comprobó con datos sintéticos. Se deja como seguimiento.
Coordinación incorpora por separado la propuesta D21 de RESULTADO en herramientas-contexto.md. Cotejada contra main, 53 líneas y 4893 bytes. Saber lint correcto en 29 páginas.

Aprendido: [[herramientas-contexto]]

## Commit

fix(herramientas): CONSUMOD, calcular el consumo por intervalo local y omitir líneas inválidas

Por qué: las sesiones iniciadas antes del corte podían faltar y un null abortaba la lectura.
Qué: calcular diferencias de acumulados por instante y filtrar valores que no representan eventos.
Prueba: 24 focales, 419 generales en dos modos y 116/125 mutantes eliminados en la fuente.
