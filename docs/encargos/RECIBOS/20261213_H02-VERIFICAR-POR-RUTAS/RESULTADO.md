# H02-VERIFICAR-POR-RUTAS · 13/12/2026

Worktree `n8nJuridico-wt-verificar-por-rutas`, HEAD `e798b2e`. Las tres órdenes de aceptación salieron a 0. Sin commit ni cambios en el índice del worktree.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías aplicables.
- `superpowers:test-driven-development` para reproducir los fallos de huellas, puertas y limpieza antes de implementar cada cambio.
- `superpowers:verification-before-completion` para comprobar los códigos, los recuentos, la base temporal, la limpieza y el alcance final.
- Consulté la aplicabilidad de las tres guías de `.agents/skills`. Reservan el lanzamiento, la integración y el cierre de Claude al coordinador. Como ejecutor cierro con este recibo.

## Bloqueado

Nada pendiente dentro del alcance. Las puertas reales de la web y la medición completa de Stryker se reservan al coordinador. Playwright queda fuera por los puertos compartidos. No abrí el entorno web real ni ejecuté un push o una integración reales.

## Cambiado

- `herramientas/lib/verificar.mjs` separa las huellas SHA-256 y comparte la escritura atómica de marcas, con prefijo y validación de la huella para la web.
- `herramientas/verificar.mjs` decide qué verificar, prepara el entorno mínimo, ejecuta las cinco órdenes web, limpia copias antiguas y pasa los dos lockfiles a osv-scanner.
- `herramientas/lib/verificar-producto.test.mjs` contrasta las rutas con árboles Git efímeros y rechaza una marca trasladada desde otra huella.
- `herramientas/lib/frontera.test.mjs` prueba las órdenes, el entorno, los fallos, el sello, la limpieza y osv con dobles de CLI y árboles aislados.
- `docs/conocimiento/paginas/ganchos.md` documenta el reparto, la caducidad y qué ocurre si se mata el proceso. Queda en 59 líneas y 6123 bytes.

## Encontrado

- La huella original cambiaba al añadir solo `web/índice.ts`. Ahora el núcleo ignora `docs/` y `web/`, y cuenta cualquier otra ruta. La web cuenta `web/`, `db/migrations/` y ambos módulos de verificación. Una migración o un cambio en la puerta invalida ambas partes.
- Conservé el archivo y el mensaje de reutilización del núcleo que consume `codex.mjs`. La marca `web-<sha256>` lleva también el hash dentro para detectar una copia de otra marca válida. Un error de cálculo obliga a ejecutar sin publicar marca. Un fallo web deja pendiente la web y permite conservar el éxito independiente del núcleo. El sello de 24 h solo fuerza el núcleo. `--forzar-producto` fuerza ambos.
- El commit mantiene sus comprobaciones sobre el índice, incluido osv para cada lockfile preparado. El push y la integración ejecutan las puertas por huella en la copia. Los árboles históricos sin web omiten esa parte. Para test y build se usa la cola. Verifiqué con dobles las cinco órdenes, el corte ante cada fallo y la ausencia de Playwright.
- El origen por defecto se resuelve desde el directorio Git común. El entorno de la copia usa creación exclusiva y modo 0600. Se descartan variables heredadas WEB_* y AUTH_* y la referencia al origen. Para que un fallo no imprima URL, se informa de la etapa y la orden sin reenviar la salida de los procesos web. El archivo y el almacén desaparecen con la copia. La limpieza al arrancar exige el patrón de mkdtemp, el directorio arbol y una antigüedad superior a 24 h.
- projectmem no halló resultados para la consulta. Precheck avisó de cambios frecuentes en `herramientas/verificar.mjs` (11) y `ganchos.md` (18) en 30 días.
- Faltaban dependencias locales. Tras comparar manifiesto y lockfile se copió node_modules de la raíz principal. En la primera verificación pnpm volvió a instalar paquetes al cambiar de almacén y descargó archivos .tgz del registro npm. La pasada final fue offline. No se llamó a APIs de producto, Anthropic o de pago. La comprobación de osv usó dobles y ayuda local.
- El núcleo usó T67 contra el servicio Docker db de 127.0.0.1:5433. Durante la pasada final apareció `verif_57309_1797160485514151f07b0cf3402ac` y después no quedó ninguna base verif_. La consulta de control se hizo en postgres. No se usó la base del proyecto.

## Órdenes ejecutadas

Desde el worktree con `export TMPDIR="$PWD/tmp_codex"`. Las salidas se guardaron en `tmp_codex/salidas/`. Las tandas largas usaron `timeout -k 5 280` o un límite inferior. Códigos de salida y extractos de las comprobaciones siguientes.

