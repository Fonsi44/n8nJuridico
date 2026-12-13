# H15-LECCIONES · Lo aprendido en projectmem aparece cuando toca

Complejidad: media (gancho nuevo de contexto; lee eventos sin escribirlos)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Propietario (13/12/2026): «el tema de los errores que se guardan en projectmem ¿ya te aparecen cuando toca?». Medido por
  el coordinador: no. `pjm precheck <archivo>` solo avisa de memorias antiguas que pueden haber caducado y no muestra las
  notas nuevas aunque tengan ubicación; las notas solo salen con `pjm search`. Ese día se repitieron tropiezos ya
  registrados.
- Los eventos están en `.projectmem/events.jsonl` (329 líneas; tipos `note`, `decision`, `issue`, `fix`), con los campos
  `id`, `type`, `summary`, `location` (ruta o `ruta:línea`), `issue_id` y `timestamp`. Estructura real (sin textos):
  una incidencia es `{"type":"issue","issue_id":"0020","location":"herramientas/tarjetas.json","id":"evt_…",
  "timestamp":"…","summary":"…","git_commit":"…"}` y su arreglo `{"type":"fix","issue_id":"0020","id":"evt_…",
  "timestamp":"…","summary":"…"}` (sin `location`): se enlazan por `issue_id`, cadena de cuatro cifras. **Nunca se escribe en
  ese archivo** (CLAUDE.md, projectmem por CLI): solo se lee.
- Ganchos actuales: `herramientas/gancho.mjs` (acciones `bash` y `herramienta`, PreToolUse; la de herramienta recibe
  todas, matcher `*` en `.claude/settings.json`), con su lógica en `herramientas/lib/ganchos.mjs` y
  `herramientas/lib/normas.mjs`. Hay ya un registro por sesión en `~/.cache/n8njuridico/ganchos/` (`archivoFallos`).

## Lo que hay que hacer

1. `herramientas/lib/lecciones.mjs` (lógica pura) con `leccionesPara(lineasJsonl, rutas, { vistas, maximo = 5 })`: notas
   e incidencias **abiertas** (sin un `fix` con su `issue_id`) cuya `location` es una de `rutas` (comparando la ruta sin
   el sufijo `:línea`), más recientes primero, sin las de `vistas`, como mucho `maximo`. Devuelve `[{ id, tipo, texto }]`
   con el texto recortado a 240 caracteres.
2. `rutasDeAccion(entrada)`: las rutas a consultar para una llamada:
   - Edit, Write, MultiEdit y NotebookEdit: la ruta del archivo, relativa al repo;
   - Bash o `ctx_execute` en shell con `node herramientas/codex.mjs <orden>`: `herramientas/codex.mjs` y
     `herramientas/lib/codex.mjs`, y además `herramientas/lib/auditoria.mjs` con `auditar` o `auditado`;
   - `git commit`: `commitlint.config.mjs`;
   - cualquier otra: ninguna (no lee nada).
3. En `herramientas/gancho.mjs`, la acción `herramienta` (y la `bash`, si es la que recibe Bash) añade un
   `additionalContext` «Lecciones de projectmem para <rutas>: …» con lo que devuelva `leccionesPara`, sin denegar nada.
   Cada lección sale **una vez por sesión** (ids vistos en un archivo por sesión en `~/.cache/n8njuridico/ganchos/`, como
   `archivoFallos`). Si el archivo de eventos no existe o no se puede leer, no añade nada y no falla.
4. Actualiza la viñeta del gancho en `docs/conocimiento/paginas/ganchos.md` (59 líneas, máximo 60: compacta si hace falta).

## Comprobación previa

- Rojo actual: con una nota cuya `location` es `herramientas/codex.mjs`, `echo '<json de Bash con node
  herramientas/codex.mjs integrar X>' | node herramientas/gancho.mjs bash` no la muestra.

## Archivos que puedes tocar

`herramientas/lib/lecciones.mjs`, `herramientas/lib/lecciones.test.mjs`, `herramientas/gancho.mjs`,
`docs/conocimiento/paginas/ganchos.md`, `tmp_codex/RESULTADO.md`.

## Tests

- `lecciones.test.mjs` (con eventos de prueba en el propio test, sin leer el `.projectmem` real): nota con ubicación
  exacta y con `:línea` → sale; incidencia con su `fix` → no sale; abierta → sale; orden por fecha; tope de 5; recorte a
  240; las `vistas` no salen; ruta sin lecciones → vacío; `rutasDeAccion` para Edit, Bash con `codex.mjs integrar`,
  `auditado`, `git commit` y una orden cualquiera.
- Prueba del gancho con una sesión de prueba: la primera vez muestra la lección y la segunda, no.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Aceptación del coordinador sobre los eventos reales: para `herramientas/tarjetas.json` no salen #0020 a #0022
  (arregladas) y sí la nota de que hay que regenerar la tabla.
- Ningún cambio en `.projectmem/`. El gancho no deniega nada nuevo. Solo cambian los archivos permitidos. Ninguna
  llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
