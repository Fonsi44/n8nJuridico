# T31-CONTRADICCIONES · Reapertura 3

## Skills usadas

- `superpowers:using-superpowers` para cargar las instrucciones aplicables.
- `superpowers:test-driven-development` para reproducir los dos fallos de referencia con T33 antes de actualizar las expectativas y diseñar los controles de comportamiento.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la huella y el alcance del diff.
- `cierre-de-sesion` para documentar la entrega y ejecutar el lint del conocimiento. El encargo reserva el registro y la integración al coordinador.

## Bloqueado

Las dos ejecuciones de `pnpm verificar` con los 33 archivos de Stryker terminaron con rc 124 al alcanzar el tope de ejecución del encargo. El reintento llegó a 606 de 3967 mutantes y estimaba unos 35 minutos restantes. Typecheck, lint, cobertura y duplicados pasaron en las dos ejecuciones. La verificación con mutaciones acotadas a `eval/contradicciones.ts` terminó con rc 0.

## Cambiado

- `tests/eval/contradicciones.test.ts` — fija los IDs válidos por mitad y los descartes del auditor T33, conserva los controles de la reapertura 2 que ya estaban en el worktree y comprueba el comportamiento sin exigir textos completos de diagnóstico.
- `tmp_codex/RESULTADO.md` — registra la validación y las comprobaciones.
- `tmp_codex/salidas/` — guarda las salidas íntegras.

## Encontrado

| Mitad | Negación | Cantidad | Sujeto | Total válido |
| --- | ---: | ---: | ---: | ---: |
| ajuste | 38 | 8 | 23 | 69 |
| final | 38 | 6 | 22 | 66 |

T33 dejó fuera cuatro variantes adicionales por `cifra_sin_respaldo`. En ajuste, `lit-lgt-plazo-1-cantidad` y `pre-lec-recurso-1-cantidad`. En final, `lit-lec-verbal-1-cantidad` y `temp-lgt-recargo-reduccion-1-cantidad`.

Los controles de comportamiento añadidos comprueban los límites de línea con LF y CRLF, las comillas angulares que determinan la mitad y el descarte cuando falta evidencia para el caso. Stryker atribuyó tres mutantes detectados al control con LF y seis al de las comillas.

La huella SHA-256 de la batería es `833f25f2ec650b5a72ee3dd8f3da4d5492ba97f14efbd81bc42c08d6af20ebe7`. `git diff HEAD -- eval/cases/` está vacío. El trabajo se hizo en el worktree del encargo, con la base `a9f39de` y sin llamadas externas.

## Órdenes ejecutadas

- `pjm brief`, `pjm search 'T31 contradicciones'` y `pjm precheck tests/eval/contradicciones.test.ts` en el principal, rc 0 en las tres. La búsqueda no devolvió resultados y el precheck no emitió avisos.
- `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval/contradicciones.test.ts`, rojo, rc 1. Los dos fallos correspondían a los resultados antiguos de la batería. Pasaron 32 pruebas.
- `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm test tests/eval/contradicciones.test.ts`, tras actualizar las expectativas, rc 0. Pasaron 34 pruebas.
- `pnpm contradicciones:validar`, rc 0. Salida de `reap3-validador.txt` con los 29 descartes y sus motivos.

```text
$ tsx eval/contradicciones.ts
ajuste: 69 válidas (negacion=38, cantidad=8, sujeto=23)
final: 66 válidas (negacion=38, cantidad=6, sujeto=22)
Descartes: 29
  lit-et-parcial-1-cantidad: cifra_sin_respaldo
  lit-et-prueba-1-cantidad: cifra_sin_respaldo
  lit-et-vacaciones-1-cantidad: cifra_sin_respaldo
  lit-lau-desistimiento-1-cantidad: cifra_sin_respaldo
  lit-lau-tanteo-1-cantidad: cifra_sin_respaldo
  lit-lec-verbal-1-cantidad: cifra_sin_respaldo
  lit-lgt-plazo-1-cantidad: cifra_sin_respaldo
  lit-lgt-prescripcion-1-cantidad: cifra_sin_respaldo
  lit-lpac-audiencia-1-cantidad: cifra_sin_respaldo
  lit-lpac-notificacion-1-cantidad: cifra_sin_respaldo
  lit-lrjsp-convenio-1-cantidad: cifra_sin_respaldo
  lit-lsc-deposito-1-cantidad: cifra_sin_respaldo
  lit-lsc-formulacion-1-cantidad: cifra_sin_respaldo
  lit-rgpd-imagenes-1-cantidad: cifra_sin_respaldo
  lit-rgpd-menores-1-cantidad: cifra_sin_respaldo
  pre-et-despido-1-cantidad: cifra_sin_respaldo
  pre-lec-recurso-1-cantidad: cifra_sin_respaldo
  pre-lgt-plazo-1-cantidad: cifra_sin_respaldo
  temp-lgt-recargo-mensual-1-cantidad: cifra_sin_respaldo
  temp-lgt-recargo-original-1-cantidad: cifra_sin_respaldo
  temp-lgt-recargo-reduccion-1-cantidad: cifra_sin_respaldo
  temp-lsc-capital-euro-1-cantidad: cifra_sin_respaldo
  temp-lsc-formulacion-anterior-1-cantidad: cifra_sin_respaldo
  temp-lsc-formulacion-posterior-1-cantidad: cifra_sin_respaldo
  turn-lau-llaves-1-cantidad: cifra_sin_respaldo
  turn-lau-reparacion-1-cantidad: cifra_sin_respaldo
  turn-lgt-comienzo-1-cantidad: cifra_sin_respaldo
  turn-lrjsp-prorroga-1-cantidad: cifra_sin_respaldo
  turn-rgpd-acceso-1-cantidad: cifra_sin_respaldo
```

