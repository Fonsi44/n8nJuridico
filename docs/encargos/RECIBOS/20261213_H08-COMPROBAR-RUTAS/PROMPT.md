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

# H08-COMPROBAR-RUTAS · `comprobar` rechaza directorios y acepta las migraciones nuevas de cada carril

Complejidad: media (cambia la validación de las listas de archivos de todos los encargos)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Auditoría D33 A11 (`docs/encargos/RECIBOS/20261213_A11-AUDITORIA/RESULTADO.md`, hallazgos A11-3 y A11-4), reproducida
  con la sonda del propio dictamen:
  - **A11-4:** `comprobarEncargo` (`herramientas/lib/codex.mjs`) acepta directorios existentes como si fueran archivos
    del carril: `web/migraciones`, `web/lib/redaccion` y `web/pruebas` en el carril E dan `[]`, mientras que sus archivos
    (`web/migraciones/001_cuentas_y_consultas.sql`, `web/lib/redaccion/escrito.ts`) se rechazan bien.
  - **A11-3 (parte de herramienta):** `db/migrations/` y `web/migraciones/` son compartidos en
    `herramientas/carriles.json`, así que ningún carril puede crear una migración nueva, aunque el plan de ejecución
    («Archivos compartidos») prevé que cada carril cree la suya como `NNN_<carril>_<nombre>.sql` y el coordinador le dé el
    número definitivo al integrar.
- Las migraciones existentes son `db/migrations/001` a `005` y `web/migraciones/001` a `021`.
- `herramientas/carriles.json` es compartido: este encargo **no** lo toca; la regla nueva va en el código.

## Lo que hay que hacer

1. `comprobarEncargo` rechaza toda entrada de «## Archivos que puedes tocar» que sea un directorio existente (o que
   termine en `/`), con el mensaje «es un directorio: lista archivos».
2. Acepta un archivo **nuevo** (que no exista) bajo `db/migrations/` o `web/migraciones/` si su nombre es
   `NNN_<carril>_<nombre>.sql`, con `<carril>` igual al `Carril:` del encargo **en minúscula**, `NNN` igual al siguiente
   número libre de ese directorio (el migrador de la web exige `^\d{3}_[a-z0-9_]+\.sql$` y números seguidos,
   `web/lib/bd/migraciones.ts:11`) y `<nombre>` en minúsculas con guiones bajos. Las migraciones existentes siguen siendo
   compartidas; si dos carriles eligen el mismo número, el coordinador renumera al integrar.
3. Actualizar `docs/conocimiento/paginas/encargos-codex.md` sin pasar de 60 líneas.

## Comprobación previa

- Rojo: la sonda de A11 (sección «A11-4» de su RESULTADO) da `[]` para los tres directorios en el carril E y rechaza
  `db/migrations/006_A_prueba.sql` en el carril A.

## Archivos que puedes tocar

`herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`, `docs/conocimiento/paginas/encargos-codex.md`,
`tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: directorio existente rechazado; ruta con `/` final rechazada; migración nueva con el carril propio en minúscula y el siguiente número
  aceptada en `db/migrations/` y en `web/migraciones/`; con otro carril, sin número de tres cifras o con mayúsculas,
  rechazada; migración existente rechazada (compartida). Los tests no dependen del `.git` (directorios de prueba en
  `tmp_codex/`).
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y
  `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. Ninguna llamada a APIs. El coordinador repite la sonda de A11 antes de integrar.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
