# H15-LECCIONES

## Skills usadas

- `superpowers:test-driven-development` para reproducir primero el fallo del gancho y probar la selección antes de implementarla.
- `superpowers:verification-before-completion` para contrastar salidas, códigos, alcance y huella de eventos.
- Consulté `encargo-codex`. Su cabecera la reserva al coordinador, igual que la integración y el cierre de sesión quedan fuera de este encargo.

## Bloqueado

La aceptación sobre el JSONL completo del repo principal corresponde al coordinador. La CLI de consulta permite corroborar incidencias, arreglos y nota, pero no devuelve el campo estructurado de ubicación. No leí el fichero del repo principal directamente.

## Cambiado

- `herramientas/lib/lecciones.mjs` selecciona las rutas y las cinco lecciones más recientes que siguen pendientes de mostrar.
- `herramientas/lib/lecciones.test.mjs` prueba selección, órdenes y dos sesiones en una copia temporal del gancho con eventos propios.
- `herramientas/gancho.mjs` agrega contexto tras las comprobaciones existentes y guarda solo identificadores por sesión.
- `docs/conocimiento/paginas/ganchos.md` documenta el aviso y añade su fuente en 58 líneas y 6074 bytes.
- `tmp_codex/RESULTADO.md` recoge el resultado y los límites de la comprobación.

## Encontrado

- En rojo solo llegaba «D32: transcripción ausente o ilegible. Se permite continuar.» pese a existir la nota. El aviso nuevo comparte el contexto con D32 y precheck. No se modificaron las denegaciones.
- El gancho lee los eventos de la raíz donde está instalado. No busca en otros worktrees. Descarta líneas dañadas y recorta por puntos de código Unicode. Las rutas de edición se resuelven desde cwd y se comparan respecto a esa raíz.
- Sin identificador de sesión se muestra el aviso sin persistirlo. Un directorio de bloqueo protege el registro por sesión. Si está ocupado o no se puede leer la memoria, se omite el aviso sin impedir la acción. Un cierre abrupto podría dejar el bloqueo para esa sesión.
- Con siete filas reconstruidas desde pjm search, asignando la ubicación de tarjetas indicada en el encargo y sin ubicación para los tres arreglos, se excluyeron #0020, #0021 y #0022. Solo quedó evt_0d963227dca24dd4947a, que recuerda ejecutar `node herramientas/tarjetas.mjs tabla`. Este cotejo parcial es independiente de los tests.
- La huella SHA-1 de .projectmem/events.jsonl del worktree fue 99481e474110a7d0b042b8e7edc8b5071ebd799c antes de los tests y al revisar. Sin escrituras del gancho sobre projectmem.
- Verificación local con GITHUB_ACTIONS y DATABASE_URL desactivadas y N8N_LIVE=0. Docker publicó 5433 y el verificador local crea y elimina su base verif_* en 127.0.0.1:5433. Sin Stryker ni llamadas a APIs de modelos. pnpm descargó dependencias del registro npm al verificar.
- Sin commit ni cambios de rama.

## Órdenes ejecutadas

TMPDIR fue `$PWD/tmp_codex`. Los registros resumidos proceden de `tmp_codex/salidas/`. Las inspecciones repetidas se agrupan.

| Orden | rc | Salida resumida |
|---|---:|---|
| `mkdir -p tmp_codex/salidas`, `git status --short`, `pwd`, `command -v node pnpm pjm docker psql`, `node -v`, `pnpm -v` | 0 | Inicio limpio, Node v24.22.2, pnpm 12.8.1 |
| `cat` redirigido, `rg`, `grep`, `sed`, `head`, `tail`, `wc`, `ls`, `date` | 0 | Reglas, mapa, página, memoria, skills, guía de tests de Next del principal, código, configuración y registros |
| `ls` de node_modules y rutas candidatas de guías y almacenes, `rg ... tests/*setup*`, `wc` de singit.txt antes de crearse, `ps -Ao pid,etime,command` | 1 | Faltaban dependencias y algunas rutas, glob sin coincidencias y ps sin permiso. Se siguió por archivos de salida |
| `pjm search "gancho projectmem"`, `pjm precheck herramientas/gancho.mjs`, `pjm search "regenerar"`, `pjm search "tarjetas.json"`, `pjm search --help`, `pjm search --regex 'A11\|P6-ENSAYO\|I1-NUBE\|tabla'` | 0 | Consultas desde el principal. Las dos primeras búsquedas literales no encontraron coincidencias |
| `docker ps --format '{{.Names}} {{.Ports}}'`, `pnpm store path` | 0 | n8njuridico-db-1 en 5433 y almacén local |
| `pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir "$HOME/Library/pnpm/store"` | 1 | ERR_PNPM_NO_OFFLINE_TARBALL para unbash@6.0.6 |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml`, `cmp package.json ../n8nJuridico/package.json`, `cp -cR ../n8nJuridico/node_modules node_modules` | 0 | Manifiestos iguales, copia local de dependencias |
| `cat` con heredoc, parche del gancho y `python3 -` para compactar la página | 0 | Escrituras acotadas |
| `node --test herramientas/lib/lecciones.test.mjs` | 1 | rojo.txt, 0/1 por ausencia del aviso |
| `node --test herramientas/lib/lecciones.test.mjs` | 1 | rojo2.txt, ERR_MODULE_NOT_FOUND antes de crear lecciones.mjs |
| `node --test herramientas/lib/lecciones.test.mjs` | 1 | parcial.txt, 4/5 tras implementar la lógica pura |
| `node --test herramientas/lib/lecciones.test.mjs` | 0 | verde.txt, 5/5 tras conectar el gancho |
| `node --input-type=module` con siete registros reconstruidos | 0 | Una sola nota de la tabla |
| `git diff --stat`, `git diff -- docs/conocimiento/paginas/ganchos.md`, `git diff --check`, `shasum .projectmem/events.jsonl`, `git status --short` | 0 | Sin errores de espacios, cuatro archivos de entrega fuera de tmp_codex |
| `node --test herramientas/lib/*.test.mjs` | 0 | tests.txt, 281 aprobados, 0 fallos, 0 omitidos |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 0 | singit.txt, 281 aprobados, 0 fallos, 0 omitidos |
| `node herramientas/saber.mjs lint` | 0 | lint.txt, ok: 19 páginas. Avisos de CLAUDE.md 40/40 y DECISIONES.md 30/30 |
| `pnpm verificar --sin-mutantes` | 0 | verificar.txt, tipos y ESLint correctos, 49 archivos y 1022 tests aprobados. Cobertura de líneas 99,95 %. jscpd detectó un clon de 7 líneas entre cache/migrate.ts e indice/cargar.ts, fuera del encargo |

Siguiente paso: comprobar en el principal que el gancho sobre herramientas/tarjetas.json muestra la nota de la tabla y omite #0020 a #0022.
