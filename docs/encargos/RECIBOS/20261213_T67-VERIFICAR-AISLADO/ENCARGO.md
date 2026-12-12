# T67-VERIFICAR-AISLADO · La verificación local usa una base temporal propia y nunca migra la base del proyecto (pjm #0012)

Complejidad: media (cambia el entorno de toda verificación con Postgres: integrar, pre-push y encargos)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
Plan: `.projectmem/plan.md`, plan 2, bloque A (#0012)

## Antecedentes

- `herramientas/lib/postgres.mjs:8-15` (`entornoPostgres`): fuera de GitHub Actions toma `DATABASE_URL` de
  `.env.example`, que apunta a la base del proyecto (`127.0.0.1:5433/chat`). Los tests que migran `public` aplican así a
  la base real las migraciones del árbol que se verifica. Pasó el 2026-12-12: la verificación de `integrar` aplicó la
  migración 004 a las 15:31:03 UTC, y la primera ejecución de T64 aplicó la 005 antes de auditarla (pjm #0012).
- Los tests con esquema propio dejan esquemas huérfanos en esa base: 239 a fecha de hoy (pjm #0011).
- La regla de `lanzar` (`herramientas/lib/codex.mjs:23`) dice «En local, usa solo el Postgres Docker del proyecto en
  `127.0.0.1:5433`», y los encargos con migración tuvieron que prohibirlo a mano (T64, T65, T66).
- `verificar.mjs` llama a `entornoPostgres` una vez, en la orden `producto` (`herramientas/verificar.mjs:221-227`). **No**
  toques `verificar.mjs`: lo está cambiando T63 en paralelo.

## Lo que hay que hacer

1. En `herramientas/lib/postgres.mjs`, fuera de GitHub Actions, `entornoPostgres` **crea una base temporal propia** en el
   mismo servidor (nombre `verif_<pid>_<aleatorio>`), con el usuario y la contraseña de `.env.example`, y devuelve su
   `DATABASE_URL`. Las migraciones las aplican los tests, como hoy, pero dentro de esa base.
2. Borra la base temporal al salir del proceso (también si falla), sin tocar `verificar.mjs`; por ejemplo con
   `process.once('exit', …)` y una orden síncrona. Al empezar, borra las bases `verif_*` huérfanas de más de 6 horas.
3. Si por cualquier motivo la URL final apunta a la base del proyecto (la de `.env.example` o la de `.env.local`),
   `entornoPostgres` lanza un error claro: la verificación **nunca** usa la base del proyecto.
4. En GitHub Actions no cambia nada (usa su `DATABASE_URL`).
5. En `herramientas/lib/codex.mjs`, la regla 23 pasa a decir que en local se verifica en una base temporal propia en
   `127.0.0.1:5433` y que la base del proyecto no se toca. Ajusta el test que la fije.
6. En `docs/conocimiento/paginas/encargos-codex.md`, sustituye en su línea la mención a «Postgres del proyecto» por la
   nueva regla, **sin añadir líneas** (la página está en el tope de 60).

## Comprobación previa

- Rojo: un test que llama a `entornoPostgres` en modo local debe recibir una URL cuya base no sea `chat`; hoy recibe la
  de `.env.example`.
- Para probar contra Postgres usa el servidor del proyecto **solo para crear y borrar tus bases temporales** (nada en la
  base `chat`). No ejecutes `pnpm verificar` completo hasta tener el cambio: hoy migraría la base del proyecto.
- Comprueba al terminar que la base `chat` tiene las mismas migraciones (001-005) y ninguna tabla o esquema nuevo, y que
  no quedan bases `verif_*`.

## Archivos que puedes tocar

`herramientas/lib/postgres.mjs`, `herramientas/lib/postgres.test.mjs`, `herramientas/lib/codex.mjs`,
`herramientas/lib/codex.test.mjs`, `docs/conocimiento/paginas/encargos-codex.md`, `tmp_codex/RESULTADO.md`.

## Tests

- Primero en rojo: URL local distinta de la base del proyecto; base temporal creada y borrada al salir (también si el
  proceso falla); bases `verif_*` antiguas borradas y recientes conservadas; error si la URL apunta a la base del
  proyecto; en GitHub Actions, la `DATABASE_URL` del entorno sin cambios; texto nuevo de la regla 23.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y, ya con el
  cambio, `pnpm verificar --sin-mutantes` en local (debe crear y borrar su base temporal; pega el nombre y la prueba de
  que la base `chat` no cambió).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos. La base `chat` queda igual. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
