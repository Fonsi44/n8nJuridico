# T11-UI · Interfaz de chat

## Skills usadas

- `superpowers:using-superpowers` y `superpowers:brainstorming`. Apliqué el alcance y el diseño ya fijados por el coordinador en la Tarea 11 y la spec §8.
- `superpowers:test-driven-development`. Escribí las pruebas antes de crear los módulos y comprobé el rojo por imports inexistentes y el verde de interfaz.
- `frontend-design:frontend-design`. Usé el boceto de dos columnas con una lista de conversaciones, fondo gris azulado, foco visible y una columna en pantalla estrecha. Reservé la jerarquía tipográfica y el color para la consulta, las fuentes y sus estados.
- `modern-web-guidance`. Consulté la guía de accesibilidad y comprobé la etiqueta del campo, la región de progreso, el aviso de error y el control nativo `<details>`.
- `superpowers:systematic-debugging`. Usé el diagnóstico de Vitest/Vite para localizar el efecto de `jsx: preserve` y el de TypeScript para corregir el acceso indexado al aviso en las pruebas.
- `superpowers:requesting-code-review`. Pedí revisión independiente de solo lectura al terminar la implementación.
- `superpowers:verification-before-completion` y `cierre-de-sesion`. Comprobé los resultados de las órdenes, el alcance de archivos y el cierre en este recibo.

## Bloqueado

- La prueba manual de la Tarea 11 con una respuesta jurídica real queda pendiente de T10. `app/api/chat/route.ts` aún no está en este worktree. El encargo también excluye llamadas de pago y la ruta de captura del plan. El flujo SSE se probó con `fetch` falso.

## Cambiado

- `app/layout.tsx` — fija `lang="es"`, metadatos y estilos globales.
- `app/page.tsx` — sirve el chat en `/`.
- `app/globals.css` — maquetación adaptable, foco, fuentes y formulario.
- `app/components/Chat.tsx` — formulario, lista de conversaciones de la sesión, turnos, progreso y gestión de errores.
- `app/components/Answer.tsx` — afirmaciones por línea, citas que abren su literal y avisos.
- `app/components/Sources.tsx` — título, bloque, fecha de referencia, enlace al BOE y literal en `<details>`.
- `app/components/Abstention.tsx` — mensaje, búsquedas, candidatas y avisos.
- `app/components/Notices.tsx` — render común de avisos al pie.
- `app/components/Progress.tsx` — región viva con los cinco textos del plan y la llegada del resultado.
- `app/lib/sse-client.ts` — parser puro con resto incremental y cliente HTTP con `TextDecoder`.
- `tests/ui/answer.test.ts` — pruebas de citas, fuentes, abstención, avisos y progreso.
- `tests/ui/chat.test.ts` — flujo de varios turnos, dos fases de progreso y errores SSE y de red con `fetch` falso.
- `tests/ui/sse-client.test.ts` — tramas partidas y agrupadas.
- `tests/ui/fixtures.ts` — evidencia y respuesta sintéticas compartidas.
- `tmp_codex/RESULTADO.md` — recibo de la entrega.
- `tmp_codex/salidas/` — registros y temporales de comprobación.

## Encontrado

- Vitest solo descubre `tests/**/*.test.ts`. Los componentes que importa utilizan `createElement` porque Vite conserva el JSX con el `tsconfig.json` actual. El resto de la página usa JSX con Next.
- Next 16 ajusta automáticamente `tsconfig.json` y escribe `next-env.d.ts` al compilar. Ejecuté `pnpm build` sobre una copia de los archivos del worktree bajo `tmp_codex/salidas/build-work/` para confinar esa generación.
- La lista de conversaciones vive en memoria durante la sesión de la página. El evento final aporta el `conversationId` que reutiliza el turno siguiente. El contrato de este encargo añade ese campo a `FinalAnswer` en la capa SSE, aunque el resumen de T10 en el plan solo enumera `FinalAnswer`. Los turnos anteriores tienen un prefijo de ancla propio para evitar IDs duplicados cuando citan la misma referencia.
- La revisión independiente detectó que el enlace de cita requería otro clic para ver el literal y que el lector de pantalla carecía de un anuncio de llegada. Añadí pruebas de regresión y corregí ambos puntos.
- No hubo coincidencias en `pjm search 'T11-UI interfaz SSE'`.

