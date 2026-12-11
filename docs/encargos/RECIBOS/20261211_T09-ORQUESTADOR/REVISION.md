# Revisión de T09-ORQUESTADOR

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `xhigh` durante 554 s.

## Comprobado

- `pnpm verificar` → 0 tras el rebase. Stryker 92,6 % en total; `run.ts` 89 % y `select.ts` 84 %.
- Review Focus 1, 3, 5 y 6 cubiertos: el BOE caído da abstención con «BOE»; un plan basura dos veces lleva a `defaultPlan`;
  presupuesto agotado o LLM caído dan su abstención; la pregunta sin número de artículo encuentra el a9 por `keyTerms`.
  `runQuestion` nunca lanza (propiedad con fast-check).
- `contrato.ts` no cambia; `run.ts` lo importa y lo reexporta.

## Cambio del auditor

- `select.ts` copiaba los desempates de `resolveVigencia`. Ahora `vigencia.ts` exporta `versionEnFecha` y `select.ts` la
  reutiliza: la regla vive en un solo sitio.

## Decisiones de Codex aceptadas

- Un número de artículo explícito en la pregunta manda sobre el del plan.
- Las evidencias y los avisos devueltos son los de las líneas aprobadas; el tope `maxEvidence` se aplica a lo que se
  ofrece al redactor.

Aprendido: nada nuevo
