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

# T03-CITAS · Normalización de texto y verificación de citas literales

Complejidad: media (dos funciones puras con reglas exactas, pero de ellas depende que una cita inventada no pase: Review Focus 4)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 3. Spec: §5.3 de docs/superpowers/specs/2026-12-11-chat-juridico-design.md

## Antecedentes

- Las Tareas 1 y 2 están integradas. `src/core/vigencia.ts` normaliza aparte solo los espacios; no lo toques. La
  Tarea 4 lo unificará.
- Búsquedas `rg -i "normaliz|cita literal" docs/` y `pjm search cita`: la spec §5.3 y las Global Constraints del plan.
  La normalización **no** quita tildes, mayúsculas ni puntuación interna. Cada fragmento de cita necesita
  ≥ 25 caracteres y ≥ 4 palabras.
- Texto real del art. 9 de la LAU (`BOE-A-1994-26003`, bloque `a9`), versión con `fecha_vigencia` 20261008, tal como
  lo devuelve la API del BOE en XML. El coordinador lo pidió una vez el 2026-12-11. Úsalo literal en los tests, en una
  constante (hasta el final de la primera frase basta):
  ```
  \n        <p class="articulo">Artículo 9. Plazo mínimo.</p>\n        <p class="parrafo">1. La duración del arrendamiento será libremente pactada por las partes. Si esta fuera inferior a cinco años, o inferior a siete años si el arrendador fuese persona jurídica, llegado el día del vencimiento del contrato, este se prorrogará obligatoriamente por plazos anuales hasta que el arrendamiento alcance una duración mínima de cinco años, o de siete años si el arrendador fuese persona jurídica, salvo que el arrendatario manifieste al arrendador, con treinta días de antelación como mínimo a la fecha de terminación del contrato o de cualquiera de las prórrogas, su voluntad de no renovarlo.</p>
  ```

## Lo que hay que hacer

Crear `src/core/normalize.ts` y `src/core/quotes.ts`, con estas firmas:
```ts
export function normalizeText(s: string): string;
export function normalizeArticleNumber(s: string): string | null;   // 'art. 09' -> '9'; '4 bis' -> '4-bis'; 'foo' -> null
export type QuoteCheck = { ok: true } | { ok: false; reason: 'too_short' | 'not_found' };
export function verifyQuote(quote: string, sourceText: string): QuoteCheck;
```

1. **`normalizeText`**, en este orden:
   1. `normalize('NFC')`;
   2. cada etiqueta `<…>` se sustituye por **un espacio** (no por nada; así dos párrafos no se pegan);
   3. las comillas `«»“”„"` pasan a `"` y `‘’'` a `'`;
   4. los guiones `–—‐‑` pasan a `-`;
   5. cada bloque de espacios en blanco (incluidos `\n`, `\t` y el espacio duro U+00A0) pasa a un solo espacio;
   6. `trim`.

   No cambia mayúsculas, tildes ni la demás puntuación.
2. **`normalizeArticleNumber`**:
   - Acepta «Artículo 9», «artículo 09», «Art. 9», «art 9», «9», «4bis», «4 bis», «4 BIS» y «art. 4 ter».
   - Quita el prefijo (artículo, art. o art, sin distinguir mayúsculas), los ceros a la izquierda y los espacios.
   - Los sufijos latinos (bis, ter, quater, quinquies, sexies, septies, octies, novies, decies) van en minúsculas y
     unidos con guion: `4-bis`.
   - Sin número arábigo → `null` (por ejemplo, «Disposición adicional primera» o «foo»).
3. **`verifyQuote`**:
   - Divide la cita por `[…]`, `[...]`, `…` o `...`, en ese orden de preferencia, para que `[…]` no deje corchetes
     sueltos. Descarta los fragmentos vacíos tras normalizar (una cita que empieza por «…»).
   - Cada fragmento, normalizado con `normalizeText`, necesita ≥ 25 caracteres (contados en puntos de código) y
     ≥ 4 palabras (separadas por espacios). Si no los tiene → `too_short`.
   - Cada fragmento debe aparecer en `normalizeText(sourceText)`, en orden y empezando después del final del
     anterior. Si no → `not_found`.
   - Si el resultado es `too_short`, va antes que `not_found`.
   - Una cita sin ningún fragmento válido (vacía o solo elipsis) → `too_short`.
4. Cada archivo empieza con un comentario de cabecera de una línea: `// NUEVO-PORQUE: ...`.

## Archivos que puedes tocar

`src/core/normalize.ts`, `src/core/quotes.ts`, `tests/core/normalize.test.ts`, `tests/core/quotes.test.ts`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`, que están ignorados.
Todo lo demás es solo lectura.

## Tests

Escríbelos primero, en rojo. La fuente es la constante del art. 9 de arriba.

`verifyQuote`:
- La cita literal «La duración del arrendamiento será libremente» (≥ 40 caracteres) → `{ ok: true }`.
- Esa cita entre «», con un `\n` y dos espacios entre dos palabras → `ok` (Review Focus 4).
- Esa cita sin una tilde («duracion») → `not_found`.
- Esa cita en minúsculas al principio («la duración…»), cuando la fuente dice «La» → `not_found`.
- «cinco años» → `too_short`.
- Dos fragmentos unidos con `[…]` en el orden del texto → `ok`; en orden invertido → `not_found`.
- Lo mismo con `...` y con `…` como separadores.
- Una cita que cruza el límite de dos párrafos («Plazo mínimo. 1. La duración del arrendamiento») → `ok`, gracias a
  que las etiquetas se convierten en espacio.
- Un fragmento repetido que aparece una sola vez en la fuente, puesto dos veces con `[…]` → `not_found`.
- «…» sola, o cadena vacía → `too_short`.

`normalizeText`:
- Comillas, guiones, U+00A0 y etiquetas, cada uno con su caso.
- NFC: «é» en forma descompuesta (`é`) pasa a «é» compuesta.

`normalizeArticleNumber`:
- `'Artículo 9'`→`'9'`, `'art 09'`→`'9'`, `'Art. 9'`→`'9'`, `'4bis'`→`'4-bis'`, `'4 BIS'`→`'4-bis'`, `'art. 4 ter'`→`'4-ter'`.
- `'Disposición adicional primera'`→`null`, `'foo'`→`null`.

Órdenes (las tres a 0, en este orden):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/core` (antes de implementar falla porque no existen los módulos; copia esa línea en RESULTADO.md)
- `pnpm verificar`

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md, que incluye «## Skills usadas».
- Solo cambian los archivos permitidos.
- No hay `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`.
- Las funciones son puras: sin red, sin reloj y sin estado de módulo mutable.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
