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
