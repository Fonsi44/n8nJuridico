# G-PROXY-TRABAJADORB · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-proxy-trabajador-b`; criterio fijado antes y comprobado fuera del sandbox)

## Criterio fijado antes del resultado y comprobación

- Fuera del sandbox, con `--reporter=verbose`, las dos «Darwin real» salen con ✓, no con ↓: «transforma bytes sin heredar
  la centinela» (29 ms) y «permite el control y deniega con EPERM al aislado» (57 ms). En total, 35 pasadas y 1 omitida
  (la de «fuera de Darwin»).
- Diff: solo la prueba. `sandboxAplicable` se calcula una vez con `spawnSync('/usr/bin/sandbox-exec', …)` y sustituye a
  la condición de plataforma en las dos reales.

## Hallazgos

- P2, #0058: las dos únicas pruebas del aislamiento real pueden omitirse sin que nada falle; la revisión de la fase G
  debe exigir verlas ejecutadas en este Mac.

Aprendido: nada nuevo

## Commit

test(expediente): G-PROXY-TRABAJADORB, las pruebas reales de Darwin se omiten si no se puede aplicar un perfil

Por qué: dentro del sandbox de Codex no se puede anidar sandbox-exec y pnpm verificar fallaba en cada encargo.
Qué: sandboxAplicable con una sonda de sandbox-exec; las dos pruebas reales solo se omiten donde no se puede aplicar
un perfil.
Prueba: fuera del sandbox, las dos reales pasan (✓); dentro, se omiten.
