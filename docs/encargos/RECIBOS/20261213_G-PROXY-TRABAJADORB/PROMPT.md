# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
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

# G-PROXY-TRABAJADORB · Las pruebas reales de Darwin se omiten donde no se puede aplicar un perfil de sandbox

Complejidad: baja (una condición de omisión en una prueba)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- G-PROXY-TRABAJADOR (`82795f1`) añadió dos pruebas reales de Darwin en
  `tests/expediente/adaptadores/trabajador-aislado.test.ts:221` y `:231`, con `test.skipIf(process.platform !== 'darwin')`.
- Dentro del sandbox de Codex no se puede anidar otro: `/usr/bin/sandbox-exec -p '(version 1)(allow default)'
  /usr/bin/true` sale con 71 y «sandbox_apply: Operation not permitted». Por eso `pnpm verificar --sin-mutantes` falla
  dentro de cada sesión de Codex (RESULTADO de F2-MARCAS, 13/12). Fuera del sandbox, en el Mac del coordinador, las
  dos pasan (REVISION de G-PROXY-TRABAJADOR).
- Las pruebas deben seguir ejecutándose donde sí se puede aplicar un perfil: `integrar` las corre en el Mac del
  coordinador y son las únicas que prueban el aislamiento real.

## Lo que hay que hacer

1. En la prueba, calcula una sola vez `const sandboxAplicable = process.platform === 'darwin' &&
   spawnSync('/usr/bin/sandbox-exec', ['-p', '(version 1)(allow default)', '/usr/bin/true']).status === 0` (de
   `node:child_process`).
2. Cambia las dos `test.skipIf(process.platform !== 'darwin')` reales por `test.skipIf(!sandboxAplicable)`. La de
   «la función pública rechaza fuera de Darwin» no cambia.
3. No toques `src/`. No cambies ninguna otra aserción.

## Comprobación previa

- Dentro de esta sesión, `/usr/bin/sandbox-exec -p '(version 1)(allow default)' /usr/bin/true; echo $?` debe dar 71: pega la
  salida. Con el código actual, `GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/trabajador-aislado.test.ts`
  falla en los dos casos reales: pega el rojo.

## Archivos que puedes tocar

`tests/expediente/adaptadores/trabajador-aislado.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/trabajador-aislado.test.ts` a 0 dentro de la sesión (las dos
  reales, omitidas).
- `pnpm verificar --sin-mutantes` a 0.

## Aceptación

- Las órdenes de «## Tests» a 0 y pegadas en RESULTADO. Solo cambia el archivo de prueba. El coordinador comprueba fuera
  del sandbox que las dos reales siguen ejecutándose y pasan.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
