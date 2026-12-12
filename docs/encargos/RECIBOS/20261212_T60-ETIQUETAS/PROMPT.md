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
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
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
