# F0-ENTRADAB · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (281 focales, 2018 pasan y una omitida, 100 % y 93,86 % de mutación, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto y D32 conforme. Frente a la primera entrega cambia únicamente la guarda de las dos pruebas POST. Ambas se ejecutan en el envoltorio. Con URL ficticia y sin la marca el filtro acaba con cero y no intenta conectar.
- La ruta escala al contador del SDK por encima del umbral. Las respuestas del transporte simulado cubren dos modelos, rechazo sin reservar y liquidación del plan. No se publica la clave ni el detalle privado.
- Repetición de ruta 5/5. La repetición de proveedor de esta ronda agotó los 280 s y se descarta. Cotejé los 166 mutantes y la fuente del informe original de esta entrega contra la instrumentación completa, 107/114, 52 errores de compilación y siete literales supervivientes, sin tiempos agotados. Coincide con mi primera ejecución sobre el proveedor sin cambios.

Aprendido: nada nuevo

## Commit

fix(chat): F0-ENTRADAB, contar la entrada grande antes de reservar el gasto

Conecta POST con el contador para la petición del modelo de redacción. Comprueba los límites de entrada y el gasto en Postgres efímero.
