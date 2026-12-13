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
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Postgres solo del proyecto (docker, 127.0.0.1:5433, esquema propio). Nunca uses otro servidor de la máquina.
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

1. Solo en la verificación de `integrar` y en la del push (no en el script `pnpm mutar` de las pasadas focales),
   Stryker corre con `--incremental --incrementalFile "$N8N_STRYKER_INCREMENTAL"`. Por defecto la variable apunta a
   `~/.local/state/n8njuridico/stryker/incremental.json`, fuera de las raíces escribibles del sandbox de Codex
   (`.codex/config.toml`). El umbral (`break` 85) no cambia.
2. Un sello aparte, `sello-completa.json` junto al archivo incremental, con la hora y el commit, que **solo** escribe una
   pasada `--incremental --force` terminada bien. La verificación corre la pasada completa (`--force`) si el sello falta
   o tiene más de 24 h. Stryker reescribe el archivo incremental en cada pasada, así que su fecha no sirve de sello.
3. Orden nueva `node herramientas/verificar.mjs mutaciones-completas`: la pasada completa con `--force`, que escribe el
   sello.
4. `costeMB`: mide el pico de RSS de **todo** el árbol de procesos de Stryker (con el comprobador de TypeScript) en una
   pasada completa, divídelo por la concurrencia usada y fija el resultado con un 25 % de margen, citando la medición en
   un comentario. El margen del 15 % de CPU y memoria no cambia.
5. Para tus mediciones usa tu propio archivo incremental y tu sello en `tmp_codex/` (con `N8N_STRYKER_INCREMENTAL`),
   nunca los de `~/.local/state`.

## Comprobación previa

- Rojo observado en `main` (`56a3259`): `grep -c incremental package.json herramientas/verificar.mjs` da 1 (solo el `boe:sincronizar` incremental de la copia) y 0, y
  `grep -c mutaciones-completas herramientas/verificar.mjs` da 0. `stryker.config.json:22` tiene `"incremental": false`.
- Los tests de herramientas son Node puro (`node --test`); la medición de duraciones usa Postgres del proyecto y la
  cola pesada (`pnpm mutar` ya pasa por `herramientas/pesado.mjs`).

## Archivos que puedes tocar

`herramientas/verificar.mjs`, `herramientas/lib/pesado.mjs`, `herramientas/lib/*.test.mjs`, `package.json` (solo
scripts), `stryker.config.json`, `docs/conocimiento/paginas/ganchos.md`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: la orden de mutación de la verificación lleva `--incremental` y `--incrementalFile` con la ruta de
  la variable; sin sello o con un sello de más de 24 h, lleva `--force`; una pasada fallida no escribe el sello;
  `mutaciones-completas` lleva `--force` y escribe el sello; `pnpm mutar` sigue sin `--incremental`;
  `procesosOptimos` usa el `costeMB` nuevo y sigue respetando el 15 %.
- Mide y pega: una pasada completa y, después, una incremental sin cambios y otra tras tocar un solo archivo de `src/`,
  con duración, número de procesos, puntuación y mutantes por tiempo agotado. Repite la completa con la concurrencia
  anterior (4 procesos) para comparar.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs` y `node herramientas/saber.mjs lint`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. La regla del 85 % por archivo no cambia.
- Con el `costeMB` nuevo, la pasada completa da la misma puntuación y no más mutantes por tiempo agotado que con 4
  procesos, y la tabla por archivo tras una incremental sin cambios es igual a la de la completa.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
