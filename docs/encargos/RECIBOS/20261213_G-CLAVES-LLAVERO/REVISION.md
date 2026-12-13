# G-CLAVES-LLAVERO · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-llavero` sobre `main` en `50cf990`)

## Pruebas repetidas por el coordinador

- Ciclo real fuera del sandbox de Codex (que no deja crear llaveros): `vitest run
  tests/expediente/adaptadores/llavero.test.ts` 11/11, incluida «aísla el ciclo real en un llavero temporal de macOS».
  Antes y después, la lista de llaveros del usuario es la misma y `security find-generic-password -s n8njuridico-maestra`
  da 44 (no existe) en el llavero del usuario.
- Del RESULTADO: mutación de `llavero.ts` 96,92 %; `/usr/bin/security` con ruta absoluta y llavero explícito; el
  secreto viaja por la entrada estándar (`security -i`).

## Hallazgos

- **P3:** en el sandbox de Codex el ciclo real se omite (`SecKeychainCreate` -25294); la integración y la CI de Linux lo
  omiten también, así que el ciclo real solo lo acredita una ejecución en macOS fuera del sandbox, como esta.

Aprendido: nada nuevo

## Commit

feat(expediente): G-CLAVES-LLAVERO, adaptador del Llavero de macOS para la clave maestra

Por qué: Plan 3, G-CLAVES (Llavero en desarrollo, spec del motor §11).
Qué: crear, leer y borrar la clave maestra con /usr/bin/security en un llavero explícito, el secreto por stdin y sin
diagnósticos en los errores; pruebas con un llavero temporal propio.
Prueba: mutación 96,92 %; ciclo real 11/11 en macOS fuera del sandbox, sin cambios en el llavero del usuario.
