# P1-SSOB · Reversión del consumo SSO y concurrencia con la edición del despacho

integrar la rama: NO
verificado: SÍ (120/120 focal, 632/632 suite, dos controles suplementarios de reversión y seis interbloqueos reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

**P2 bloqueante #0075.** El orden de bloqueo del encargo original contemplaba solo las tres
operaciones SSO. Me faltó contrastarlo con la administración del despacho. Al reproducir el
cruce, coordinación y D32 cambiamos el dictamen a NO. P1-SSOC debe revisar el orden común.
Sin otros P1, P2 o P3 reproducidos. B corrige la omisión de la escritura de A.

- `d32_ssob_encargo` aprobó el encargo de huella
  `c25d6cb535e3993e86db44653a5093e1b2e350ebbb9102f1e3adf82012bd143a`.
  `d32_ssob_resultado` señaló el posible cruce al revisar el resultado y cotejó las tres
  reproducciones posteriores. Su primer SÍ estaba basado en el contrato de la operación aislada.
- META da rc 0, resultado presente y ejecutor cerrado. Resultado y parche cotejados con el
  worktree sobre `6723ff2`. SHA-256 del acumulado de las cinco altas,
  `ceb0efaa0fcabaacc86a3eb068bd4915bb3430c8ad1aead4391b2490614a3693`.
  Frente a A solo cambian la decisión en `web/lib/cuenta/sso.ts` y la prueba de SSO.
  La migración 029 sigue sin aplicar. Reservar el siguiente ordinal libre al integrar.

## Reproducción del P2

Cruce sobre una extracción de `e3c616c` con las cinco altas de B cotejadas por bytes.
La administración bloquea despacho y titular en `web/lib/cuenta/despacho.ts:30-34,118`.
Al insertar la actividad (126-131) necesita la cuenta del actor por la clave ajena de
`web/migraciones/002_expedientes.sql:1-4`. La revocación retiene esa cuenta y espera la
pertenencia en `web/lib/cuenta/sso.ts:155-159,193-202`. La creación y el consumo para el
titular siguen el mismo orden en las líneas 22-38. En una baja, la línea 101 de despacho
necesita además la pertenencia que la revocación puede haber bloqueado antes que la del
titular. Solo relajar la intensidad de bloqueo sobre cuentas conserva ese segundo ciclo.

| Operaciones concurrentes | Esperado | Observado con B |
| --- | --- | --- |
| Renombrar y revocar al miembro, dos veces | 200, 204, sin vínculo | 200, error técnico, vínculo activo |
| Retirar al miembro y revocar, dos veces | 200, 404 por la cascada | 200, error técnico, cero miembros afectados restantes, sin vínculo ni intento |
| Renombrar y consumir la prueba válida del titular | 200, true, cero intentos | 200, error técnico, un intento pendiente |
| Renombrar y emitir para el titular | 200, emisión válida | 200, error técnico, cero intentos |

En las seis ejecuciones hubo una sola actividad de edición. La sonda no produjo accesos ni
sesiones nuevas. Se usaron datos ficticios y tres instancias locales de PostgreSQL 17
desechables. En cada una `pg_stat_database.deadlocks` de la base web pasó de 0 a 2.
Cero esquemas de prueba al cierre y retirada comprobada de las tres instancias.

Para repetir, en una copia de prueba de `web/pruebas/cuenta-sso.test.ts` usar `datos`,
`intercalar`, `lanzar` y `bloqueo` del archivo. Los ensayos están en
`tmp_codex/salidas/coord-relevo/ssob-cruce/arbol/tmp_codex/salidas/cruce-{1,2,3}/`
del principal. Cada `cruce.ts` añade el caso desde la línea 982. Salidas en `cruce-*.log`,
códigos en `rc.txt` y contadores en `antes` y `despues`.

1. Retener `LOCK TABLE actividad_despacho IN SHARE MODE` desde la transacción inspectora del
   esquema propio. Lanzar `cambiarDespacho` con nombre nuevo. Observar mediante
   `pg_blocking_pids` que su INSERT espera por la inspectora. Para la baja, ordenar dos cuentas
   por UUID, dar al miembro la menor y al titular la mayor, emitir un intento, retener en cambio
   `LOCK TABLE miembros IN SHARE MODE` y observar el DELETE del miembro.
2. Lanzar la operación SSO con el mismo despacho. En B comprobar que está esperando en
   `miembros` por el PID de la edición. Dejar terminar la transacción inspectora, liberar su
   barrera y recoger ambas promesas y el estado. La barrera de laboratorio ya no interviene.
3. Orden usada en la copia con base temporal propia,
   `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-cruce-coord.test.ts -t 'coordinacion:' --reporter=verbose --silent=false`.
   Las cinco invocaciones terminaron con rc 1. La última ejercitó los dos casos de titular.

## Reparación y pruebas de B que se conservan

- En `sso.ts:105-147` la ausencia al bloquear resuelve false. El borrado sin fila tras bloqueo
  produce un error técnico neutro, sin causa y con reversión. El rechazo ordinario sí consume.
  En `cuenta-sso.test.ts:841-919` la marca del disparador se observa en el control confirmado y
  desaparece en ambos casos de reversión. Se comprueba el rechazo de la promesa y el uso único
  al retirar el disparador. La prueba roja sobre A registró ambos fallos.
- Repetición ordinaria en `tmp_codex/salidas/coord-ssob-web/` del worktree, siete archivos con
  120/120 y suite de 56 archivos con 632/632. Tipos, lint y build dieron 0. Mismos 52 esquemas.
  En `coord-ssob-aislado/`, 29/29 al repetir las 27 pruebas SSO y las dos sondas suplementarias
  de A con comprobación de la marca y del segundo consumo. Instancia retirada con cero esquemas.
- Repetí ambas mutaciones con `--timeoutMS 15000 --concurrency 3`. Fuentes idénticas a los JSON
  y todos los estados coincidentes con los de B por posición, mutador y sustitución. OIDC
  95/98 (96,94 %) y SSO 124/134 (92,54 %). Cero agotados y cero sin cobertura. Los mutantes
  73 y 79 de SSO caen por el consumo concurrente y la omisión del borrado. Supervivientes
  y límites en RESULTADO. Los dos rc 124 del autor quedan fuera. Sus censos inicial y final
  coinciden tras retirar dos esquemas propios de esos cortes.

## Para C

Tras localizar el destino, tomar un bloqueo compartido por fila del despacho exacto antes
de cuentas en las tres operaciones. Preservar el resto del orden y las revalidaciones de
sesión, pertenencia, vínculo, intento y hora. Probar los dos órdenes con la edición y la
independencia de despachos. En la prueba de caducidad durante el DELETE (755-799), mover la
pausa a una fila auxiliar para mantener la prueba después de la verificación de firma.

P1-SSO sigue abierta para el flujo completo y MFA. Sin acceso real, provisión ni proveedor.
PENDIENTE DEL PROPIETARIO la configuración externa y cualquier gasto.

Aprendido: [[trampas-encargos]]

## Commit

fix(cuenta): P1-SSOB, revertir el consumo si se omite el borrado del intento bloqueado

Propuesta retenida hasta corregir #0075 en P1-SSOC.
