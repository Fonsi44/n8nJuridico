# F0-CHAT · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (29 pruebas focales, 2020 superadas y una omitida, 77/88 mutantes muertos, ambos diff limpios)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto y alcance de dos archivos. Stryker 87,50 % con siete tiempos agotados, tres supervivientes (condición de lectura 52, cierre 109 y 110) y uno sin cobertura. Los supervivientes señalan límites de las pruebas de lectura y cierre.
- P3 D32 confirmado en el handler real con tsx. Si appendExchange rechaza y stderr.write lanza una vez, se entrega error en vez de final. Si falla el registro externo puede faltar el terminal. Aislar el registro de los dos caminos sin reintentar ni registrar el error del propio registrador. Probar ambos terminales y cancelación ante el fallo síncrono.
- P3 D32 en tests/server/chat.test.ts:238. La nueva prueba crea un esquema con cualquier DATABASE_URL. Exigir además N8N_VERIFICAR=1 del envoltorio. Verificar que se ejecuta en el entorno efímero y que se omite fuera de él sin conectar.
- La recuperación de la respuesta es el criterio de #0167. Se devuelve por primera vez con estos dos ajustes acotados.

Aprendido: nada nuevo

## Commit

fix(chat): F0-CHAT, conservar el resultado cuando falla el guardado

Pendiente de proteger el terminal ante el fallo del registro y acotar la prueba de Postgres.
