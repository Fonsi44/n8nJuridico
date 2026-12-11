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

# T04-AUDITORIA · Auditoría de un borrador línea a línea, con abstención

Complejidad: alta (es el auditor que decide qué llega al usuario: cinco motivos de rechazo combinados con vigencia, citas y cifras, y un umbral de abstención)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md, Tarea 4 (y Review Focus 7). Spec: §5.1 y §5.2.

## Antecedentes

- Ya integradas: los tipos (`src/domain/types.ts`), `resolveVigencia` (`src/core/vigencia.ts`), y `normalizeText`,
  `normalizeArticleNumber` y `verifyQuote` (`src/core/normalize.ts` y `src/core/quotes.ts`).
- `pnpm verificar` incluye typecheck, lint (complejidad ≤ 10 por función), cobertura ≥ 90 % por archivo, jscpd y
  **Stryker con corte del 85 %**. Cada mutante superviviente es un test que falta. Ver `docs/conocimiento/paginas/calidad.md`.
- Búsquedas `rg -i "auditor|abstenc" docs/` y `pjm search auditoría`: la spec §5.1 (las frases sin evidencia válida
  se quitan) y §5.2 (abstención), y D20 (0 casos `vigencia_falsa`).
- Texto real del art. 9 de la LAU (`BOE-A-1994-26003`, bloque `a9`), versión con `fecha_vigencia` 20261008 y
  `fecha_publicacion` 20261007, pedido al BOE el 2026-12-11. Úsalo como texto de E1, **sin** etiquetas:
  «Artículo 9. Plazo mínimo. 1. La duración del arrendamiento será libremente pactada por las partes. Si esta fuera inferior a cinco años, o inferior a siete años si el arrendador fuese persona jurídica, llegado el día del vencimiento del contrato, este se prorrogará obligatoriamente por plazos anuales hasta que el arrendamiento alcance una duración mínima de cinco años, o de siete años si el arrendador fuese persona jurídica, salvo que el arrendatario manifieste al arrendador, con treinta días de antelación como mínimo a la fecha de terminación del contrato o de cualquiera de las prórrogas, su voluntad de no renovarlo.»
  Ojo: el texto vigente dice «Si **esta** fuera», sin tilde. El ejemplo del plan («ésta») está mal y aquí se corrige.

## Lo que hay que hacer

1. Crear `src/core/audit.ts` con exactamente estas firmas:
   ```ts
   export type SentenceVerdict =
     | { kind: 'ok'; text: string; refs: string[] }
     | { kind: 'removed'; text: string; reason: 'sin_marcador' | 'ref_inexistente' | 'cita_no_literal' | 'cita_corta' | 'no_vigente' | 'cifra_sin_respaldo' };
   export interface AuditResult { sentences: SentenceVerdict[]; failedRatio: number; abstain: boolean; finalText: string; }
   export function auditDraft(draft: string, evidence: Evidence[], opts: { failedRatioThreshold: number }): AuditResult;
   ```
2. Algoritmo:
   1. **Unidad = una línea.** Divide por `\n`, aplica `trim` a cada línea y descarta las vacías. **No** dividas por
      puntos: «art. 9» y las citas con puntos internos no rompen nada.
   2. **Marcadores:** `/\[E(\d+)\]/g`. `refs` son los marcadores de la línea sin repetir, en orden de aparición
      (`'E1'`). Cada marcador se resuelve por `evidence[i].ref`.
   3. **Motivos de rechazo**, en este orden de prioridad; se informa el primero que falle:
      1. **`sin_marcador`:** la línea no tiene ningún marcador.
      2. **`ref_inexistente`:** algún marcador no está en `evidence`.
      3. **`no_vigente`:** para alguna evidencia citada, `resolveVigencia(e.norma, e.block, e.refDate)` no es
         `vigente`, o lo es pero con una versión de `fechaVigencia` distinta a la de `e.version`. Una cita de una
         versión superada tampoco vale.
      4. **Citas:** se aplica `normalizeText` a la línea y se extraen las citas con `/"([^"]+)"/g`. Cada cita debe
         superar `verifyQuote` contra el texto (`version.text`) de **alguna** de las evidencias que cita la línea.
         Si ninguna la acepta: `cita_corta` si `verifyQuote` dio `too_short`, y `cita_no_literal` en otro caso.
      5. **`cifra_sin_respaldo`:** cada coincidencia de
         `/(\d+|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|quince|veinte|treinta)\s+(días|meses|años|euros|por ciento|%)/giu`
         en la línea normalizada debe aparecer, sin distinguir mayúsculas (solo en esta comprobación), en
         `normalizeText(version.text)` de alguna evidencia citada.
   4. `failedRatio = removed / total`. Con 0 líneas: `failedRatio = 0` (nunca `NaN`).
      `abstain = (ok === 0) || failedRatio > failedRatioThreshold`.
   5. `finalText` = las líneas `ok` (texto original, con sus `[E#]`) unidas por `\n`; si `abstain`, `''`.
