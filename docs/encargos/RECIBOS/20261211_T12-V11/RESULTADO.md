# T12-V11 · Evaluación a la fecha de cada caso

## Skills usadas

- `superpowers:using-superpowers`, `superpowers:brainstorming` y `superpowers:writing-plans` para revisar el alcance y ordenar las tandas de pruebas, código, sellado y comprobación con el diseño ya fijado en el encargo.
- `superpowers:systematic-debugging` para localizar el reloj fijo y el requisito de aprobar el oro que se aplicaba a los canarios, reproducir los fallos y diagnosticar el bloqueo de la cola.
- `superpowers:test-driven-development` para comprobar los rojos de fecha, batería y prevalidación del canario antes de corregirlos.
- `superpowers:verification-before-completion` para repetir las pruebas, cotejar los bytes y los sellos, y comprobar el alcance del diff.
- `cierre-de-sesion` para ejecutar el lint documental y entregar el recibo de Codex.

## Bloqueado

`pnpm verificar` en la cola común devuelve 1. El supervisor recibe `EPERM` al crear el ticket temporal en `/Users/fonsi/.cache/n8njuridico/pesado/`, que queda fuera de las rutas de escritura de esta sesión. El fallo ocurre antes de que arranque la cadena de verificación. Cobertura, duplicados y mutaciones quedan pendientes de la verificación en la cola común. Los reintentos reprodujeron el mismo bloqueo.

## Cambiado

- `eval/run.ts` crea el pipeline con la fecha de cada caso, selecciona el sello por versión de archivo y detiene la evaluación v1.1 si falla un control de canario.
- `eval/cli.ts` carga la v1.1 e inyecta `today: () => hoy` para cada caso.
- `eval/cases/v1.1.jsonl` reproduce los 100 ordinarios línea por línea y reemplaza los cinco canarios.
- `eval/PRERREGISTRO.md` incorpora la sección v1.1 con fecha, motivo D30 y sello, y rotula el sello histórico v1.0.
- `tests/eval/bateria.test.ts` valida ambas baterías, compara las líneas ordinarias y comprueba la imposibilidad de los cinco canarios con oro y abstención.
- `tests/eval/run.test.ts` prueba el `today` recibido por dos llamadas al pipeline real con modelo local simulado, la admisión de los 105 casos sellados y la interrupción si un control de canario aprueba.
- `tmp_codex/RESULTADO.md` reúne las comprobaciones y el bloqueo.
- `tmp_codex/salidas/` conserva los registros locales de las órdenes.

## Encontrado

- **SHA-256 v1.1:** `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`. Sellada el 2026-12-11 conforme a D30. El SHA-256 de la v1.0 sigue siendo `1fb5eec2ff9ee4f5149c6779020fbd3afb660f08fc3865f2d85df64cbd6858d8`.
- El ejecutor antiguo exigía que el oro aprobara incluso en los canarios. En la v1.1 se comprueba que el oro, la corrupta y una abstención sean rechazados por el juez. Si el precontrol de un canario falla, abortar evita emitir un informe favorable con ese canario fuera de la evaluación.
- Elegí la fecha sintética `9999-12-31` en la única cita esperada de cada canario. El texto y el artículo de esa cita son reales. Si se omite la cita exigida, el eje de citas queda a cero. Si se cita la redacción vigente, el eje de versión queda a cero. Si se cita una redacción posterior al día del caso, el juez marca `vigencia_falsa`. La abstención puntúa cero en su eje porque se espera una respuesta. El test también comprueba que, al usar como expectativa la fecha vigente, el oro aprueba y la corrupta falla. La pregunta que recibe el pipeline carece de la fecha sintética.

| Canario | Disposición que pregunta | Por qué la cita exigida es imposible |
| --- | --- | --- |
| `can-lau-fianza-version-futura` | Art. 36 LAU, fianza en metálico de vivienda y otros usos | La fecha exigida es posterior al 2024-06-03. |
| `can-et-vacaciones-version-futura` | Art. 38 ET, mínimo de vacaciones anuales | La fecha exigida es posterior al 2026-12-11. |
| `can-lgt-prescripcion-version-futura` | Art. 66 LGT, plazo de prescripción | La fecha exigida es posterior al 2026-12-11. |
| `can-lopdgdd-confidencialidad-version-futura` | Art. 5 LOPDGDD, deber de confidencialidad tras finalizar la relación | La fecha exigida es posterior al 2026-12-11. |
| `can-lsc-capital-sa-version-futura` | Art. 4 LSC, capital mínimo de la sociedad anónima | La fecha exigida es posterior al 2026-12-11. |

La evaluación real con Anthropic queda a cargo del coordinador. Las pruebas usaron fixtures y respuestas locales. La comprobación de alcance confirmó que `src/` y `eval/cases/v1.0.jsonl` están intactos.

## Órdenes ejecutadas

Las ejecuciones de instalación y verificación usaron `TMPDIR="$PWD/tmp_codex"` y un límite inferior a cinco minutos. Salidas en `tmp_codex/salidas/`.

| Orden | Código | Salida resumida |
| --- | --- | --- |
| `cat AGENTS.md docs/README.md`, lectura de la evidencia v1.0 y `rg -n 'D30' docs/DECISIONES.md` | 0 | Antecedentes y reglas del encargo. |
| `pjm brief` y `pjm search 'D30 fecha referencia batería evaluación canarios'` desde el repo principal | 0 ambas | El brief no presenta advertencias activas. La búsqueda no devuelve coincidencias. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1. |
| `pnpm test tests/eval` en rojo | 1 | La sonda de fecha recibió `[]` frente a `['2024-03-01', '2025-03-10']`. Cuatro pruebas de batería fallaron por falta del nuevo JSONL. |
| `pnpm test tests/eval -t 'detiene la evaluación'` en rojo | 1 | El ejecutor devolvía un informe cuando el precontrol de un canario aprobaba. |
| `pnpm test tests/eval` final | 0 | 7 archivos y 137 pruebas aprobados. |
| `node herramientas/pesado.mjs estado` | 0 | La cola común respondió a la consulta. |
| `pnpm verificar` por la cola común | 1 | `EPERM` al crear el ticket. Mismo resultado en los reintentos. |
| `pnpm lint` durante el ajuste de las pruebas | 1 | `complexity` en el test de batería. La última ejecución quedó a 0. |
| `pnpm lint` final | 0 | ESLint sin errores ni avisos. |
| `pnpm exec tsc --noEmit --incremental false` | 0 | TypeScript sin errores y sin generar `tsbuildinfo`. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas. Aviso de ocupación de `docs/DECISIONES.md`, 27 de 30 filas. |
| `shasum -a 256 eval/cases/v1.0.jsonl eval/cases/v1.1.jsonl` y cotejo de bytes y sellos con `python3` | 0 ambas | Ambos SHA coinciden con el prerregistro. 105 casos por versión y 100 líneas ordinarias idénticas. |
| `git diff --check`, `git diff --exit-code -- eval/cases/v1.0.jsonl src`, `git status --short --untracked-files=all` | 0 las tres | Diff limpio y cambios limitados a los archivos autorizados. |

Siguiente paso: ejecutar `pnpm verificar` desde este worktree con permiso de escritura en la cola común antes de lanzar la medición real.
