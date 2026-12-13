# G-APROBACION-PERSISTIR · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-aprobacion-persistir`, RESULTADO y diff)

## Comprobaciones del coordinador (las órdenes las repite `integrar`)

- Diff: los cinco archivos permitidos. Son la migración `db/motor/002_aprobaciones.sql`, el repositorio
  `src/expediente/bd/aprobaciones.ts` y sus pruebas, con `aislamiento.db.test.ts` generalizado y `crearEntorno({ conexiones })`.
- Migración: RLS habilitada y forzada en las tres tablas con `expediente.autorizado` en USING y WITH CHECK; REVOKE a
  PUBLIC y permisos por tabla; ids acotados (`btrim(id) <> '' AND length(id) <= 256`) y huellas de 64 hexadecimales.
- Bloqueo por expediente con `pg_advisory_xact_lock(hashtextextended(despacho || '/' || expediente, 0))`.
- Del RESULTADO: 75 pruebas focales con Postgres real; `pnpm verificar --sin-mutantes` a 0 (1.235 pasadas y una
  omitida, el ciclo real del llavero de macOS); mutación de `aprobaciones.ts` al 94,20 %.

## Hallazgos

- Ninguno P1 ni P2. La integración repite el corte del 85 %.

Aprendido: nada nuevo

## Commit

feat(expediente): G-APROBACION-PERSISTIR, aprobaciones y huellas de pasaje en la base del motor con RLS

Por qué: plan 3, fase G; las aprobaciones de salida deben sobrevivir al proceso y quedar aisladas por asunto.
Qué: migración 002 con estado_aprobacion, huellas_pasaje y aprobaciones (RLS forzada, permisos por tabla, ids
acotados); repositorio con bloqueo por expediente, revisión esperada e invalidación por conjunto; entorno de pruebas con
varias conexiones.
Prueba: 75 pruebas focales con Postgres real; mutación 94,20 % en aprobaciones.ts.
