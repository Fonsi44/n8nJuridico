# G-PROXY-TRABAJADORB

## Skills usadas

- superpowers:test-driven-development para reproducir los dos fallos antes de cambiar la condición y repetir la prueba.
- superpowers:verification-before-completion para revisar el diff y las salidas de las comprobaciones.

## Bloqueado

Esta sesión impide aplicar un segundo perfil. La comprobación de aislamiento real fuera del sandbox corresponde al coordinador.

## Cambiado

- `tests/expediente/adaptadores/trabajador-aislado.test.ts` importa spawnSync, calcula sandboxAplicable una vez al cargar el módulo y condiciona las dos pruebas reales.
- `tmp_codex/RESULTADO.md` recoge la reproducción y las comprobaciones.

## Encontrado

Darwin por sí solo no garantiza que sandbox-exec pueda aplicar un perfil. El cortocircuito evita invocarlo en otros sistemas. En Darwin, si devuelve 0 se ejecutan ambas pruebas con todas sus aserciones originales. La tercera omisión en esta sesión es la prueba existente de rechazo fuera de Darwin. Sin cambios en src/.

## Órdenes ejecutadas

Desde el worktree con `export TMPDIR="$PWD/tmp_codex"` (0). Preparación con `mkdir -p tmp_codex/salidas` (0), `git status --short` (0), consulta local de reglas, documentación, skills, prueba y configuración con cat, head, tail, sed y grep (0). Búsqueda en el índice de memoria con rg sin coincidencias (tubería con head, 0). `uname -s` y `command -v pnpm` (0 ambos).

```text
$ /usr/bin/sandbox-exec -p '(version 1)(allow default)' /usr/bin/true; echo $?
sandbox-exec: sandbox_apply: Operation not permitted
71
```

sandbox-exec salió con 71 y echo con 0. Rojo previo (1, salidas/rojo.txt).

```text
$ GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/trabajador-aislado.test.ts
 FAIL  tests/expediente/adaptadores/trabajador-aislado.test.ts > Darwin real transforma bytes sin heredar la centinela
Error: Trabajador no disponible
 FAIL  tests/expediente/adaptadores/trabajador-aislado.test.ts > Darwin real permite el control y deniega con EPERM al aislado
Error: Trabajador no disponible
 Test Files  1 failed (1)
      Tests  2 failed | 33 passed | 1 skipped (36)
```

Edición puntual con `python3 -` (0). Verde (0, salidas/verde.txt).

```text
$ GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/trabajador-aislado.test.ts
 Test Files  1 passed (1)
      Tests  33 passed | 3 skipped (36)
```

Verificación general (0, salidas/verificar.txt).

```text
$ pnpm verificar --sin-mutantes
 Test Files  75 passed (75)
      Tests  1614 passed | 4 skipped (1618)
All files          |   99.69 |    98.37 |   99.65 |   99.96 |                   
Found 1 clones.
```

El control de duplicados informó de un clon dentro del umbral. Revisión con `git diff --check`, `git diff -U0` y `git status --short` (0 cada una). Extracción y escritura del recibo con grep, sed y cat (0).

Siguiente paso: el coordinador ejecuta la prueba fuera del sandbox y confirma que pasan los dos casos reales de Darwin antes de integrar.