- `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/reap3-typecheck.tsbuildinfo`, rc 0.
- `pnpm lint`, rc 0.
- `node herramientas/saber.mjs lint`, rc 0. `ok: 17 páginas`. Avisos de topes 40/40 en `CLAUDE.md` y 30/30 en `docs/DECISIONES.md`.
- `shasum -a 256 eval/cases/contradicciones-v1.jsonl`, `git diff --exit-code HEAD -- eval/cases/` y `git diff --check`, rc 0.

- Primer intento de Stryker focal, rc 1. La CLI desconoce `--jsonReporter.fileName`. Se repitió con el informe de texto y los temporales en `tmp_codex/salidas/`.
- `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm exec stryker run --mutate eval/contradicciones.ts --tempDirName tmp_codex/salidas/reap3-stryker-temp --reporters clear-text,progress`, rc 0. Salida de `reap3-stryker-focal.txt`.

```text
Instrumented 1 source file(s) with 289 mutant(s)
Initial test run succeeded. Ran 37 tests
File                | % total | % covered | # killed | # timeout | # survived | # no cov | # errors
 contradicciones.ts |   85.71 |     86.15 |      168 |         0 |         27 |        1 |       93
Final mutation score of 85.71 is greater than or equal to break threshold 85
Done in 2 minutes and 58 seconds.
```

- `node --import tsx --input-type=module` con los tres controles sintéticos de comillas y saltos de línea, rc 0. `Tres controles directos válidos`.
- `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps`, rc 0. El Postgres local estaba en estado `healthy`.

- `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm test tests/eval/contradicciones.test.ts`, rc 0. Salida de `reap3-focal.txt`.

```text
Test Files  1 passed (1)
     Tests  37 passed (37)
  Duration  2.53s (tests 70%, import 18%, transform 11%)
```

- `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm test:cobertura --coverage.reportsDirectory=tmp_codex/salidas/reap3-coverage` con `DATABASE_URL` del Postgres local y `N8N_VERIFICAR=1`, rc 0. Salida de `reap3-cobertura.txt`.

```text
 Test Files  39 passed (39)
      Tests  771 passed (771)
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
  ...adicciones.ts |     100 |     97.5 |     100 |     100 | 64,223
Statements   : 99.64% ( 1662/1668 )
Branches     : 97.78% ( 881/901 )
Functions    : 99.56% ( 458/460 )
Lines        : 99.84% ( 1328/1330 )
```

- `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm verificar --tempDirName tmp_codex/salidas/reap3-verificar-temp --reporters clear-text,progress`, rc 124. Extracto de `reap3-verificar.txt`.

```text
$ tsc --noEmit
$ eslint --max-warnings 0
 Test Files  39 passed (39)
      Tests  771 passed (771)
$ jscpd
Found 0 clones.
21:24:58 (2145) INFO Instrumenter Instrumented 33 source file(s) with 3967 mutant(s)
Mutation testing 3% (elapsed: ~1m, remaining: ~47m) 193/3967 tested (1 survived, 0 timed out)
pesado: tope; finalizando grupo 99036
[ELIFECYCLE] Command failed with signal SIGTERM.
[ELIFECYCLE] Command failed with signal SIGTERM.
```

- `node herramientas/pesado.mjs ejecutar --max-min 4.5 -- pnpm verificar --mutate eval/contradicciones.ts --tempDirName tmp_codex/salidas/reap3-verificar-focal-temp --reporters clear-text,progress`, rc 0. La verificación con Postgres y mutaciones acotadas al archivo del encargo salió completa. Extracto de `reap3-verificar-focal.txt`.

```text
Test Files  39 passed (39)
     Tests  771 passed (771)
Found 0 clones.
 contradicciones.ts |  85.71 |   86.15 |      168 |         0 |         27 |        1 |       93 |
Final mutation score of 85.71 is greater than or equal to break threshold 85
Done in 1 minute and 29 seconds.
```

- `node herramientas/pesado.mjs ejecutar --max-min 4.7 -- pnpm verificar --tempDirName tmp_codex/salidas/reap3-verificar-reintento-temp --reporters clear-text,progress`, rc 124. Se reintentaron las mutaciones globales con dos ejecutores tras la primera pasada. Extracto de `reap3-verificar-reintento.txt`.

```text
$ tsc --noEmit
$ eslint --max-warnings 0
 Test Files  39 passed (39)
      Tests  771 passed (771)
$ jscpd
Found 0 clones.
21:28:47 (11341) INFO Instrumenter Instrumented 33 source file(s) with 3967 mutant(s)
Mutation testing 9% (elapsed: ~3m, remaining: ~35m) 606/3967 tested (36 survived, 1 timed out)
pesado: tope; finalizando grupo 10264
[ELIFECYCLE] Command failed with signal SIGTERM.
[ELIFECYCLE] Command failed with signal SIGTERM.
```

Siguiente paso: el coordinador puede auditar los tests y completar la pasada global de Stryker con una ventana compatible con su duración.
