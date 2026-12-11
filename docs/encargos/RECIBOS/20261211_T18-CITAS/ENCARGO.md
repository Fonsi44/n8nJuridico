# T18-CITAS · Núcleo de citas: el auditor tan estricto como el juez

Complejidad: alta (cambia qué citas llegan al usuario y cómo las mide el juez)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Auditoría independiente T16: lee `docs/encargos/RECIBOS/20261211_T16-AUDITORIA/RESULTADO.md` entero; tus hallazgos se citan por su número. Todos se reprodujeron.
- Decisiones vigentes: `docs/DECISIONES.md` (D3, D20, D30, D31, D33). Spec: `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`.
- Hay otros encargos en paralelo sobre archivos disjuntos; no salgas de tu lista.

## Lo que hay que hacer

1. **P1-3 Comillas interiores**: una sola función de extracción de citas en `src/core/citas.ts` (nueva), usada por
   `src/core/audit.ts` **y** por `eval/judge.ts` (sustituye su extracción propia, `judge.ts:47-56`). Debe emparejar
   «…» respetando las comillas anidadas (“…”, "…", ‘…’ dentro de «…») y no partir la cita por una comilla interior. La
   cita completa se coteja entera con `verifyQuote`; una alteración dentro de las comillas interiores debe fallar.
2. **P1-4 Por marca**: el auditor deja de agrupar las fuentes de la línea. Cada marcador `[E#]` necesita su propia
   cita literal que esté en **su** evidencia; la vinculación cita↔marcador es la misma que usa el juez (fragmento
   que precede al marcador). Un marcador sin cita propia → `sin_cita`; una cita en otra evidencia → `cita_no_literal`.
   Si el juez y el auditor quedan con reglas distintas, sácalas a una función compartida en `src/core/citas.ts`.
3. **P2-2 Versión e identidad**: el auditor comprueba, como el juez, que la versión citada es la aplicable en la fecha
   (no solo `fechaVigencia`: también publicación e `idNorma` en el empate) y que `block.normaId` corresponde a la
   norma. Reutiliza `resolveVigencia`/`versionEnFecha` de `src/core/vigencia.ts`; no dupliques reglas.
4. El juez **solo** cambia en la extracción y en usar las funciones compartidas: nada de umbrales, ejes ni P0 (eso es
   el juez v2, otro encargo).

## Archivos que puedes tocar

`src/core/audit.ts`, `src/core/citas.ts` (nuevo), `src/core/quotes.ts`, `src/core/normalize.ts`, `eval/judge.ts` (solo extracción y uso de lo compartido), `tests/core/*`, `tests/eval/judge*.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: convierte la reproducción de cada hallazgo de T16 (scripts en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria/tmp_codex/`: `juez-repro.ts`,
  `pipeline-repro.ts`, `pipeline-repro-cache.ts`, `controles-*.ts|mjs`; léelos, no los copies tal cual) en un test
  de Vitest o `node --test` que falle por el motivo descrito. Después, el cambio mínimo que lo hace pasar.
- Donde aplique, una propiedad con fast-check.
- Órdenes (todas a 0): `pnpm install --frozen-lockfile --store-dir .pnpm-store`, los tests del área, `pnpm test`, y
  `pnpm verificar` **por la cola común** en el propio worktree. La batería v1.1 debe seguir validando (cada oro aprueba y cada corrupta suspende); si algún oro deja de aprobar, dilo con el caso, sin tocar la batería.
- **Prohibido llamar a la API de Anthropic o a la red del BOE.**

## Aceptación

- Cada hallazgo asignado tiene su test, que falló antes y pasa ahora, y RESULTADO.md, con «## Skills usadas», lo
  enumera hallazgo por hallazgo (`P1-n`/`P2-n` → test → archivo:línea del arreglo).
- Solo cambian los archivos permitidos. Sin `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`.
- Si un hallazgo te parece incorrecto o el arreglo exige tocar un archivo no permitido, no lo fuerces: explícalo en
  RESULTADO.md con la prueba.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