3. Unificación prometida en T02: en `src/core/vigencia.ts`, sustituye su normalización en línea
   (`.trim().replace(/\s+/g, ' ')`) por `normalizeText`. Sus tests deben seguir pasando sin cambios.
4. Cada función ≤ 10 de complejidad (la regla del lint lo exige): divide por motivos de rechazo.
5. Comentario de cabecera `// NUEVO-PORQUE: ...` en `audit.ts`.

## Archivos que puedes tocar

`src/core/audit.ts`, `tests/core/audit.test.ts`, `src/core/vigencia.ts` (solo el paso 3), `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`, que están ignorados. Todo lo demás es solo lectura.

## Tests

En `tests/core/audit.test.ts`, primero en rojo. E1 es el art. 9 de la LAU de arriba, vigente con `refDate` `2026-12-11`.
Crea las fechas con `parseIsoDate`.
- 2 líneas, ambas con `[E1]` y una cita literal → `abstain:false`, 2 `ok` y `refs:['E1']`.
- Una línea que cita `[E7]` → `ref_inexistente`.
- 1 línea sin marcador entre 4 correctas → se quita, `failedRatio` 0.2 y sin abstención con umbral 0.3.
- 2 de 4 fallan → `failedRatio` 0.5 > 0.3 → `abstain:true` y `finalText:''`.
- Todas sin marcador → `abstain:true`. Borrador vacío o solo con líneas en blanco → `abstain:true` y `failedRatio:0`.
- E1 con `refDate` `2025-01-01`, anterior a la única versión → `no_vigente`.
- E1 cuya versión no es la que `resolveVigencia` elige (el bloque tiene una versión más reciente vigente) → `no_vigente`.
- Review Focus 7: `Según el art. 9 de la LAU, la duración es libre «…por las partes. Si esta fuera inferior a cinco años…» [E1]` → `ok`.
- Una cita que no está en el texto → `cita_no_literal`; una cita de menos de 25 caracteres → `cita_corta`.
- Una cita que solo está en la evidencia E2, en una línea que cita `[E1][E2]` → `ok`.
- `El plazo mínimo es de diez años [E1]` → `cifra_sin_respaldo`; `… de cinco años [E1]` → `ok`; `Cinco Años` en
  mayúsculas → `ok`; `30 días [E1]` si la fuente dice «treinta días» → `cifra_sin_respaldo` (no se convierten
  números a palabras).
- Prioridad: una línea sin marcador y con cifra falsa → `sin_marcador`; con `[E7]` y cita falsa → `ref_inexistente`.
- `finalText` conserva los `[E#]` y el texto original de las líneas `ok`, en orden.

Órdenes (las tres a 0, en este orden):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/core` (antes de implementar falla porque no existe el módulo; copia esa línea en RESULTADO.md)
- `pnpm verificar` (incluye Stryker; si un mutante sobrevive, añade el test que falta o, si es equivalente,
  explícalo en RESULTADO.md)

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida, con la puntuación de Stryker de `audit.ts`, está en
  tmp_codex/RESULTADO.md, que incluye «## Skills usadas».
- Solo cambian los archivos permitidos.
- No hay `any`, `as unknown as`, `@ts-ignore` ni `eslint-disable`. Las funciones son puras.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
