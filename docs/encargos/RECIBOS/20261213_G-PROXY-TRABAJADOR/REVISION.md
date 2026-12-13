# G-PROXY-TRABAJADOR · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-proxy-trabajador`; prueba real de Darwin ejecutada por el coordinador)

## Comprobaciones del coordinador

- Diff: `src/expediente/adaptadores/trabajador-aislado.ts` y su prueba.
- Dentro del sandbox de Codex no se puede anidar `sandbox-exec` (sale con 71, «Operation not permitted»). Fuera del
  sandbox, en el worktree, `vitest run tests/expediente/adaptadores/trabajador-aislado.test.ts` da 35 pasadas y 1
  omitida (la de «fuera de Darwin»). Las dos pruebas reales pasan: «transforma bytes sin heredar la centinela» y
  «permite el control y deniega con EPERM al aislado». No queda ningún `sandbox-exec` vivo después.
- En la CI (Ubuntu, sin Stryker) se omiten las reales y corren las de contrato y rechazo; la mutación la mide
  `integrar` en este Mac, con las reales.

## Hallazgos

- P3: los encargos que necesitan `sandbox-exec` real no pueden probarlo dentro de Codex; lo ejecuta el coordinador.
- P3, #0050: pnpm volvió a reinstalar desde la red al faltar `web/node_modules`/`node_modules` en el worktree.

Aprendido: nada nuevo

## Commit

feat(expediente): G-PROXY-TRABAJADOR, trabajadores sin red a nivel del sistema con sandbox-exec en macOS

Por qué: plan 3 y spec §6.4; los procesos que tocan el expediente no deben poder abrir conexiones.
Qué: lanzadorPara y crearEjecutor con perfil fijo sin red, ruta absoluta obligatoria, entorno mínimo, tiempo y tamaño
de salida máximos y cierre del hijo en finally; fuera de Darwin se rechaza.
Prueba: pruebas reales de Darwin (EPERM en el aislado) ejecutadas fuera del sandbox; mutación en la integración.
