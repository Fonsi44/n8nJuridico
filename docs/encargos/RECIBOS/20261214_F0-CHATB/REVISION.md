# F0-CHATB · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (32 focales, 2023 pasan y una omitida, 77/89 mutantes muertos, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto y dos archivos del acumulado. D32 conforme. Los eventos registran sitio y clase fijos. Una excepción al escribir el registro no impide la entrega del final o del error genérico. Cancelar no reabre el flujo.
- El caso de reversión se ejecuta con Postgres efímero. Fuera del envoltorio, la misma orden con filtro y URL ficticia omite la prueba sin conectar. Rojo previo documentado y verde repetido.
- Fuente cotejada. Repetición conservadora 86,52 %, con 45 descartados por compilación, 9 tiempos agotados, un mutante sin cobertura y dos supervivientes en 60 y 118 (cabecera de longitud y cierre). La entrega registró 78/89 con plazo mayor.

Aprendido: nada nuevo

## Commit

fix(chat): F0-CHATB, conservar el evento terminal aunque fallen el guardado y el registro

Registra fallos sin datos de la conversación y preserva la respuesta y la cancelación ante errores de persistencia o de stderr. Resuelve #0167.
