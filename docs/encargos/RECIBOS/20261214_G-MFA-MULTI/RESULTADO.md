# G-MFA-MULTI · Recuperación en varios despachos

14 de diciembre de 2026. Worktree `codex/mfa-varios` en `584f682`. Solo cuentas sintéticas, con PostgreSQL local y los manejadores POST del servidor.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las habilidades. Las fichas locales de encargo e integración se reservan al coordinador. La de cierre remite a Codex a este recibo.
- `superpowers:test-driven-development` para registrar el rojo documental y probar primero el contrato existente. Las caracterizaciones empezaron verdes.
- `superpowers:systematic-debugging` para separar los dos controles de pertenencia, la espera por el factor y el borrado condicional de sesión mediante observación de clientes reales.
- `superpowers:verification-before-completion` para cotejar las pruebas, las salidas de la cola, la guía, el alcance y la limpieza.

## Bloqueado

El propietario conserva la decisión sobre recuperación asistida tras perder TOTP y todos los códigos, incluida la prueba de identidad, autorización y registro. Ni ese acceso ni la interfaz forman parte de esta entrega.

## Cambiado

- `web/pruebas/cuenta-recuperacion.test.ts` añade 21 casos con navegadores separados, roles en B, consumo y sustitución, denegaciones, concurrencia y ambas lecturas de pertenencias.
- `web/pruebas/cuenta-mfa.test.ts` añade dos casos que aíslan el bloqueo del factor y el borrado de la sesión de este navegador. Se protegen las comparaciones de datos sensibles.
- `docs/evidencia/2026-12-14-recuperacion-varios-despachos.md` guía por destinatario con decisiones, límites, resultados y enlaces a los casos.
- `tmp_codex/RESULTADO.md` recibo local de esta ejecución.

## Encontrado

- La guía faltaba. La base pasó 72 pruebas focales. No reproduje un defecto del servidor. Los eventos `evt_821ad31b8c0f42e3a672`, `evt_09596e516aa649409863` y `evt_2bf740284319471fb1c2` concuerdan con la decisión y el alcance del encargo.
- Se usaron titulares distintos donde correspondía, una sesión en otro navegador y un reto del primer factor sin sesión en el navegador de cambio. El mismo Map se vacía y repuebla, se guardan los cambios y se restaura el navegador anterior en finally. Se compararon las filas de miembros y actividad de A y B, con historial previo, y los estados de MFA y sesiones de las cuentas ajenas.
- El 403 neutro de cada titular conservó el reto original incluso durante la reinscripción. En cuentas independientes, usar directamente el último código para cambiar permitió confirmar con el TOTP nuevo. Usarlo para entrar agotó el lote. El intento sin reto dio 401 sin cambios. Con reto nuevo, repetir el código dio 401 y abrió la ventana con un fallo. El factor se conservó.
- Para reproducir la carrera se preparó el intervalo anterior al TOTP calculado con el reloj de PostgreSQL. Se observaron dos esperas por la consulta de cuenta, admitiendo que la segunda quedara en cola tras la primera. Tras liberar hubo 200 y 401, un solo lote nuevo de diez sin usar y dos sesiones vigentes, incluida la ajena al intento. Las cookies compartidas por esos dos envíos no se usaron para contar éxitos.
- En `recuperacion.ts:66-80` la cuenta ya ajena y el UUID inexistente dieron 404 sin relectura. El control A+B sí releyó. Al retirar A mientras la consulta de destino esperaba por la cuenta quedó solo B y se obtuvo el mismo 404 sin revocación ni actividad. Es una baja SQL controlada de prueba. El PATCH también bloquea el despacho. Se mantuvo la carrera inversa con 403.
- En `mfa.ts:68` la espera observada fue la del SELECT de la fila de factor, con ventana nula y sin alta pendiente. Al liberar respondió 200 en modo verificar. En `mfa.ts:94` hubo cero borrados sin sesión y uno con sesión. Se comprobó en la base cuál sobrevivió. Los espías de consulta delegan en el cliente real y limpian y restauran su historial en finally.
- Stryker queda fuera según `web/stryker.config.json:14-20` y la regla 8g. El contraste de supervivientes de REINSCRIPCION por código y línea en ambas fuentes corresponde al coordinador. No se cuenta ningún tiempo agotado ni se asigna puntuación histórica.
- No se tocaron fuentes, permisos, configuración, migraciones ni servicios. No se abrió ni imprimió el archivo local de variables. No hubo instalaciones, llamadas externas ni operaciones de integración.

## Órdenes ejecutadas

