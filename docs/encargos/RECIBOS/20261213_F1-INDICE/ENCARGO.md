# F1-INDICE · El exportador del índice saca todas las versiones con su intervalo (lectura mínima)

Complejidad: media (cambia el trozador y el exportador del índice; sin migración ni cambios en la carga ni en el chat)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjeta F1-INDICE del Plan 5 (`docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:45-46`): «exportar todas
  las versiones con intervalo e id `norma#bloque#version#parte`»; la consumen E4-INDICE (Plan 3) y P1-CONTRATOS (Plan 8).
- Inventario del coordinador (13/12/2026, sobre `main`):
  - el trozador elige **una** versión por fecha (`src/indice/trozos.ts:133`, `versionEnFecha(bloque.versions, fecha)`),
    el id actual es `norma#bloque#parte` (`trozos.ts:176`) y el tipo `Trozo` solo tiene `fechaVigencia`
    (`trozos.ts:27-36`);
  - exportación a JSONL en `src/indice/exportar.ts:12-70` con CLI `src/indice/exportar-cli.ts`;
  - `BlockVersion {idNorma, fechaPublicacion, fechaVigencia, text}` (`src/domain/types.ts:29-34`); orden y desempate de
    versiones en `src/core/vigencia.ts:9-23`;
  - datos medidos: 578.791 bloques con 698.145 versiones (78.055 bloques con más de una).
- Decisiones del coordinador para este encargo:
  - **Lectura mínima:** solo el exportador. La carga (`src/indice/cargar.ts`), la tabla `boe_trozos`, la migración y la
    búsqueda del chat (`src/sources/boe/local.ts`) **no** cambian; irán en un encargo posterior con F1-FUTURAS.
  - `version` = ordinal estable de la versión según el orden de `src/core/vigencia.ts` (1, 2, 3… de la más antigua a la
    más reciente), no la posición en el array de la copia.
  - Intervalo `[vigenteDesde, vigenteHasta)`: `vigenteDesde` = `fechaVigencia` de esa versión; `vigenteHasta` =
    `fechaVigencia` de la siguiente versión, o `null` si es la última.
  - La forma por defecto del exportador debe seguir produciendo lo que consume hoy la carga (o un modo nuevo explícito
    para todas las versiones): `cargar.ts` no puede romperse ni cambiar de resultado. `prefijoPara` y `partir` no
    cambian (los `sha256` de los trozos vigentes deben ser los mismos, por los embeddings de T57).

## Lo que hay que hacer

1. En `src/indice/trozos.ts`, un modo que genere los trozos de **todas** las versiones de cada bloque, con id
   `norma#bloque#version#parte`, `version`, `vigenteDesde` y `vigenteHasta`.
2. En `src/indice/exportar.ts` y `src/indice/exportar-cli.ts`, la opción de exportar ese modo a JSONL, sin cambiar la
   salida por defecto.
3. Tests primero, en rojo.

## Comprobación previa

- Rojo actual: no existe modo de todas las versiones; un bloque con dos versiones exporta un solo trozo con id sin
  versión (comprobable con el fixture de `tests/indice/trozos.test.ts:249-257`, que ya tiene una versión futura).

## Archivos que puedes tocar

`src/indice/trozos.ts`, `src/indice/exportar.ts`, `src/indice/exportar-cli.ts`, `tests/indice/trozos.test.ts`,
`tests/indice/exportar.db.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/indice/trozos.test.ts`: bloque con tres versiones → tres familias de trozos con ids `#1#`, `#2#`, `#3#`,
  intervalos encadenados y el último con `vigenteHasta: null`; desempate de dos versiones con la misma `fechaVigencia`
  según `vigencia.ts`; el modo por defecto da exactamente los mismos trozos y `sha256` que antes (regresión).
- `tests/indice/exportar.db.test.ts`: la exportación del modo nuevo escribe una línea por versión y parte; la de por
  defecto, igual que antes.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/indice/trozos.test.ts`, `pnpm verificar --sin-mutantes` (base temporal
  propia) y `pnpm mutar --mutate src/indice/trozos.ts,src/indice/exportar.ts` con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- `cargar.ts` y `local.ts` sin cambios; mismos `sha256` en el modo por defecto. Solo cambian los archivos permitidos.
  Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
