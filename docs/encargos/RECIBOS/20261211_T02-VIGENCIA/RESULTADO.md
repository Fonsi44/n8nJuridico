# T02-VIGENCIA

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables y respetar las reglas del encargo.
- `superpowers:using-git-worktrees` para confirmar que `codex/vigencia` ya estaba aislada en el worktree asignado.
- `superpowers:test-driven-development` para escribir los 14 casos y comprobar el fallo de importación antes de crear el módulo.
- `superpowers:verification-before-completion` para comprobar el verde focal, la suite completa y el alcance de los cambios.
- `cierre-de-sesion` para ejecutar el lint documental y dejar este recibo para coordinación. Vi en `.agents/skills` las tres skills del repo (`cierre-de-sesion`, `encargo-codex` e `integrar-encargo`).

## Bloqueado

Ningún bloqueo de implementación o verificación. `cd /Users/fonsi/Documents/n8nJuridico && pjm brief` funcionó desde este entorno (código 0).

## Cambiado

- `src/core/vigencia.ts` resuelve el estado de la norma y selecciona la versión en un recorrido sin mutar el bloque.
- `tests/core/vigencia.test.ts` cubre 14 casos con fechas validadas, incluidas las dos formas del marcador de LAU a38.
- `tmp_codex/RESULTADO.md` recoge la entrega y los resultados.
- `tmp_codex/salidas/` conserva las salidas de las consultas y comprobaciones.

## Encontrado

- Las fechas de las versiones son ejemplos. Los identificadores de las leyes, la fecha de derogación de la Ley 30/1992 y el marcador literal de LAU a38 proceden de la página local `boe-api.md`. El resto de los textos de prueba se construyó a mano.
- La regla temporal compara cada versión con `refDate`. El caso anterior a la primera vigencia y los casos con versiones posteriores a la referencia cubren el filtro temporal sin depender del reloj.
- Si dos versiones coinciden en ambas fechas, el recorrido conserva la primera encontrada. El contrato solo define desempate cuando las fechas de publicación difieren.
- ESLint emitió un aviso informativo de Next.js sobre la ausencia de `pages` o `src/pages`. El lint documental avisó de que `docs/DECISIONES.md` está en 24 de 30 filas. Ambas comprobaciones terminaron a 0.
- `pjm search vigencia` devolvió D20, que fija cero casos de vigencia falsa como criterio de la v1.

## Órdenes ejecutadas

| Orden | Código | Resultado |
| --- | --- | --- |
| `pwd`, `git status --short`, inventario con `rg --files` | 0 | Worktree asignado y estado inicial limpio. |
| `rg -n -i 'n8nJuridico\|T02-VIGENCIA' /Users/fonsi/.codex/memories/MEMORY.md \| head -15` | 0 (tubería) | Sin coincidencias. |
| Lectura con `head`, `cat`, `sed` y `rg` | 0 | Skills, AGENTS, mapa, plan, spec, BOE, tipos y configuración revisados. |
| `rg --files tests src/core docs/superpowers/specs` | 2 | `src/core` todavía no existía. |
| `mkdir -p tmp_codex/salidas` | 0 | Directorio para salidas locales. |
| `git rev-parse --git-dir --git-common-dir --show-superproject-working-tree`, `git branch --show-current` | 0 | Worktree vinculado, rama `codex/vigencia`. |
| `command -v pnpm`, `node -v` | 0 | pnpm localizado y Node v24.22.2. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm brief` | 0 | `salidas/pjm-brief.txt`. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search vigencia` | 0 | `salidas/pjm-search.txt`. |
| `rg -i 'vigencia' docs/` | 0 | `salidas/docs-vigencia.txt`. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación en 5,5 s con pnpm 12.8.1. |
| `mkdir -p tests/core` y escritura del test con `cat` | 0 | Solo el test, antes del módulo. |
| `pnpm test tests/core` (rojo) | 1 | Un archivo fallido durante la importación. Línea exacta debajo. |
| `mkdir -p src/core` y escritura del módulo con `cat` | 0 | Implementación posterior al rojo. |
| `pnpm test tests/core` (verde) | 0 | 1 archivo, 14 pruebas aprobadas. |
| `pnpm verificar` | 0 | TypeScript, ESLint y Vitest, 2 archivos y 20 pruebas aprobadas. |
| `node herramientas/saber.mjs lint` | 0 | 9 páginas válidas. |
| `git status --short --untracked-files=all`, `git diff --check`, `git diff --cached --check` | 0 | Solo figuran los dos archivos nuevos de código y pruebas, con el recibo y las salidas ignorados. |
| `rg` de construcciones prohibidas en los dos archivos nuevos | 1 | Sin coincidencias. |

```text
Error: Cannot find module '../../src/core/vigencia' imported from /Users/fonsi/Documents/n8nJuridico-wt-vigencia/tests/core/vigencia.test.ts
```

Siguiente paso: revisión e integración por coordinación.
