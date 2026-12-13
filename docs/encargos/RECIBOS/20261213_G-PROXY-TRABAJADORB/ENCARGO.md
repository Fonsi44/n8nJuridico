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
