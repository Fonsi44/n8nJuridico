# G-CONCILIACION · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-conciliacion`, RESULTADO y código; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: `src/salida/conciliacion.ts` y su prueba.
- Semántica leída en el código:
  - `conforme` exige que `sobrantes`, `duplicadas` y `distintas` estén vacías.
  - Una marca autorizada sin observación cuenta como `faltante`, y solo invalida si estaba consumida (un envío
    revocado antes del transporte no rompe la conciliación).
  - Una observación sin autorización consumida es `sobrante`.
  - `conciliarPeriodo` copia antes las observaciones y después lee las autorizaciones.
- Mutación del RESULTADO: 100 % (60 eliminados y 0 por tiempo, así que la cifra no está inflada por tiempos
  agotados).

## Hallazgos

- Ninguno. La garantía de cero peticiones sin autorización sigue pendiente de G-PROXY y del despliegue.

Aprendido: nada nuevo

## Commit

feat(salida): G-CONCILIACION, conciliación por periodo de marcas autorizadas y observadas

Por qué: spec §13 (línea 298); cada petición que sale debe tener una autorización de la puerta con la misma huella.
Qué: MarcaPeticion y AutorizacionPeriodo validadas con zod; dictamen con faltantes (solo invalidan si la marca estaba
consumida), sobrantes, duplicadas y distintas; conciliarPeriodo lee primero las observaciones.
Prueba: mutación 100 % sin tiempos agotados; verificar sin mutantes a 0.
