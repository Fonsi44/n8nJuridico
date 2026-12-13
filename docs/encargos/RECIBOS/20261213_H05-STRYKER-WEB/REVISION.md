# H05-STRYKER-WEB · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-stryker-web` sobre `main` en `8ac6e83`)

## Pruebas repetidas por el coordinador

- `pnpm -C web typecheck` y `pnpm -C web lint`: 0. `web/.stryker-tmp/` no queda en disco.
- Del RESULTADO, comprobado en sus registros: prueba focal sobre `lib/redaccion/escrito.ts` sin errores de sandbox, base
  ni checker; 131 mutantes en 152 s (1,16 s por mutante); esquemas `web_prueba_%` 0 antes y 0 después; `.env.local`
  llegó al sandbox sin leerse.

## Hallazgos

- **Dato para H13 (no es fallo de H05):** `escrito.ts` da 69,57 % (48 muertos, 21 supervivientes, 62 errores de
  compilación descartados), por debajo del 85 %. Qué hacer con los archivos de la web que ya estén por debajo lo decide
  el propietario antes de H13. Estimación de una pasada completa: unos 140 archivos; con ~1,2 s por mutante, horas, no
  minutos; se medirá antes de decidir si la puerta es solo por archivo tocado.
- `vitest.related: true` deja fuera las pruebas que solo lleguen por HTTP (anotado por Codex).

Aprendido: nada nuevo

## Commit

H05-STRYKER-WEB: configuración de Stryker en la web, probada en un archivo

Por qué: decisión del propietario (Stryker en la web al 85 % por archivo, D27); la puerta va en H13.
Qué: web/stryker.config.json (vitest-runner con related, checker TypeScript, umbrales 95/85/85, cleanTempDir always);
.stryker-tmp y reports fuera del lint y de tsc.
Prueba: focal sobre lib/redaccion/escrito.ts (131 mutantes, 152 s, 69,57 %), sin esquemas huérfanos; typecheck y lint 0.
