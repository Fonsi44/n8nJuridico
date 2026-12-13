# H10-CIERRE-AUDITORIA · El cierre no pide otra auditoría D33 mientras una tiene dictamen sin cerrar

Complejidad: baja (una condición nueva en el gancho de cierre y sus tests)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Propietario (13/12/2026): «puedes corregir ese gancho de cierre de las auditorías para ponerlo al día?».
- `motivoCierre` (`herramientas/lib/ganchos.mjs:38-52`) bloquea el cierre con «hay N commits de Claude sin auditar por
  Codex (D33): node herramientas/codex.mjs auditar» siempre que `pendientes > 0` y no haya encargos en curso
  (`herramientas/gancho.mjs:204-221`). No distingue el caso de una auditoría que ya terminó (su recibo tiene
  `META.json`) y espera la revisión del coordinador o su única reapertura (aún sin `REVISION.md`): hoy es A11
  (`docs/encargos/RECIBOS/20261213_A11-AUDITORIA/`, NO CONFORME, reapertura aplazada a propósito). En ese caso, lanzar
  otra auditoría duplica la abierta, así que el bloqueo se repite en cada cierre sin salida útil.
- Los recibos ya se leen en `encargosDelRepo()` (`herramientas/gancho.mjs`, con `meta` y `revision` por recibo).

## Lo que hay que hacer

1. Nueva función pura exportada en `herramientas/lib/ganchos.mjs`: `auditoriaAbierta(recibos)` → el `nombre` del último
   recibo (orden por nombre) cuyo nombre acaba en `_A<dos o más cifras>-AUDITORIA` (no `-AUDITORIA-WEB` ni otros
   sufijos), con `meta` verdadero y `revision` falso; si no hay ninguno, `null`.
2. `motivoCierre` recibe `auditoriaAbierta` (nombre o `null`). Si hay pendientes y una auditoría abierta, no bloquea por
   D33: devuelve un `systemMessage` informativo «Hay N commits de Claude sin auditar por Codex (D33); la auditoría
   <nombre> tiene dictamen sin REVISION.md: revísala o reábrela antes de lanzar otra.». Los bloqueos por documentación
   y por `saber lint` no cambian y tienen prioridad.
3. `herramientas/gancho.mjs` (`cierre`) calcula `auditoriaAbierta(encargosDelRepo().recibos)` solo cuando hay pendientes
   y se lo pasa a `motivoCierre`.
4. Actualiza la viñeta **cierre** de `docs/conocimiento/paginas/ganchos.md`; la página tiene 59 líneas y no puede pasar
   de 60: compacta el texto si hace falta.

## Comprobación previa

- Rojo actual: `motivoCierre({ rutas: [], lintOk: true, yaBloqueado: false, pendientes: 3, encargosEnCurso: 0 })`
  devuelve `decision: "block"` aunque exista un recibo de auditoría terminado sin revisión.

## Archivos que puedes tocar

`herramientas/lib/ganchos.mjs`, `herramientas/lib/ganchos.test.mjs`, `herramientas/gancho.mjs`,
`docs/conocimiento/paginas/ganchos.md`, `tmp_codex/RESULTADO.md`.

## Tests

- En `herramientas/lib/ganchos.test.mjs`: `auditoriaAbierta` con A10 cerrada y A11 abierta → A11; con
  `A10-AUDITORIA-WEB` abierta sola → `null`; sin `meta` (en marcha) → `null`; todas con revisión → `null`.
  `motivoCierre` con pendientes y auditoría abierta → `systemMessage` que nombra la auditoría y sin `decision`; con
  pendientes, sin auditoría abierta ni encargos → sigue bloqueando como hoy; con lint roto y auditoría abierta → bloquea
  por el lint.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint`, `pnpm verificar --sin-mutantes` y
  `echo '{}' | node herramientas/gancho.mjs cierre` (pega su salida).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