## Órdenes ejecutadas

- `git status --short`, `git rev-parse --short HEAD`, lecturas del plan, spec, reglas y contrato — 0 en las comprobaciones aplicables. Base `81c7530`.
- `pjm brief` y `pjm search 'T11-UI interfaz SSE'` desde el repo principal — 0.
- `pnpm dlx modern-web-guidance@latest search 'announce progress updates' --skill-version 2026_11_26-0b45137d` — 1 por permisos de la caché global de dlx.
- `npx -y modern-web-guidance@latest search 'announce progress updates' --skill-version 2026_11_26-0b45137d` y `npx -y modern-web-guidance@latest retrieve accessibility` con caché local — 0.
- `pnpm install --frozen-lockfile --store-dir .pnpm-store` — 0. Instalación con pnpm 12.8.1 en 28,9 s. Log `salidas/install.txt`.
- `pnpm test tests/ui` antes de implementar — 1. Tres suites fallaron por imports de módulos aún inexistentes. Log `salidas/rojo.txt`.
- Primer `pnpm test tests/ui` tras implementar — 1. Las dos pruebas SSE pasaron y dos suites fallaron al importar JSX sin transformar. Log `salidas/verde.txt`.
- Primer `pnpm verificar` — 2. TypeScript detectó que el acceso `notices[0]` podía ser `undefined` en dos aserciones. Log `salidas/verificar.txt`.
- `pnpm test tests/ui` tras corregirlo — 0. 3 suites y 11 pruebas aprobadas. Log `salidas/verde-2.txt`.
- `pnpm build` en la copia aislada — 0. Compilación, TypeScript y prerender de `/` y `/_not-found` correctos. Log `salidas/build-final.txt`.
- `rg -o` sobre el HTML prerenderizado — 0. Verificados `lang="es"`, h1, etiqueta de consulta y región `aria-live="polite"`.
- `node herramientas/saber.mjs lint` — 0. 11 páginas y aviso de tamaño de `DECISIONES.md` (26/30). Log `salidas/saber.txt`.
- `pnpm verificar` sobre la primera versión verde — 0. 206 pruebas aprobadas, una omitida, 0 clones y 93,17 % en Stryker. Log `salidas/verificar-final.txt`.
- `pnpm test tests/ui` tras añadir las regresiones de revisión — 1. Dos fallos esperados por literal cerrado y ausencia de anuncio final. Log `salidas/rojo-revision.txt`.
- `pnpm test tests/ui` tras aplicar ambas correcciones — 0. 3 suites y 12 pruebas aprobadas. Log `salidas/verde-final.txt`.
- `pnpm build` en la copia aislada con la versión revisada — 0. Compilación, TypeScript y prerender de `/` y `/_not-found` correctos. Log `salidas/build-revision.txt`.
- `pnpm verificar` final con el turno heredado de la cola pesada — 0. Typecheck y ESLint correctos. 207 pruebas aprobadas y una omitida. Cobertura de `src/`: 100 % de líneas, funciones y sentencias, y 98,85 % de ramas. 0 clones. Stryker: 93,17 % con mínimo de 85 %. Log `salidas/verificar-revision.txt`.
- `git diff --check`, `git diff --cached --exit-code` y comprobación de rutas, cabeceras, patrones prohibidos y HTML final — 0. 14 archivos de código y pruebas, todos en el alcance. Índice vacío.
- `mv coverage tmp_codex/salidas/verificar-cobertura` — 0. Informe generado por la verificación guardado en el área temporal.

Siguiente paso: auditar e integrar T11 y comprobar el flujo con el endpoint real al incorporar T10.
