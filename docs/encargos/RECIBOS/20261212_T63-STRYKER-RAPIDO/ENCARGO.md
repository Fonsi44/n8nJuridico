# T63-STRYKER-RAPIDO · Stryker incremental al integrar y al subir; pasada completa diaria; cupo de memoria medido

Complejidad: media (verificación del push y la cola de trabajos pesados; cambia una guarda con visto bueno del propietario)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: visto bueno del propietario (2026-12-12): «sí, hazlo», tras proponer el incremental en integrar y push y la pasada completa una vez al día

## Antecedentes

- La verificación de `integrar` y del pre-push (`herramientas/verificar.mjs push`) ejecuta `pnpm verificar`, que acaba
  en `pnpm mutar` sobre todo el proyecto (`package.json:17,27`, `stryker.config.json:22` `"incremental": false`). Hoy ha
  tardado 27, 28 y 25 minutos; los tests y el resto tardan unos 15 s.
- Documentación de Stryker 10.1.1 (Context7, `stryker-js` v10.1.1, `docs/incremental.md` y `docs/configuration.md`):
  `--incremental` reutiliza el resultado guardado en `--incrementalFile` (por defecto `reports/stryker-incremental.json`)
  cuando el mutante y su test no cambiaron; `--force` lo vuelve a correr todo y reescribe el archivo. Los cambios en
  archivos que no son ni tests ni código mutado (configuración, fixtures) no se detectan: por eso hace falta la pasada
  completa periódica.
- La verificación del push trabaja en una copia temporal del árbol (`tmp_codex/salidas/verificar-*/arbol`), así que el
  archivo incremental debe vivir fuera del árbol: `~/.cache/n8njuridico/stryker-incremental.json` (ya es escribible
  desde el sandbox de Codex, `.codex/config.toml`).
- Cola de trabajos pesados: `procesosOptimos` (`herramientas/lib/pesado.mjs:32-37`) supone `costeMB = 1024` por
  proceso. Con 24 GiB y un 35 % de memoria libre da unos 4 procesos, con la CPU al 82 % libre.

## Lo que hay que hacer

1. `pnpm mutar` en `integrar` y en la verificación del push corre con `--incremental --incrementalFile
   ~/.cache/n8njuridico/stryker-incremental.json`. El umbral (`break` 85) no cambia.
2. Orden nueva `node herramientas/verificar.mjs mutaciones-completas`: Stryker de todo el proyecto con `--incremental
   --force` (reescribe el archivo). Si el archivo incremental no existe o tiene más de 24 h, la verificación del push
   corre la pasada completa en lugar de la incremental (así nunca pasan más de 24 h sin una completa).
3. `costeMB`: mide el RSS máximo de un proceso de prueba de Stryker (vitest) durante una pasada y fija el valor medido
   con un 25 % de margen, citando la medición en un comentario. El margen del 15 % de CPU y memoria no cambia.

## Comprobación previa

- Rojo observado en `main` (`56a3259`): `grep -c incremental package.json herramientas/verificar.mjs` da 1 (solo el `boe:sincronizar` incremental de la copia) y 0, y
  `grep -c mutaciones-completas herramientas/verificar.mjs` da 0. `stryker.config.json:22` tiene `"incremental": false`.
- Los tests de herramientas son Node puro (`node --test`); la medición de duraciones usa Postgres del proyecto y la
  cola pesada (`pnpm mutar` ya pasa por `herramientas/pesado.mjs`).

## Archivos que puedes tocar

`herramientas/verificar.mjs`, `herramientas/lib/pesado.mjs`, `herramientas/lib/*.test.mjs`, `package.json` (solo
scripts), `stryker.config.json`, `docs/conocimiento/paginas/ganchos.md`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: la orden de mutación del push lleva `--incremental` y el `--incrementalFile` fuera del árbol; con el
  archivo ausente o de más de 24 h, lleva `--force`; `mutaciones-completas` lleva `--force`; `procesosOptimos` usa el
  `costeMB` nuevo y sigue respetando el 15 %.
- Mide y pega: una pasada completa (`mutaciones-completas`) y, después, una incremental sin cambios y otra tras tocar
  un solo archivo de `src/`, con sus duraciones y el número de procesos.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs` y `node herramientas/saber.mjs lint`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. La regla del 85 % por archivo no cambia.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
