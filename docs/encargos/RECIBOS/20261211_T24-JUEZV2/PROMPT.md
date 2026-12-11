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
