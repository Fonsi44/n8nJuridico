# T27-ADVISOR · Reapertura 4

## Skills usadas

- `superpowers:using-superpowers` para identificar las skills del encargo.
- `superpowers:systematic-debugging` y `superpowers:test-driven-development` para reproducir el fallo del listado de worktrees y el de `sed -i ''` en la copia sin Git antes de corregirlos.
- `superpowers:verification-before-completion` para volver a ejecutar la suite en el worktree, en la copia aislada y con `GIT_DIR=/nonexistent`.
- `cierre-de-sesion` para dejar el recibo y revisar el alcance del diff. Las reglas del encargo reservan las operaciones de integración al coordinador.

## Bloqueado

- La suite literal con `GIT_DIR=/nonexistent` queda en 131/136. Los cinco fallos restantes son de `herramientas/lib/frontera.test.mjs`, fuera de los archivos autorizados. Su fixture hereda `GIT_DIR` en `git init` y recibe `/nonexistent: Operation not permitted`. Los 43 tests del advisor pasan con esa variable.
- La sonda `verificar.mjs push` salió 1 al exigir un árbol limpio: «hay cambios sin comitear; prepara un árbol limpio antes del push». La comprobación posterior al commit queda pendiente del coordinador.
- `pnpm verificar` arranca Postgres con Docker Compose, que puede descargar una imagen. Se omitió esa puerta del encargo inicial por la restricción de red. La comprobación de esta reapertura se ejecutó en una copia de archivos sin metadatos Git y con el descubrimiento de repositorios superiores deshabilitado.

## Cambiado

- `herramientas/lib/advisor.test.mjs` — inyecta el listado de worktrees para las rutas absolutas y aísla los repositorios temporales de las variables de Git del proceso padre.
- `herramientas/lib/normas.mjs` — descarta argumentos vacíos al buscar rutas de escritura en Bash.
- `tmp_codex/RESULTADO.md` — registra la reproducción, las comprobaciones y los pendientes.
- `tmp_codex/salidas/t27-*.txt` — guarda las salidas de las comprobaciones.

## Encontrado

- Los cuatro tests de rutas absolutas pedían al Git del checkout el listado real de worktrees. La salida inyectada usa una raíz hermana ficticia para seguir comprobando la normalización de rutas de otro worktree.
- En la copia sin Git, el sufijo vacío de `sed -i ''` se resolvía como la raíz del proyecto y disparaba una consulta a Git antes de examinar `eval/PRERREGISTRO.md`. El test existente cubre la regresión.
- Vigencia D32: los tests cubren texto del usuario, notificación, línea corrupta, feedback interno de Stop y resultados Bash vinculados por `tool_use_id`. La prueba de transcripción ausente conserva el aviso.
- Decisiones D32: los tests cubren eval, lanzamiento, detección de índice y preparación de commits, escrituras Bash y las rutas absolutas de Edit, Write, MultiEdit y NotebookEdit.
- Fallos D32: los tests cubren el tercer fallo y el reinicio por consulta, la separación por sesión y clave, `cd` inicial y el `grep` final. La matriz comprueba las seis acciones bloqueadas y las herramientas de lectura, parada y consulta permitidas.
- Emergencia D32: los tests cubren el modo aviso y las escrituras detectables contra el archivo o su carpeta.
- Los cambios de reaperturas anteriores permanecen en el índice. El arreglo de esta reapertura está en el árbol de trabajo.

## Órdenes ejecutadas

| Orden | rc | Salida resumida |
|---|---:|---|
| Lectura de reglas, páginas y skills. `pjm brief`, `pjm search 'D32 advisor'`, `pjm precheck herramientas/lib/advisor.test.mjs` desde el repo principal | 0 | Sin coincidencias para la búsqueda ni alertas del precheck |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` antes del arreglo | 1 | 136 tests, 124 pasan, 12 fallan. `fatal: not a git repository: '/nonexistent'` en las cuatro pruebas de rutas absolutas. Registro `t27-sin-git-rojo.txt` |
| `node --test herramientas/lib/advisor.test.mjs` en copia sin .git y con `GIT_CEILING_DIRECTORIES`, antes de corregir `sed` | 1 | 43 tests, 42 pasan, falla `D32 protege la escritura Bash: sed -i '' 's/a/b/' eval/PRERREGISTRO.md`. Registro `t27-copia-rojo.txt` |
| `node --test herramientas/lib/*.test.mjs` | 0 | 136 pasan, 0 fallan. Registro `t27-normal.txt` |
| `node --test herramientas/lib/*.test.mjs` en copia sin .git y con `GIT_CEILING_DIRECTORIES` | 0 | 136 pasan, 0 fallan. Registro `t27-copia-verde.txt` |
| `GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs` | 0 | 43 pasan, 0 fallan. Registro `t27-advisor-invalido.txt` |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` después del arreglo | 1 | 136 tests, 131 pasan, 5 fallan en `frontera.test.mjs` al ejecutar `git init`. Registro `t27-invalido.txt` |
| `pnpm typecheck` | 0 | `tsc --noEmit`. Registro `t27-typecheck.txt` |
| `pnpm lint` | 0 | `eslint --max-warnings 0`. Registro `t27-lint.txt` |
| `node herramientas/saber.mjs lint` | 0 | `ok: 12 páginas`. Avisos de topes 40/40 en CLAUDE.md y 30/30 en DECISIONES.md. Registro `t27-saber.txt` |
| Sonda JSON con transcripción de prueba por stdin de `node herramientas/gancho.mjs herramienta` | 0 | `permissionDecision: deny`, «D32: consulta antes al advisor». Registro `t27-sonda.txt` |
| `printf 'refs/heads/main %s refs/heads/main 0000000000000000000000000000000000000000\n' "$(git rev-parse HEAD)" \| node herramientas/verificar.mjs push` | 1 | `verificar: hay cambios sin comitear; prepara un árbol limpio antes del push`. Registro `t27-push.txt` |
| `git diff --check`, `git diff --cached --check`, `git status --short` | 0 | Sin errores de diff. Solo rutas autorizadas |

Siguiente paso: el coordinador puede auditar y comitear el arreglo, ejecutar el pre-push sobre ese commit y decidir si amplía el alcance a `frontera.test.mjs`.
