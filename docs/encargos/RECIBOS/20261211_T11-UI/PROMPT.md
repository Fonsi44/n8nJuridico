# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# T11-UI · Interfaz de chat con progreso, fuentes y abstención

Complejidad: media (componentes React con contratos fijos; el cuidado está en mostrar las fuentes y los avisos con exactitud)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, frontend-design:frontend-design
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 11 (textos fijos y tests). Spec §8 (boceto) y §5.2 (avisos).

## Antecedentes

- **En paralelo con T07, T08, T10 y T12.** Construye contra el contrato ya integrado `src/pipeline/contrato.ts`
  (`ProgressEvent` y `FinalAnswer`) y contra el contrato SSE de la Tarea 10:
  - `POST /api/chat` con `{ conversationId?, question }`;
  - eventos `progress` (`ProgressEvent`), `final` (`FinalAnswer & { conversationId }`) y `error` (`{ message }`).
  No toques `app/api/`: es de T10.
- Next 16 (App Router), React 19.3. Ya instalados como devDependencies: `@testing-library/react`,
  `@testing-library/dom` y `jsdom`. En cada test de interfaz, pon arriba `// @vitest-environment jsdom`; no cambies
  `vitest.config.ts`. Los componentes con estado llevan `'use client'`.
- Accesibilidad básica:
  - controles con etiqueta;
  - el progreso en una región `aria-live="polite"`;
  - enlaces con texto que se entienda.
- Sin librerías de UI nuevas: CSS sencillo en `app/globals.css` (o CSS Modules). El aspecto es sobrio, de herramienta
  profesional; usa la skill `frontend-design`.

## Lo que hay que hacer

1. Los archivos de la Tarea 11, con estas piezas:
   - `app/layout.tsx` (con `lang="es"`), `app/page.tsx`, `app/globals.css`;
   - `app/components/Chat.tsx`, `Answer.tsx`, `Sources.tsx`, `Abstention.tsx` y `Progress.tsx`;
   - `app/lib/sse-client.ts`.
2. `sse-client.ts`: `parseSse(chunk acumulado)`, **pura**, que separa los eventos `event:`/`data:` aunque lleguen
   partidos entre trozos, y `streamChat(body, onEvent, fetchImpl = fetch)`, que lee `response.body` con un `TextDecoder`.
3. `Answer`:
   - cada `[En]` pasa a un enlace `[n]` hacia `#fuente-n`;
   - el resto del texto se muestra como texto, **sin `dangerouslySetInnerHTML`**;
   - una línea por afirmación;
   - un `[E9]` sin evidencia se muestra tal cual, sin enlace.
4. `Sources`: por cada evidencia, en `id="fuente-n"`:
   - el título de la norma y el bloque;
   - «versión vigente a dd/mm/aaaa» (de `refDate`);
   - un enlace al BOE (`norma.url`, que se abre en una pestaña nueva con `rel="noopener noreferrer"`);
   - un `<details>` con el texto literal de la versión.
5. `Abstention`: el mensaje, «Se buscó:» con `tried` y «Normas candidatas:» con enlaces.
6. Avisos (`notices`): **siempre** al pie de la respuesta y de la abstención.
7. `Progress`: los textos fijos del plan.
8. `Chat`:
   - mientras espera, el botón queda deshabilitado y se ve el progreso;
   - guarda el `conversationId` del evento `final` para las preguntas siguientes;
   - un evento `error`, o un fallo de red, muestra «No he podido responder ahora. Inténtalo de nuevo.» sin detalles
     técnicos.
9. Cabecera `// NUEVO-PORQUE: ...` en cada archivo. Complejidad ≤ 10.

## Archivos que puedes tocar

`app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `app/components/*`, `app/lib/sse-client.ts`, `tests/ui/*`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`. Todo lo demás es solo lectura.

## Tests

En `tests/ui/`, primero en rojo:
- Los 3 del Step 1 del plan.
- `parseSse` con un evento partido en dos trozos y con dos eventos en un trozo.
- Un `[E9]` sin evidencia queda sin enlace. Un texto con `<script>` se muestra escapado.
- `Sources`: la fecha en dd/mm/aaaa, el enlace con `rel` y el texto literal dentro de `<details>`.
- Los avisos se ven en la respuesta y en la abstención.
- `Chat` con un `fetch` falso que emite progress, progress y final: el botón se deshabilita y se rehabilita, se ve el
  progreso y luego la respuesta, y se reenvía el `conversationId`.
- `Chat` con `error` → el mensaje genérico.

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/ui` (primero en rojo)
- `pnpm verificar` (por la cola; incluye Stryker, que muta solo `src/`)
- `pnpm build` (Next 16 compila la app, con `app/api/chat/route.ts` todavía ausente)

## Aceptación

- Las órdenes salen a 0 y RESULTADO.md, con «## Skills usadas», resume su salida.
- Solo cambian los archivos permitidos.
- Sin `any`, `as unknown as`, `@ts-ignore`, `eslint-disable` ni `dangerouslySetInnerHTML`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
