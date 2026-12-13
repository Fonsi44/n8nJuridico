# G-AISLAMIENTO · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-aislamiento` sobre `main` en `8540b68`)

## Pruebas repetidas por el coordinador

- Recuento en el clúster tras la sesión: 0 bases `motor_prueba_%` y 0 roles `motor_%`.
- Del RESULTADO: `aislamiento.db.test.ts` 22/22 con el pool conectado como el rol de aplicación; mutación final de
  `conexion.ts` y `migrar.ts` al 100 % (36 detectados, 11 de compilación, 0 supervivientes); las dos primeras pasadas de
  mutación dejaron bases y roles huérfanos y Codex corrigió el cierre del entorno y el barrido (prueba con huérfanos
  sembrados y barridos); `pnpm verificar --sin-mutantes` 0 con 1173 pruebas.

## Hallazgos

- Pendiente de la fase G, no de este encargo: la revisión de seguridad independiente con CONFORME estricto
  (propietario, 13/12/2026) antes de dar por cerrada la fase.

Aprendido: nada nuevo

## Commit

feat(expediente): G-AISLAMIENTO, base del motor con RLS forzada por asunto, dos roles y pruebas de fuga

Por qué: Plan 3, fase G (G-AISLAMIENTO); spec del motor §7.
Qué: db/motor/001_esquemas.sql con los esquemas expediente y reid, claves compuestas, FORCE ROW LEVEL SECURITY por despacho,
usuario y asunto, y un rol con LOGIN por esquema; conContexto con set_config transaccional y sin cliente crudo; migrador
de db/motor/; entorno de pruebas con base y roles temporales y barrido de huérfanos.
Prueba: 22 pruebas de fuga con el rol de aplicación; mutación 100 %; 0 bases y roles temporales al terminar.
