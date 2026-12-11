# Revisión de T04-AUDITORIA

integrar la rama: SÍ

Auditado por Claude el 2026-12-11 contra la Tarea 4, el Review Focus 7, la spec §5.1-5.2 y el ENCARGO.
Codex trabajó con `gpt-6.2-sol` en `high` durante 348 s.

## Comprobado por el auditor (en el worktree)

- `pnpm verificar` → 0: 124 tests; Stryker 99,0 % en total y 98,6 % en `audit.ts`.
- Solo cambian `src/core/audit.ts`, `tests/core/audit.test.ts` y `src/core/vigencia.ts`. En este último solo
  cambia la normalización a `normalizeText`, como pedía el encargo.
- La prioridad de los motivos, `no_vigente` cuando la versión citada no es la vigente, el borrador vacío sin `NaN` y
  el Review Focus 7 con «Si esta fuera» siguen el encargo.

## Corregido por el auditor

- P1 (lo señaló el propio Codex en RESULTADO.md): la cifra se buscaba en la fuente por subcadena, así que
  «30 días» quedaba respaldada por «130 días». Una cifra falsa llegaba al usuario. Además, en el borrador
  «ninguno años» se leía como «uno años». Ahora la cifra cuenta solo como palabra completa en los dos lados.
  Hay 3 tests nuevos, que primero fallaron.
- Quitada la función `escapar`: una cifra extraída solo tiene letras, dígitos, espacios y `%`.

## Hallazgos

- Supervivientes equivalentes:
  - `some` → `every` al decidir `cita_corta`: «demasiado corta» no depende de la fuente.
  - El `>=` de `vigencia.ts`, ya justificado en T02.
- P3: Codex ejecutó `pnpm verificar` en una copia (`tmp_codex/salidas/verificacion`) para no dejar artefactos. No
  hace falta: `coverage/` y `.stryker-tmp/` están en `.gitignore`. Se dirá en el próximo ENCARGO.

Aprendido: [[calidad]]
