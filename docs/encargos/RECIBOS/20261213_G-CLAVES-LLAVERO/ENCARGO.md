# G-CLAVES-LLAVERO · Adaptador del Llavero de macOS para la clave maestra en desarrollo

Complejidad: media (adaptador de sistema; nunca toca el llavero del usuario)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- G-CLAVES (`ee0561d`) dejó el puerto del almacén y la clave maestra (`src/expediente/claves/almacen.ts`,
  `src/expediente/claves/sobre.ts`, tipo `Maestra` con `id` y `clave`) y un adaptador en memoria
  (`src/expediente/adaptadores/claves-memoria.ts`). Spec del motor §11: clave maestra en el Llavero en desarrollo; KMS o
  gestor de secretos en producción.
- Decisiones del coordinador:
  - El adaptador guarda y lee la clave maestra con `security add-generic-password` / `find-generic-password -w` /
    `delete-generic-password`, **siempre con la ruta de un llavero explícita**; nunca sin ella (sin ruta, `security`
    escribe en el llavero del usuario).
  - Servicio fijo `n8njuridico-maestra` y cuenta = id de la maestra; la clave en base64.
  - Los tests crean un llavero temporal propio (`security create-keychain -p <aleatoria> <ruta en tmp_codex>`), lo
    desbloquean y lo borran al terminar (también si fallan); en sistemas distintos de macOS, o si el sandbox no deja
    ejecutar `security`, se omiten con un motivo explícito, y lo dices en el RESULTADO.
  - El secreto nunca aparece en argumentos registrados ni en la salida: pásalo por la entrada estándar si `security` lo
    admite, o explica la alternativa.

## Lo que hay que hacer

1. `src/expediente/adaptadores/llavero.ts`: crear, leer y borrar la clave maestra en un llavero dado.
2. Tests primero, en rojo.

## Comprobación previa

- Módulo nuevo, sin rojo previo.

## Archivos que puedes tocar

`src/expediente/adaptadores/llavero.ts`, `tests/expediente/adaptadores/llavero.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- En un llavero temporal: guardar, leer (misma clave), borrar (ya no se lee); una ruta de llavero vacía o ausente se
  rechaza antes de llamar a `security`; el llavero del usuario no cambia (lista de elementos del servicio antes y
  después, vacía).
- Órdenes, a 0 y pegadas: `pnpm test -- tests/expediente/adaptadores/llavero.test.ts`, `pnpm verificar --sin-mutantes` y
  `pnpm mutar --mutate src/expediente/adaptadores/llavero.ts` con el archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ninguna dependencia nueva; el llavero del usuario no se toca; ningún secreto en el repo ni en los registros. Solo
  cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
