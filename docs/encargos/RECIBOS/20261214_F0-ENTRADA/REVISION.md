# F0-ENTRADA · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (281 focales, 2018 pasan y una omitida en verificar, mutación 100 % y 93,86 %, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- Contador del SDK en POST a partir de 95 001 bytes con modelo y esquema de redacción. La prueba real con transporte interceptado conserva el coste del plan en los rechazos. D32 sin defectos funcionales, señala el intento bloqueado de resolver npm. Repetición de coordinación sin conexión al registro.
- Informes coincidentes. Ruta 5/5, proveedor 107/114. Cero tiempos agotados. Los siete supervivientes del proveedor son literales de validaciones fuera del contador.
- Primera devolución por aislamiento. Sin N8N_VERIFICAR, con DATABASE_URL de prueba en 127.0.0.1:1, los dos casos de POST intentan inicializar pool y dan ECONNREFUSED. La fixture crea un esquema y migra en la conexión indicada. Exigir la marca del envoltorio antes de inicializarla y mantener las pruebas activas en su Postgres efímero.

Aprendido: nada nuevo

## Commit

fix(chat): F0-ENTRADA, comprobar el tamaño de entrada antes de reservar

Pendiente de acotar las nuevas pruebas al entorno efímero.
