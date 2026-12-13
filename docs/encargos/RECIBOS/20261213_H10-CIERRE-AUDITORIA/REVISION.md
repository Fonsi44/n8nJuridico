# H10-CIERRE-AUDITORIA · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-cierre-auditoria` sobre `main` en `73886cf`)

## Pruebas repetidas por el coordinador

- `node --test herramientas/lib/*.test.mjs`: 246/246; con `GIT_DIR=/nonexistent`: 246/246. `saber lint`: ok.
- `echo '{}' | node herramientas/gancho.mjs cierre` sobre el repo real: ya no bloquea; devuelve el aviso «Hay 329
  commits de Claude sin auditar por Codex (D33); la auditoría 20261213_A11-AUDITORIA tiene dictamen sin REVISION.md:
  revísala o reábrela antes de lanzar otra.».
- Orden de `motivoCierre`: los bloqueos por documentación y por lint se evalúan antes que el aviso; una auditoría en
  marcha (sin `META.json`) no cuenta como abierta y sigue contando como encargo en curso.

## Hallazgos

Ninguno. El interruptor es la ausencia de `REVISION.md` en la auditoría: el coordinador la escribe al cerrar la
reapertura de A11, y el cierre vuelve a pedir la siguiente auditoría.

Aprendido: [[ganchos]]

## Commit

H10-CIERRE-AUDITORIA: el cierre avisa, sin bloquear, mientras una auditoría D33 tiene dictamen sin revisar

Por qué: el propietario pidió poner al día el gancho de cierre: pedía otra auditoría D33 en cada cierre aunque A11
tuviera dictamen y su reapertura estuviera aplazada a propósito.
Qué: auditoriaAbierta(recibos) da la última A<nn>-AUDITORIA con META.json y sin REVISION.md; motivoCierre la usa para
avisar en lugar de bloquear; los bloqueos por documentación y lint no cambian; ganchos.md al día.
Prueba: node --test herramientas/lib/*.test.mjs 246/246 (también sin .git); gancho de cierre real con el aviso de A11.
