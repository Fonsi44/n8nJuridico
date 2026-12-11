# T35-GANCHOS-A01 · Reapertura del contador D32

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills aplicables.
- `superpowers:systematic-debugging` para seguir la clave desde el parser de Bash hasta el registro de fallos y reproducir el umbral con las tres órdenes del coordinador.
- `superpowers:test-driven-development` para comprobar los 13 fallos esperados antes de cambiar la clave y ejecutar luego la suite completa.
- `superpowers:verification-before-completion` para cotejar recuentos, códigos de salida y alcance del diff.
- `cierre-de-sesion` para ejecutar el lint del conocimiento y cerrar con este recibo.

## Bloqueado

- La suite amplia con `GIT_DIR=/nonexistent` devuelve 1. Cuatro pruebas de `herramientas/lib/frontera.test.mjs` heredan ese valor al ejecutar `git init` para sus repositorios de prueba y reciben `/nonexistent: Operation not permitted`. Los 90 tests de los cuatro módulos del encargo pasan con el mismo valor.
- `pnpm verificar` agotó el límite de 280 segundos. Pasaron typecheck, lint, los 659 tests de producto con cobertura y el detector de duplicados. Stryker llegó a 732 de 3489 mutantes, por lo que queda pendiente el resultado de mutaciones.

## Cambiado

- `herramientas/lib/normas.mjs:118` normaliza redirecciones y opciones de la orden principal y registra la clave legible con los argumentos posicionales.
- `herramientas/lib/normas.test.mjs:5` añade un caso por forma de la orden y comprueba filtros, opciones y argumentos.
- `herramientas/lib/advisor.test.mjs:363` comprueba que las tres formas de `git push` activan el bloqueo en el tercer fallo.
- `tmp_codex/RESULTADO.md` recoge el resultado de la reapertura.
- `tmp_codex/salidas/reapertura-*` guarda la evidencia de comandos y las salidas resumidas aquí. La copia de verificación preexistente bajo `tmp_codex/salidas/verificar-arbol` recoge los tres archivos de esta reapertura.

## Encontrado

El analizador anterior incluía los destinos de las redirecciones y las opciones en el hash. Los tres fallos llegaban al gancho con claves distintas. Ahora la clave de las tres órdenes de la sonda es `git push`. El analizador trata `-n` seguido de un número y `--max-count` como opciones con valor separado. Para opciones de aridad desconocida conserva la palabra siguiente, porque puede ser un argumento posicional. Respeta `--` y conserva la excepción existente de `grep` final con código 1. La clave cita argumentos con espacios u operadores y aplica el detector de secretos que ya tenía el módulo.

Cotejé en solo lectura el resultado real de la transcripción. En la línea 317 el registro `assistant` contiene un bloque `advisor_tool_result` vinculado por `tool_use_id` al uso del advisor, con `content.type = advisor_redacted_result`.

| Punto | Test | Implementación |
|---|---|---|
| 1. D32, solo respuesta correcta | `advisor.test.mjs:65` y `advisor.test.mjs:70` | `advisor.mjs:11` |
| 2. D33, el plan se audita | `auditoria.test.mjs:12` | `auditoria.mjs:18` |
| 3. D33, recibo con commits explícitos | `auditoria.test.mjs:56` | `auditoria.mjs:84` |
| 4. D33, encargo terminado pendiente de revisión | `ganchos.test.mjs:120` | `ganchos.mjs:70` |
| 5. P3, argumentos posicionales distintos | `advisor.test.mjs:374` y `normas.test.mjs:5` | `normas.mjs:124` |
| Reapertura, redirecciones, filtros y opciones | `normas.test.mjs:5` y `advisor.test.mjs:363` | `normas.mjs:139` |

Los cambios de la primera entrega ya estaban preparados en el índice al comenzar. Esta reapertura dejó tres archivos de código y pruebas modificados en el árbol de trabajo. El índice se conservó como estaba.

## Órdenes ejecutadas

