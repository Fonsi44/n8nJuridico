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

# T47-COLA · La cola de trabajos pesados no satura el Mac

Complejidad: media (todas las verificaciones pasan por la cola)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Esta noche la carga media llegó a 16 sobre 18 núcleos durante horas (propietario: «tal vez espaciarlos más»). Causas
en `herramientas/lib/pesado.mjs` y `herramientas/pesado.mjs`:

- `hayMargen` admite un trabajo con un 15 % de CPU libre;
- `procesosOptimos` dimensiona sobre los núcleos **totales** (`floor(nucleos * 0.85)`), así que dos Stryker a la vez
  piden 15 procesos cada uno;
- los trabajos «compartidos» se solapan sin límite.

Decisión del propietario: «si tu crees que asi optimizamos mejor los recursos, sin perder calidad, y nos permite
avanzar mas rapidos mejor».

## Lo que hay que hacer

1. **Stryker y la suite completa son exclusivos** siempre (también si llegan sin `--exclusivo`): reconoce `stryker`,
   `pnpm mutar`, `pnpm test` y `pnpm verificar` en la orden. Dos exclusivos nunca corren a la vez.
2. **Procesos sobre los núcleos libres**: `procesosOptimos` usa `floor(nucleos * cpuLibre/100 * 0.85)` (mínimo 1),
   además del límite por memoria.
3. **Admisión**: un trabajo compartido necesita al menos un 30 % de CPU libre (antes 15 %).
4. `pnpm verificar` admite una opción para omitir el Stryker global (p. ej. `--sin-mutantes`), que usan los encargos;
   el pre-push y la CI semanal siguen con el global. Documenta en `docs/conocimiento/paginas/encargos-codex.md` que
   Codex muta solo sus archivos y verifica con esa opción, y que el Postgres es solo el del proyecto (docker,
   `127.0.0.1:5433`).

## Archivos que puedes tocar

`herramientas/lib/pesado.mjs`, `herramientas/pesado.mjs`, `herramientas/lib/pesado.test.mjs`, `herramientas/verificar.mjs`,
`herramientas/lib/verificar*.test.mjs`, `package.json` (solo scripts), `docs/conocimiento/paginas/encargos-codex.md`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo: un Stryker sin `--exclusivo` espera a otro exclusivo; con un 40 % de CPU libre y 18 núcleos salen 6
  procesos; con un 20 % libre un trabajo compartido no arranca.
- Los tests no dependen del `.git`. Órdenes (todas a 0), con la salida pegada: `node --test herramientas/lib/*.test.mjs`
  y `node herramientas/saber.mjs lint`. **No** ejecutes Stryker ni `pnpm verificar` completo.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
