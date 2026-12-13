# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