| Orden | rc | Salida resumida |
|---|---:|---|
| `node --test herramientas/lib/*.test.mjs` | 0 | ℹ tests 217 · pass 217 · fail 0 · skipped 0 · final-herramientas.txt |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 0 | ℹ tests 217 · pass 217 · fail 0 · skipped 0 · final-sin-git.txt |
| `node herramientas/saber.mjs lint` | 0 | ok: 19 páginas. Avisos de tope en CLAUDE.md (40/40) y DECISIONES.md (30/30). saber.txt |
| `pnpm verificar --sin-mutantes` | 0 | tsc --noEmit, eslint --max-warnings 0, Test Files 49 passed (49), Tests 1022 passed (1022), jscpd 7 líneas duplicadas (0,11 %). final-verificar.txt |

Cobertura global de Vitest en la última pasada, 99,69 % de sentencias, 98,17 % de ramas, 99,68 % de funciones y 99,95 % de líneas. Esta cobertura corresponde al producto. Las herramientas se probaron con node --test. Para pnpm se fijó `N8N_PESADO_DIR="$TMPDIR/pesado"` y en la repetición final `pnpm_config_offline=true npm_config_offline=true`.

### Preparación y tandas intermedias

| Orden o grupo de consultas | rc | Resultado |
|---|---:|---|
| `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD` | 0 | Worktree inicialmente limpio |
| `rg`, `head`, `tail`, `sed`, `wc` sobre reglas, mapa, plan, ganchos, memoria, skills, fuentes, pruebas y configuración | 0 | Lectura local y revisión del contrato de integración |
| En /Users/fonsi/Documents/n8nJuridico, `pjm brief`, `pjm search "verificar Stryker"`, `pjm precheck <archivo>` por cada uno de los seis archivos permitidos del repo | 0 cada una | brief.txt, search.txt y precheck.txt |
| `node -v`, `pnpm -v`, `pnpm store path`, `command -v`, `df -h .` | 0 | Node 24.22.2 y pnpm 12.8.1 |
| Consultas iniciales de node_modules y de web/vitest.config.ts y web/tests | 1/2 | Rutas ausentes. Se consultó la guía app/guides/environment-variables.md de Next instalado en el principal y se localizaron web/vitest.config.mts y web/pruebas/entorno.ts |
| `pnpm install --offline --frozen-lockfile` | 1 | Faltaba @humanfs/node en el almacén local. install.txt |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml`, `cmp package.json ../n8nJuridico/package.json`, `cp -R ../n8nJuridico/node_modules/. node_modules/` | 0 cada una | Dependencias locales de la raíz |
| `docker ps`, `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps --services --status running`, validación de host en Node | 0 | db disponible en 127.0.0.1:5433 |
| `osv-scanner scan --help` | 0 | --lockfile admite repetición |
| `node --test herramientas/lib/verificar-producto.test.mjs` | 1 | Rojo, 2 fallos de 7. La web alteraba la huella del núcleo y faltaba huellaWeb. rojo-huellas.txt |
| `node --test herramientas/lib/frontera.test.mjs` | 1 | Rojo, 6 fallos de 13. Faltaban el lockfile web, las órdenes, el entorno y la propagación de fallos. rojo-push.txt |
| `node --test herramientas/lib/{verificar-producto,verificar,frontera}.test.mjs` | 0 | 23/23, verde1.txt |
| `node --test --test-name-pattern='copiada de otra\|limpia copias' herramientas/lib/{verificar-producto,frontera}.test.mjs` | 1 | Rojo, se aceptó una marca ajena y se borró un directorio ajeno de nombre coincidente. rojo-marca.txt |
| `node --test herramientas/lib/{verificar-producto,verificar,frontera}.test.mjs` | 0 | 24/24 tras endurecer la marca y la limpieza. verde2.txt |
| `node herramientas/saber.mjs lint` antes de la revisión final | 1, 0 | La primera redacción cabía en 60 líneas pero excedía 6144 bytes. Se condensó. saber1.txt y saber2.txt |
| Primera tanda completa de tests normal, con GIT_DIR inválido, lint documental y pnpm verificar --sin-mutantes | 0 cada una | 217/217, 217/217, 19 páginas y 1022/1022. Se repitió tras ajustar la documentación |
| `ps -Ao pid,ppid,command` | 1 | El entorno no permitió enumerar procesos. Se siguió la orden por su sesión y su salida |
| `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db` con psql en postgres y SELECT de datname en pg_stat_database para verif_% | 0 cada una | temporales*.txt y final-durante.txt frente a final-despues.txt |
| Ediciones locales con apply_patch, python3, sed y redirecciones, `git diff --stat`, `git diff --numstat`, `git diff --check`, `git status --short`, `wc -lc docs/conocimiento/paginas/ganchos.md` | 0 | Cinco rutas versionadas permitidas. Sin errores de espacios. Recibo en tmp_codex |

Siguiente paso: el coordinador audita el diff, prueba las puertas reales de la web y realiza la medición completa de Stryker antes de integrar.
