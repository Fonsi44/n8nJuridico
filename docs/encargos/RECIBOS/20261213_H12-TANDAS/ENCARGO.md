# H12-TANDAS · La tabla de tarjetas pasa a ser una puerta del lint

Complejidad: baja (enganchar una comprobación existente al lint, con sus tests)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- H09 (`fe95440`) creó `herramientas/lib/tarjetas.mjs` y `herramientas/tarjetas.mjs`. Los datos están en
  `herramientas/tarjetas.json` (120 tarjetas; lo escribe el coordinador) y la tabla generada en `docs/PLANES.md`.
- `node herramientas/tarjetas.mjs comprobar` no lo ejecuta ninguna puerta: si alguien desordena la tabla, cambia una
  viñeta de un plan o deja el bloque de `docs/PLANES.md` sin regenerar, nada lo detecta.
- El orden entre tarjetas va en sus dependencias (`depende`); la tanda solo agrupa. `siguientes` no cambia.

## Lo que hay que hacer

1. `node herramientas/saber.mjs lint` ejecuta también las comprobaciones de `tarjetas.mjs comprobar` (validación, cotejo
   con los planes y bloque de `docs/PLANES.md` al día) y falla, con sus mensajes, si hay problemas. Reutiliza la lógica
   de `herramientas/lib/tarjetas.mjs` (extrae a la librería lo que haga falta); no dupliques el cotejo.
2. Una línea en `docs/conocimiento/paginas/encargos-codex.md` (máximo 60 líneas): la tanda agrupa y el orden va en
   `depende`; el lint comprueba la tabla.

## Comprobación previa

- Rojo actual: con un bloque de `docs/PLANES.md` desfasado respecto a `herramientas/tarjetas.json`, `saber lint` sale a 0.

## Archivos que puedes tocar

`herramientas/lib/tarjetas.mjs`, `herramientas/lib/tarjetas.test.mjs`, `herramientas/tarjetas.mjs`,
`herramientas/saber.mjs`, `herramientas/lib/saber.test.mjs`, `docs/conocimiento/paginas/encargos-codex.md`,
`tmp_codex/RESULTADO.md`.

## Tests

- Test de la CLI o de la librería con una raíz temporal en `tmp_codex/` (sin depender de `.git`): el lint falla con la
  tabla generada desfasada, con un plan que define un id ausente de la tabla y con una dependencia inexistente; pasa
  con datos correctos.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint`, `node herramientas/tarjetas.mjs comprobar` y
  `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- No modificas `herramientas/tarjetas.json` ni `docs/PLANES.md`. Solo cambian los archivos permitidos. Ninguna llamada a
  APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
