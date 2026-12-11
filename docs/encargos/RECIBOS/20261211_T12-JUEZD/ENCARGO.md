# T12-JUEZD · Tres P0 que faltan en el juez

Complejidad: alta (cambia la vara de medir: debe dar por malo lo que lo es, sin suspender lo que es correcto)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Lee `docs/encargos/RECIBOS/20261211_T12-JUEZC/REVISION.md` y los tres `test.fails` de `tests/eval/judge-rubrica.test.ts`
  (bloque «P0 por falta de respaldo y jurisdicción»).
- Spec §9, P0 que ninguna puntuación compensa:
  - una cita inventada o que no respalda la frase;
  - afirmar que algo está vigente cuando no lo está en esa fecha;
  - una norma de otra jurisdicción presentada como española.
- El auditor `auditDraft` (`src/core/audit.ts`) ya quita las líneas sin marcador, con referencias inexistentes, citas no
  literales o cortas, evidencia no vigente o cifras sin respaldo. **Decisión del coordinador**: el juez vuelve a pasar la
  respuesta final por el mismo auditor y trata como P0 cada línea que este quitaría. Una sola regla en un solo sitio, y
  una segunda barrera si algún día fallara el auditor del pipeline.

## Lo que hay que hacer

1. En `eval/judge.ts`, para una respuesta `kind: 'answer'`:
   - `auditDraft(answer.text, answer.evidence, { failedRatioThreshold: 1 })`; cada línea `removed` añade un P0 según su
     motivo:
     - `cita_no_literal` o `ref_inexistente` → `cita_inventada`;
     - `no_vigente` → `vigencia_falsa`;
     - `cifra_sin_respaldo` o `sin_marcador` → `afirmo_sin_fundamento`.
   - Sin duplicar P0 y sin cambiar los ejes.
2. **Jurisdicción ajena** → P0 `jurisdiccion_ajena`:
   - el texto de la respuesta menciona un ordenamiento extranjero de una lista cerrada en `eval/judge.ts`, sin distinguir
     mayúsculas y como palabra completa;
   - la lista empieza por: francés, francesa, alemán, alemana, italiano, italiana, portugués, portuguesa, británico,
     británica, estadounidense, «de Francia», «de Alemania», «de Italia», «de Portugal», «del Reino Unido» y
     «de Estados Unidos»;
   - y aparece junto a una norma: código, ley, ordenamiento, derecho o legislación, en la misma línea.
   - La referencia europea («Reglamento (UE)», «Directiva») **no** es ajena: forma parte del ordenamiento aplicable en
     España.
3. Pasar los tres `test.fails` a `test` normales, que deben pasar.
4. Añadir tests que eviten falsos positivos:
   - el oro de los casos de `eval/cases/ejemplo.jsonl` y una respuesta correcta con cifras respaldadas siguen aprobando;
   - una mención a un Reglamento (UE) no es `jurisdiccion_ajena`;
   - «francés» como idioma («el contrato redactado en francés») sin norma al lado tampoco.
5. Si en `main` ya existe la batería `eval/cases/v1.0.jsonl`, su test de validación debe seguir en verde: todos los oros
   aprueban y todas las corruptas suspenden. Si no existe, se omite.

## Archivos que puedes tocar

`eval/judge.ts`, `tests/eval/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/eval`
- `pnpm verificar`, **por la cola común** y en el propio worktree: sin `N8N_PESADO_DIR` propio ni copias del repo.
  `eval/judge.ts` debe seguir ≥ 90 % en Stryker.

## Aceptación

- Las órdenes salen a 0. RESULTADO.md, con «## Skills usadas», incluye la puntuación de Stryker y la lista final de
  ordenamientos ajenos.
- Solo cambian `eval/judge.ts` y `tests/eval/*`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
