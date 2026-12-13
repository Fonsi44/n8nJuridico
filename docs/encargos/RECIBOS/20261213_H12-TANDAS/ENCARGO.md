# H12-TANDAS · Las tandas ordenan de verdad, con grupos simultáneos, y la tabla de tarjetas pasa a ser una puerta

Complejidad: media (cambia la semántica de `siguientes` y la validación de `tandas`; engancha la herramienta al lint)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- H09 (`fe95440`) creó `herramientas/lib/tarjetas.mjs` y `herramientas/tarjetas.mjs`. Los datos están en
  `herramientas/tarjetas.json` (120 tarjetas; lo escribe el coordinador) y la tabla generada en `docs/PLANES.md`.
- Defecto medido por el coordinador: `node herramientas/tarjetas.mjs siguientes` ignora las tandas. Hoy devuelve como
  disponibles tarjetas de la tanda 3 (E1-TALLER, E2-OCR, F2-COMPARADOR…) y de la 2 (D1-ASUNTOS, P1-CUENTA…) aunque
  queden pendientes de la tanda 0 (H05-STRYKER-WEB, H07-CALIBRAR). El plan de ejecución dice que una tanda empieza al
  cumplirse la condición de la anterior; las tandas 0 (herramientas) y 1 (verificaciones de Claude, sin código) corren a
  la vez.
- Además, `comprobar` no lo ejecuta ninguna puerta: si alguien desordena la tabla o los planes, nada lo detecta.

## Lo que hay que hacer

1. Formato: cada elemento de `tandas` es una cadena o un array de cadenas (un **grupo** de tandas que corren a la vez),
   p. ej. `[["0", "1"], "2", "3", "4", "5", "R"]`. Ids de tanda únicos en todo el array. Sigue valiendo el array plano.
2. `validarTarjetas`: el orden se compara por grupo. Una dependencia en un grupo posterior es un error; en el mismo
   grupo, no.
3. `siguientes(datos)`: una tarjeta `pendiente` está disponible si sus dependencias están `hecha` **y** todas las
   tarjetas de los grupos anteriores al suyo están `hecha` o `retirada`.
4. `tablaMarkdown`: ordena por grupo, luego por la posición de la tanda dentro del grupo y luego por id.
5. `herramientas/saber.mjs lint` ejecuta también las comprobaciones de `tarjetas.mjs comprobar` (validación, cotejo
   con los planes y bloque de `docs/PLANES.md` al día) y falla si hay problemas. Reutiliza la lógica de
   `herramientas/lib/tarjetas.mjs`; no dupliques el cotejo.
6. Una línea en `docs/conocimiento/paginas/encargos-codex.md` (máximo 60 líneas) con el significado de tanda y grupo.

## Comprobación previa

- Rojo actual: con los datos reales de `main`, `siguientes` incluye `E1-TALLER` (tanda 3) con `H05-STRYKER-WEB`
  (tanda 0) pendiente. Con `tandas` = `[["0","1"],"2",…]` debe devolver solo pendientes de las tandas 0 y 1 cuyas
  dependencias están hechas.

## Archivos que puedes tocar

`herramientas/lib/tarjetas.mjs`, `herramientas/lib/tarjetas.test.mjs`, `herramientas/tarjetas.mjs`,
`herramientas/saber.mjs`, `herramientas/lib/saber.test.mjs`, `docs/conocimiento/paginas/encargos-codex.md`,
`tmp_codex/RESULTADO.md`.

## Tests

- `tarjetas.test.mjs`: grupo `["0","1"]` con dependencia de 0 a 1 aceptada; dependencia a un grupo posterior
  rechazada; id de tanda repetido entre grupos rechazado; `siguientes` no devuelve una tarjeta de la tanda 2 mientras
  quede una pendiente en el grupo `["0","1"]`, sí cuando todas están hechas o retiradas, y sí devuelve las de 0 y 1 a la
  vez; tabla ordenada por grupo; formato plano sigue valiendo.
- `saber.test.mjs` o un test de la CLI: el lint falla con una tabla desordenada y pasa con una correcta (datos en
  `tmp_codex/`, sin depender de `.git`).
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint`, `node herramientas/tarjetas.mjs comprobar` y
  `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- No modificas `herramientas/tarjetas.json` ni `docs/PLANES.md` (los cambia el coordinador al integrar). Solo cambian los
  archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
