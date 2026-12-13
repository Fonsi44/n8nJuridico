# G-CLAVES-PERSISTIR · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-claves-persistir`, RESULTADO y diff; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: la migración `db/motor/003_claves.sql`, el adaptador `claves-postgres.ts` y su prueba de base.
- Migración: RLS forzada con `expediente.autorizado`; REVOKE a PUBLIC; permisos mínimos (SELECT e INSERT, más DELETE
  solo en `claves_envueltas`); las claves se guardan envueltas (`bytea`), nunca en claro, con la maestra por id.
- Lo ajeno responde «Asunto no disponible». Del RESULTADO: `verificar --sin-mutantes` a 0 (1.336 pasadas) y mutación del
  adaptador al 96,10 %.

## Hallazgos

- P3: la independencia física del almacén y del registro es de despliegue; la prueba es una restauración sintética
  local (lo dice el RESULTADO). Va al Plan 8 con la puerta remota.

Aprendido: nada nuevo

## Commit

feat(expediente): G-CLAVES-PERSISTIR, claves envueltas y registro de borrados en la base del motor

Por qué: plan 3, fase G; las claves de cada expediente deben sobrevivir al proceso y el borrado debe ser verificable
también frente a una restauración.
Qué: migración 003 con claves_envueltas y registro_borrados (RLS forzada, permisos mínimos); adaptador que guarda,
lee y borra claves envueltas, marca el borrado en el registro y lo aplica antes de servir una restauración.
Prueba: verificar sin mutantes a 0; mutación 96,10 % en claves-postgres.ts.
