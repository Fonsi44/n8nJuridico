# F0-ERRORES · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (213 pruebas focales, 2016 superadas y una omitida en verificar, mutación 243/267, ambos diff limpios)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META confirma resultado, salida 0 y dos archivos permitidos. El fallo interno produce un error nuevo, constante y sin causa. El nombre registrado procede de una lista cerrada. Se conservan presupuesto, rechazo, indisponibilidad con causa, orden de artículo y reintentos.
- D32 señaló el P3 #0183. Reproduje en Node que un Proxy creado por código local puede lanzar desde getPrototypeOf antes del saneamiento. Es previo y exige un objeto ejecutable que no se obtiene del JSON de entrada. Queda registrado para endurecer la clasificación. Sin P1 ni P2.
- Repetí las tres órdenes del encargo. Stryker coincide con la fuente. De 457 mutantes, 190 no compilan, 243 muertos, 11 tiempos agotados y 13 vivos. El 91,01 % excluye los tiempos agotados del numerador.
- El único superviviente del cambio (342) sustituye [omitido] por la cadena vacía que el registrador normaliza al mismo valor. Quedan fuera del cambio pruebas pendientes de orden del historial (94), segundo conector (134), límite y parada de candidatas (156, 157), coincidencia de evidencias (cinco en 173), separador de frases (321) y referencias rechazadas (326). En 193 la igualdad vuelve a asignar la misma fecha.

Aprendido: nada nuevo

## Commit

fix(pipeline): F0-ERRORES, distinguir las excepciones internas de una caída del modelo

El evaluador recibe una incidencia con mensaje fijo. Se prueban las dos entradas del pipeline y el saneamiento de la traza.