Desde la raíz con `export TMPDIR="$PWD/tmp_codex"`. Las salidas extensas se redirigieron a `tmp_codex/salidas/<nombre>.txt`. Para los procesos de verificación se usaron `NEXT_TELEMETRY_DISABLED=1`, `npm_config_offline=true` y `timeout -k 5s 280s env`. Se agrupan las consultas repetidas del mismo tipo.

| Orden o tanda | rc | Resultado |
| --- | ---: | --- |
| `pwd`, `git status -sb`, `git rev-parse --short HEAD`, `date -u`, `ls -la tmp_codex`, `mkdir -p tmp_codex/salidas` | 0 | Base y worktree comprobados, sin cambios iniciales. |
| `rg`, `head`, `sed`, `wc -l`, `cat`, `tail` y `grep` sobre reglas, índice, memoria, skills, guía de Next, Vitest, plan, diseño, D7/D22/D33/D35, trampas, revisión, código, migraciones, pruebas y configuración | 0 | Consultas locales y extractos en salidas. |
| `rg -i 'G-MFA-MULTI\|varios despachos' docs/` | 0 | Antecedentes y controles pendientes. |
| En el principal, `pjm search "segundo factor"` y `pjm search "G-MFA-MULTI"` | 0 y 0 | Consulta de los eventos citados, sin escrituras. |
| `command -v`, `which node`, `node -v`, `ls`, `stat`, `node herramientas/pesado.mjs estado` | 0 | Node 24.22.2, herramientas y cola local. |
| Filtros de nombres de variables PG/WEB/DATABASE, de Prettier en raíz y de configuración Prettier | 1 | Sin coincidencias. Prettier está instalado en web. Al inicio aún no existía web/.cache. |
| Consulta auxiliar `ps -p 71689 -o etime,comm` dentro de una tanda de diagnóstico | 0 de la tanda | El entorno no permitió ps. Su rc individual no se capturó. Se comprobó la cola con pesado y los registros. |
| `test -f docs/evidencia/2026-12-14-recuperacion-varios-despachos.md`, después `test -s` con la misma ruta antes de redactar | 1 y 1 | Rojo de la guía ausente. |
| Ediciones con `apply_patch`, `cat`, `python3` y `node --input-type=module` con Prettier local para los bloques nuevos | 0 | Solo los archivos permitidos y salidas temporales. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-recuperacion.test.ts pruebas/cuenta-mfa.test.ts pruebas/cuenta-invitaciones.test.ts` | 0 en las tres | base 72/72, focal1 93/93, focal final 95/95 en 3 archivos, 27,00 s. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa.test.ts` | 0 | mfa 31/31. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-recuperacion.test.ts` | 0 | multi 54/54 en la tanda parcial. |
| `pnpm -C web typecheck` | 0 y 0 | tipos1 y tipos, sin diagnósticos. |
| `pnpm -C web lint` | 0 y 0 | lint1 y lint, sin avisos ni errores. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | suite 619/619, 54 archivos en 88,69 s. |
| `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0 | Next.js 16.5.1, compilación correcta y 25/25 páginas estáticas generadas. |
| `docker exec n8njuridico-db-1 psql -X -U chat -d web -Atc "select nspname from pg_namespace where nspname ~ '^web_prueba_[0-9a-f]{24}$' order by 1"` | 0 en los tres | Censos antes, intermedio y final de 52 nombres cada uno. |
| `cmp tmp_codex/salidas/esquemas-{antes,intermedio}.txt` y `cmp tmp_codex/salidas/esquemas-{antes,fin}.txt` | 0 y 0 | Mismos nombres byte a byte. El afterAll de cada archivo invoca la limpieza de su esquema aleatorio de aislamiento.ts. Sin borrado manual ni intervención en otros esquemas. |
| `find web/.cache/almacenes -mindepth 1 -maxdepth 1 -name 'web_prueba_*' -type d` y `wc -l` | 0 | Cero directorios de prueba restantes en el worktree. |
| `test -s docs/evidencia/2026-12-14-recuperacion-varios-despachos.md` y comprobación con `python3` de rutas y líneas enlazadas | 0 | Guía escrita. Se cotejaron los casos con los resultados y se ajustaron los enlaces. 28 referencias locales válidas. |
| `git diff --stat`, `git diff --numstat`, `git diff --check`, `git diff --cached --stat`, `git status --short` y verificación final con `python3` | 0 | Solo dos archivos de pruebas modificados y la guía nueva en Git. Recibo en tmp_codex, sin cambios en el índice ni commit. |

Siguiente paso: el coordinador audita las pruebas y la guía y contrasta por separado los supervivientes de REINSCRIPCION en ambas fuentes.