| Orden | Código y resultado |
|---|---|
| `pjm brief`, `pjm search 'D32 clave contador fallos'`, `pjm precheck herramientas/lib/normas.mjs` desde el repo principal | 0, 0 y 0. [Brief](salidas/reapertura-pjm-brief.txt) · [Búsqueda](salidas/reapertura-pjm-search.txt) · [Precheck](salidas/reapertura-pjm-precheck.txt) |
| `node --test herramientas/lib/normas.test.mjs herramientas/lib/advisor.test.mjs` antes del cambio | 1. 60 pasan y 13 fallan por la clave anterior y la falta de bloqueo al tercer fallo. [Rojo](salidas/reapertura-rojo.txt) |
| `node --test herramientas/lib/*.test.mjs` | 0. 167 pasan, 0 fallan. [Suite](salidas/reapertura-area.txt) |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 1. 163 pasan, 4 fallan en los fixtures de frontera. [Suite](salidas/reapertura-area-sin-git.txt) |
| `GIT_DIR=/nonexistent node --test herramientas/lib/{advisor,auditoria,ganchos,normas}.test.mjs` | 0. 90 pasan, 0 fallan. [Suite focal](salidas/reapertura-focal-sin-git.txt) |
| `pnpm typecheck --tsBuildInfoFile "$PWD/tmp_codex/salidas/reapertura-typecheck.tsbuildinfo"` | 0. `tsc --noEmit`, sin diagnósticos. [Typecheck](salidas/reapertura-typecheck.txt) |
| `pnpm lint` | 0. `eslint --max-warnings 0`, sin diagnósticos. [Lint](salidas/reapertura-lint.txt) |
| `node herramientas/saber.mjs lint` | 0. 15 páginas correctas. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30). [Lint del conocimiento](salidas/reapertura-saber-lint.txt) |
| `timeout -k 5 280 pnpm verificar` desde la copia de trabajo en `tmp_codex/salidas/verificar-arbol`, con pnpm offline y la cola en `tmp_codex/salidas/reapertura-cola` | 124. 37 archivos y 659 tests de producto pasan, cobertura de sentencias del 99,66 %, 0 clones. El último progreso de Stryker fue de 732/3489 mutantes. [Verificación](salidas/reapertura-verificar.txt) |
| `git diff --check` y `git diff --cached --check` | 0 y 0. |

Salida resumida de `node --test herramientas/lib/*.test.mjs`:

```text
✔ tres variantes de git push suman el mismo fallo para D32 (372.123875ms)
✔ tres fallos del mismo script con argumentos distintos no bloquean (488.965334ms)
✔ D32: clave legible de cd /x && git push > /tmp/a.txt 2>&1 (3.370708ms)
✔ D32: clave legible de cd /x && git push 2>&1 | tail -3 (0.187917ms)
✔ D32: clave legible de git push -q (0.079625ms)
✔ D32: clave legible de git push --quiet (0.081292ms)
✔ D32: clave legible de git log -n 5 (0.088917ms)
✔ D32: clave legible de git log --max-count=5 (0.063625ms)
✔ D32: clave legible de git log --max-count 5 (0.057209ms)
✔ D32: clave legible de node uno.mjs < 'entrada con espacios' a (0.2105ms)
✔ D32: clave legible de node uno.mjs b (0.1625ms)
✔ D32: clave legible de node uno.mjs a>/tmp/salida (0.132958ms)
✔ D32: clave legible de node uno.mjs 'a>b' (0.089ms)
✔ D32: clave legible de node uno.mjs -- -a (0.06375ms)
✔ D32: clave legible de git push | head (0.058042ms)
✔ D32: clave legible de git push | grep x (0.062583ms)
✔ D32: clave legible de git push | sed -n 1p (0.262791ms)
✔ D32: clave legible de git push | cut -c1 (0.072166ms)
ℹ tests 167
ℹ suites 0
ℹ pass 167
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 18922.469625
```

Siguiente paso: auditar el diff de la reapertura y repetir `pnpm verificar` con margen de ejecución suficiente.
