# H03-JSX

## Skills usadas

- superpowers:using-superpowers, selección de las skills del encargo.
- superpowers:brainstorming y superpowers:writing-plans, revisión del alcance y de la secuencia ya definida por el coordinador. El encargo fijaba el diseño del refactor y los archivos permitidos.
- superpowers:test-driven-development, línea base de la suite y control de aceptación en rojo por la presencia de `createElement`. Las aserciones de comportamiento se conservaron.
- superpowers:verification-before-completion, ejecución de las comprobaciones y comparación de los nombres que emitió Vitest.
- cierre-de-sesion, lint documental y recibo para el coordinador.

## Bloqueado

`pnpm verificar` terminó con código 1 antes de ejecutar sus verificaciones. La cola común recibió `EPERM` al abrir un archivo temporal en `/Users/fonsi/.cache/n8njuridico/pesado/`, fuera del perímetro de escritura de esta sesión. El intento se hizo en el worktree, con el directorio de cola predeterminado. Evidencia en `tmp_codex/salidas/verificar.txt`.

## Cambiado

- `app/components/Abstention.tsx` — JSX para el mensaje, las búsquedas y las normas candidatas.
- `app/components/Answer.tsx` — JSX para párrafos, citas, fuentes y avisos.
- `app/components/Chat.tsx` — JSX para conversaciones, turnos y formulario.
- `app/components/Notices.tsx` — JSX para el pie de avisos.
- `app/components/Progress.tsx` — JSX para la región de progreso.
- `app/components/Sources.tsx` — JSX para la lista de fuentes y el literal desplegable.
- `tests/ui/answer.test.ts` → `tests/ui/answer.test.tsx` — renderizado con JSX, mismas aserciones.
- `tests/ui/chat.test.ts` → `tests/ui/chat.test.tsx` — renderizado con JSX, mismas aserciones.
- `tmp_codex/RESULTADO.md` — recibo de la entrega.
- `tmp_codex/salidas/*` — salidas y listas de nombres para reproducir la comparación.

## Encontrado

Vitest informó 3 archivos y 12 pruebas aprobadas antes y después. La comparación ordenada confirmó los mismos 12 nombres. El test de SSE conserva la extensión `.ts` porque solo prueba el cliente de eventos. Los textos dinámicos siguen renderizándose como hijos de React, con el escape habitual. Git mostró exclusivamente los cambios de código y pruebas autorizados. Next generó su salida habitual ignorada en `.next/`.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief` desde el repo principal | 0 | Memoria consultada en modo lectura. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación completada con el lockfile existente. |
| `pnpm test tests/ui --reporter=verbose` antes | 0 | 3 archivos y 12 pruebas aprobadas. |
| `rg -n createElement app tests/ui` antes | 0 | Encontró coincidencias. Fallaba el criterio de ausencia previsto para el refactor. |
| `pnpm test tests/ui --reporter=verbose` después | 0 | 3 archivos y 12 pruebas aprobadas. |
| `pnpm test tests/ui` después | 0 | 3 archivos y 12 pruebas aprobadas. |
| `diff -u tmp_codex/salidas/nombres-{antes,despues}.txt` | 0 | Los 12 nombres coinciden. |
| `pnpm build` | 0 | Compilación, TypeScript y generación de páginas completados. |
| `env -u N8N_PESADO_DIR pnpm verificar` | 1 | La cola común rechazó la escritura con `EPERM`. |
| `rg -n createElement app tests/ui` después | 1 | Sin coincidencias, resultado exigido. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas. Aviso de 26/30 filas en `docs/DECISIONES.md`. |
| `git diff --check` | 0 | Sin errores de espacios. |
| `git status --short` | 0 | Seis componentes modificados y dos tests renombrados en el árbol de trabajo. |

Siguiente paso: ejecutar `pnpm verificar` en este worktree desde una sesión con permiso de escritura en la cola común antes de integrar.
