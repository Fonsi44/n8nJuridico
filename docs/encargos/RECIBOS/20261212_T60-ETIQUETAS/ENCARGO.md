# T60-ETIQUETAS · El auditor de citas solo quita etiquetas HTML reales y conserva `<` y `>` (pjm #0007)

Complejidad: media (una función del núcleo del auditor de citas y sus tests de propiedades; la interfaz está dada)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: incidencia projectmem #0007 (fuera de los planes de docs/superpowers/plans/)

## Antecedentes

- Incidencia #0007: `sinEtiquetas()` (`src/core/normalize.ts:3-9`) borra todo lo que va entre `<` y `>` como si fuera
  HTML (`/<[^<>]*>/gu`). Por eso `verifyQuote` (`src/core/quotes.ts:6-21`, que normaliza la cita y la fuente con
  `normalizeText`) acepta «La cuantía del contrato es 100 euros según el anexo» frente a «La cuantía del contrato es
  < 500 euros y > 100 euros según el anexo.». Una cita falsa pasa la auditoría si el texto del BOE tiene comparaciones.
  Lo halló gpt-6.3-astra y lo reprodujo el coordinador.
- Quién llama: `normalizeText` (`src/core/quotes.ts:8,21`, `src/core/vigencia.ts:45`, `src/core/audit.ts:48`) y
  `vincularCitas` (`src/core/citas.ts:34`).
- Historia: el bucle hasta el punto fijo viene de H02-PROPIEDADES (`998c2bd`): fast-check encontró que dos `<` y dos `>` seguidos dejan
  `< >`. Las propiedades están en `tests/core/propiedades.test.ts:12-35` (idempotencia con etiquetas dobles, con etiquetas
  planas y colapso de espacios) y el caso de `<p>` en `tests/core/normalize.test.ts:9`.
- Búsquedas: `rg -i "etiquetas|html" docs/conocimiento/paginas/` no encuentra ninguna regla sobre el formato de la
  fuente. `pjm search "sinEtiquetas"` solo devuelve la incidencia #0007.

## Lo que hay que hacer

1. `sinEtiquetas(s: string): string` mantiene su firma y su bucle hasta el punto fijo. Solo quita **etiquetas HTML**:
   `<` seguido de un nombre (`/?` opcional y una letra ASCII, luego letras, dígitos o `-`), atributos opcionales sin
   `<` ni `>`, `/` final opcional y `>`. Cada etiqueta se sustituye por un espacio, como hoy. Un `<` o `>` suelto, o
   un `<` seguido de un espacio o de una cifra (`< 500`, `<5`, `a < b > c`), se conserva.
2. Nada más cambia en `src/`.

## Comprobación previa

- Rojo observado en `main` (`1573234`) con `./node_modules/.bin/tsx tmp_codex/sonda-norm.ts`, que imprime
  `{"ok":true}` para la cita falsa de arriba y debe dar `ok: false`. La sonda no está en tu worktree; créala en tu
  `tmp_codex/` con este contenido:
  `import { verifyQuote } from '../src/core/quotes';`
  `const fuente = 'La cuantía del contrato es < 500 euros y > 100 euros según el anexo.';`
  `console.log(JSON.stringify(verifyQuote('La cuantía del contrato es 100 euros según el anexo', fuente)));`
- Efecto en la medición: el juez (`eval/judge.ts`) usa `auditDraft`, que pasa por `normalizeText`, así que este cambio
  modifica el juez. El coordinador lo declara como parte del juez v3 en `eval/PRERREGISTRO.md` antes de cualquier
  medición nueva. No toques `eval/`.

## Archivos que puedes tocar

`src/core/normalize.ts`, `tests/core/normalize.test.ts`, `tests/core/quotes.test.ts`, `tests/core/propiedades.test.ts`,
`tmp_codex/RESULTADO.md`.

## Tests

Primero en rojo:
- `tests/core/quotes.test.ts`: la cita falsa de la sonda frente a esa fuente → `ok: false`; la cita literal «es < 500
  euros y > 100 euros» → `ok: true`.
- `tests/core/normalize.test.ts`: `'a < b > c'` → `'a < b > c'`; `'<5 y >3'` se conserva; `'<p>uno</p><br/>dos'`
  → `'uno dos'`; `'<p class="x">a</p>'` → `'a'`.
- `tests/core/propiedades.test.ts`: siguen las propiedades existentes, sin quitar ninguna (ajusta el generador solo si
  la propiedad ya no describe el comportamiento nuevo, y explícalo). Añade una propiedad: un texto sin etiquetas que
  solo tiene letras, cifras, espacios, `<` y `>` sueltos sale igual de `sinEtiquetas`.

Órdenes, a 0 y pegadas en RESULTADO.md: `pnpm exec vitest run tests/core`, `pnpm typecheck`, `pnpm lint`,
`pnpm verificar --sin-mutantes` y Stryker focal de `src/core/normalize.ts` (≥ 85 %).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos.
- La sonda imprime `ok: false` con el cambio (pega la salida).

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
