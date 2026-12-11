# T24-JUEZV2 · Juez v2: puerta de publicación fiable e informes que no se pisan (D20, D30)

Complejidad: muy alta (es el instrumento con el que se medirá la v1.2)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Lee `docs/encargos/RECIBOS/20261211_T16-AUDITORIA/RESULTADO.md` (P1-1, P2-1, P2-4, P2-5, P2-6) y las
  reproducciones en `/Users/fonsi/Documents/n8nJuridico-wt-auditoria/tmp_codex/` (`juez-repro.ts`, `metodo-ejecutor.ts`,
  `sello-repro.ts`). D20 (cobertura ≥ 80 %, lo peor de 3), D30 (juez v2 antes de sellar la v1.2) y D3 (gasto).
- `docs/conocimiento/paginas/metodo-evaluacion.md` resume el método. T18 ya unificó la extracción de citas.

## Lo que hay que hacer

1. **Puerta (P1-1)**: `summarize` exige cobertura ≥ 80 % (aprobados entre los casos con respuesta esperada), además de
   ≥ 95 % de citas correctas y 0 `vigencia_falsa`. Un caso sin veredicto (también un canario) es un **error**, no se
   ignora. Una abstención técnica (`presupuesto`, `llm_no_disponible`, `fuente_no_disponible`) **nunca** cuenta como
   correcta e **invalida** la ejecución. El resumen informa también abstenciones indebidas y errores técnicos.
2. **Lo peor de 3**: `pnpm eval` acepta `--replicas N` (por defecto 1) y, con varias, aplica la puerta a cada una y
   aprueba solo si todas aprueban; o bien una orden `pnpm eval:puerta <informes…>` que lo hace sobre informes ya
   guardados (elige la más simple y explícala).
3. **P2-1**: una mención de jurisdicción ajena solo es P0 si se afirma o se cita como aplicable, no cuando se descarta
   («no corresponde aplicar…»).
4. **P2-4 Informes**: nombre único (fecha, hora, réplica) que nunca sobrescribe; el informe guarda versión del juez
   (`juez-v2`), sha256 de la batería y de los fixtures, revisión de git, umbral, modelo, esfuerzo del redactor y
   verificador.
5. **P2-5**: `eval/cli.ts` recibe la batería por argumento (`--bateria v1.2`); los canarios se reconocen por su campo,
   no por el nombre de la versión.
6. **Coste (D3)**: antes de la primera llamada, estima el coste de la ejecución (casos × réplicas × coste medio por
   caso del último informe comparable, o una cota con `maxTokens` si no lo hay) y lo compara con el saldo que queda
   bajo el tope. Si no cabe, sale sin llamar con un mensaje que pide la aprobación del propietario.
7. No toques las baterías ni `PRERREGISTRO.md` (los actualiza el coordinador).

## Archivos que puedes tocar

`eval/judge.ts`, `eval/run.ts`, `eval/cli.ts`, `eval/schema.ts`, `eval/fixtures.ts`, `package.json` (solo scripts de eval), `tests/eval/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, con el motivo esperado; después, el cambio mínimo. Donde aplique, una propiedad con fast-check.
- Órdenes (todas a 0): `pnpm install --frozen-lockfile --store-dir .pnpm-store`, los tests del área, `pnpm test tests/eval`, `pnpm test`,
  `pnpm verificar` si tu sandbox puede (la cola necesita escribir en `~/.cache`; si da EPERM, dilo y el coordinador
  lo repite).
- **Prohibido llamar a la API de Anthropic o a la red del BOE.**

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto → test → archivo:línea.
- Solo cambian los archivos permitidos, **incluidos los tests existentes que tu cambio obligue a actualizar** si están
  en la lista; si hace falta otro archivo, explícalo en RESULTADO.md en lugar de tocarlo. Sin `any`, `as unknown as`,
  `@ts-ignore` ni `eslint-disable`.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
