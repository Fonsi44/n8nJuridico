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
