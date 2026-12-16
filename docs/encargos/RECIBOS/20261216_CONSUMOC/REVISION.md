# CONSUMOC

integrar la rama: NO
verificado: SÍ (repetí 17/17, 411/411 con y sin GIT_DIR, lint y verificar sin mutantes a cero. Mutación general 124 al límite de tiempo tras 8 de 115. Focal repetida sobre fuente idéntica, 108/115 eliminados, siete supervivientes y cero expiraciones)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1. P2 de D32 confirmado con HOME temporal en el CLI. Una línea null en un archivo del 29/11 aborta al acceder a payload la consulta del 15/12 desde las 00:00 que sin ruido devuelve una sesión. El recorrido ampliado expone la consulta a archivos antiguos. P3 documental confirmado, Date.parse normaliza el 30 de febrero al 2 de marzo. Precisar el contrato en D.

Descarto en este entorno el otro P3 de D32. El CLI excluye la medianoche del año expandido y sí incluye el mediodía del último día de 9999 en UTC y Madrid. La suite del coordinador no reprodujo el bloqueo de Seatbelt. D21 queda para la corrección.

Aprendido: nada nuevo

## Commit

fix(herramientas): CONSUMOC, atribuir consumo por instante de actividad

Por qué: hay actividad fuera del día de creación de una sesión.
Qué: consultar el intervalo local con acumulados por instante. Devuelto por eventos no objeto.
Prueba: 17 focales, dos pasadas de 411 y reproducción del fallo con JSONL sintético.
