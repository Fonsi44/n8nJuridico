# G-COLA · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-cola`, RESULTADO y diff; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: la migración `db/motor/004_trabajos.sql`, `src/expediente/bd/cola.ts` y su prueba de base.
- Migración: RLS forzada en `expediente.trabajos` con política por asunto; permisos SELECT, INSERT y UPDATE, sin
  DELETE.
- Del RESULTADO: 214 casos en los tres archivos pedidos (174 de cola en PostgreSQL 17); `verificar --sin-mutantes` a 0
  (1.527 pasadas); mutación 99,06 % (105 eliminados y un superviviente equivalente en `cola.ts:106`: el UPDATE posterior
  también rechaza la fila sin bloqueo, y el rechazo inmediato se conserva por claridad).

## Hallazgos

- Ninguno P1 ni P2.

Aprendido: nada nuevo

## Commit

feat(expediente): G-COLA, cola durable con concesiones por generación, cuarentena y conciliación

Por qué: plan 3 y spec §5-§6; cada etapa del motor corre una sola vez por clave de idempotencia y sobrevive a caídas.
Qué: migración 004 con trabajos (RLS forzada); concesión con generación y vencimiento, latido, cancelación con efecto
por conciliar, cuarentena por presupuesto de intentos, recuperarVencidas y tabla de transiciones completa.
Prueba: 174 pruebas de cola en Postgres real; mutación 99,06 %.
