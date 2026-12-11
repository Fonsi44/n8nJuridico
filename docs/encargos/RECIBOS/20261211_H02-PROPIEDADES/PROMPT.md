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

# H02-PROPIEDADES · Tests de propiedades con fast-check para el núcleo

Complejidad: media (solo tests nuevos sobre funciones puras ya hechas; la dificultad está en elegir propiedades ciertas y generadores realistas)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- El núcleo puro ya está integrado y tiene tests de ejemplos:
  - `src/core/normalize.ts`: `normalizeText` y `normalizeArticleNumber`;
  - `src/core/quotes.ts`: `verifyQuote` (≥ 25 caracteres y 4 palabras por fragmento, en orden);
  - `src/core/vigencia.ts`: `resolveVigencia`;
  - `src/core/audit.ts`: `auditDraft`.
  Lee el código y sus tests en `tests/core/` antes de empezar.
- La regla de normalización está en la spec §5.3: NFC, etiquetas por espacio, comillas y guiones unificados,
  espacios colapsados y `trim`. **No** cambia mayúsculas, tildes ni puntuación.
- fast-check 4.11 y `@fast-check/vitest` 0.6 ya están instalados (D27, `docs/conocimiento/paginas/calidad.md`).
  El coordinador comprobó con Vitest 5 esta forma de uso:
  ```ts
  import { test, fc } from '@fast-check/vitest';
  import { expect } from 'vitest';
  test.prop({ s: fc.string() }, { numRuns: 200 })('nombre', ({ s }) => { expect(...).toBe(...); });
  test.prop([fc.stringMatching(/^[a-zá ]{5,20}$/)])('tupla', (s) => { ... });
  ```
  Otras API, en los `.d.ts` de `node_modules/fast-check`. Codex no tiene Context7 (D22).
- `pnpm verificar` incluye Stryker, que repite los tests por cada mutante. Usa como máximo `numRuns: 100` por
  propiedad (el valor por defecto) para no disparar su tiempo.

## Lo que hay que hacer

Crear `tests/core/propiedades.test.ts` con estas propiedades. Si alguna es **falsa**, es decir, fast-check encuentra
un contraejemplo, **no cambies el código del núcleo**: deja esa propiedad con `test.prop.skip`, explica el
contraejemplo mínimo en RESULTADO.md («## Encontrado») y sigue. El coordinador decide.

1. **`normalizeText`**
   - Idempotente: `n(n(s)) === n(s)`.
   - El resultado no tiene espacios dobles, ni espacios al principio o al final, ni `\n`, `\t` o U+00A0.
   - No cambia letras: para textos sin etiquetas, comillas ni guiones (`fc.stringMatching` sobre letras españolas
     con tilde, mayúsculas, dígitos, `.,;:` y espacios), las letras y los dígitos del resultado, en orden, son los
     de la entrada. Es decir, solo cambian los espacios.
   - Cualquier comilla de `«»“”„"` da `"`; cualquier guion de `–—‐‑` da `-`.
2. **`verifyQuote`**, sobre un texto fuente generado de palabras españolas (de 30 a 80 palabras de un alfabeto con tildes):
   - Cualquier subcadena **de palabras completas** de ≥ 25 caracteres y ≥ 4 palabras → `{ ok: true }`.
   - Esa misma cita con una letra cambiada por otra que no aparece en la fuente → `not_found`.
   - Esa misma cita en otro orden de fragmentos: dos fragmentos A y B en orden de texto, unidos con `[…]` → `ok`; en
     orden B, A → `not_found` (genera A y B que no se solapen y que no se repitan en la fuente).
   - Una cita con menos de 4 palabras → `too_short`, haya o no fuente.
   - Una cita entre comillas exteriores («…», “…” o "…") da lo mismo que sin ellas.
3. **`normalizeArticleNumber`**
   - Para cualquier entero `n` de 1 a 9999 y cualquier sufijo de la lista (o ninguno), las formas
     «Artículo n», «art. n», «art n» y con ceros a la izquierda dan `String(n)` o `${n}-${sufijo}`.
   - Una cadena sin dígitos → `null`.
4. **`resolveVigencia`**
   - El resultado no depende del orden de `block.versions`: compara con cualquier permutación (`fc.shuffledSubarray`
     del array completo o una permutación propia).
   - Si `refDate` es anterior a todas las `fechaVigencia` → `no_vigente_en_fecha` (sin anulación ni derogación).
   - Si hay `fechaDerogacion` y `refDate >= fechaDerogacion` (sin anulación) → `norma_derogada`, sean cuales sean
     las versiones.
   - La versión elegida nunca tiene `fechaVigencia > refDate`.
   - Genera fechas válidas con `parseIsoDate` a partir de enteros (año 1950-2030, mes y día válidos). Nunca uses `as IsoDate`.
5. **`auditDraft`**
   - Una línea sin `[E#]` nunca está en `finalText`.
   - `finalText` solo contiene líneas que están en el borrador, en el mismo orden.
   - `failedRatio` está siempre en [0, 1], y `abstain` es true si no hay ninguna línea `ok`.
   - Con borradores generados de líneas con y sin marcador sobre la evidencia E1 (texto del art. 9 de la LAU de
     `tests/core/audit.test.ts`).

## Archivos que puedes tocar

`tests/core/propiedades.test.ts`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y
`.pnpm-store/`. **No toques `src/`**: si una propiedad falla, se informa.

## Tests

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/core/propiedades` (todas las propiedades ciertas en verde; las falsas, en `skip` y explicadas)
- `pnpm verificar` (por la cola; Stryker incluido). Indica en RESULTADO.md la puntuación de Stryker antes y después
  (antes: 96,1 % en total).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y RESULTADO.md, con «## Skills usadas», incluye el resumen y cada
  contraejemplo encontrado.
- Solo cambia `tests/core/propiedades.test.ts`.
- Sin `any`, `as unknown as`, `as IsoDate`, `@ts-ignore` ni `eslint-disable`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
