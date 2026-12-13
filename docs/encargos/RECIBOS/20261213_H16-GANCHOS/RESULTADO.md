# H16-GANCHOS · Base 138b71d

## Skills usadas

- superpowers:systematic-debugging para rastrear Stop, el origen de cada resultado en la transcripción y la persistencia de ids.
- superpowers:test-driven-development para los rojos previos, la implementación y las regresiones adicionales.
- superpowers:verification-before-completion para repetir las suites, cotejar la copia y comprobar alcance y documentación.
- Las tres skills del repo reservan encargar, integrar y cerrar sesión al coordinador. Codex entrega este recibo.

## Bloqueado

Sin bloqueo funcional. El worktree carecía de node_modules. Para evitar instalar dependencias en la raíz, ejecuté las suites y la verificación de producto en una copia dentro de tmp_codex/salidas/verificacion, sin copiar .projectmem ni .git. Cotejé los 14 archivos cambiados con cmp. El lint de conocimiento corrió directamente en el worktree.

El intento de instalación offline falló. Al ejecutar la orden de aceptación, pnpm 12.8.1 reinstaló dependencias automáticamente y descargó paquetes de registry.npmjs.org. Hubo por tanto tráfico de red de instalación. pnpm eligió por sí mismo .pnpm-store en la raíz del worktree, que trasladé a tmp_codex/salidas para limpiar. No invoqué Anthropic, servicios de modelos ni APIs de negocio.

## Cambiado

- herramientas/lib/ganchos.mjs — Stop exige auditoría por tanda cerrada sin cubrir o por más de 50 pendientes, salvo integración.
- herramientas/lib/ganchos.test.mjs — silencio hasta 50, bloqueo desde 51, otros bloqueos y dictamen sin revisar.
- herramientas/lib/auditoria.mjs — lectura compartida de recibos, cobertura exacta, generación de Tandas y ruta del bloqueo común.
- herramientas/lib/auditoria.test.mjs — varias tandas, retirada, cierre parcial, verificación ausente, inexacta y contradictoria.
- herramientas/codex.mjs — auditar consulta el bloqueo y la tabla. Integrar crea el archivo en exclusiva y lo retira al salir.
- herramientas/lib/codex.test.mjs — CLI sobre repositorios desechables, PID durante la verificación, limpieza por éxito y fallos, negativa de auditar y Stop con recibos en disco.
- herramientas/lib/normas.mjs — identifica la orden de shell y distingue el destino de escritura de los datos en otros lenguajes.
- herramientas/lib/normas.test.mjs — mención textual, asignaciones, cambios de variable, Path, modos de lectura y escritura, copias en otra ruta.
- herramientas/lib/advisor.mjs — enlaza resultados y avisos de ctx_execute shell con su orden e identifica el último resumen.
- herramientas/lib/advisor.test.mjs — resultados directos y avisos, nombres simple y MCP, controles de lectura.
- herramientas/gancho.mjs — consulta tandas y bloqueo, y guarda las ids vistas junto a la última compactación.
- herramientas/lib/lecciones.test.mjs — dos compactaciones en una sesión y deduplicación entre ganchos.
- docs/conocimiento/paginas/ganchos.md — cierre por tandas, bloqueo y repetición de lecciones, 57 líneas y 6100 bytes.
- docs/conocimiento/paginas/gancho-advisor.md — destinos y caducidad por resultados, 50 líneas.

## Encontrado

- Stop usaba la ausencia de encargos como motivo para bloquear y emitía avisos aunque la tanda siguiera abierta. La tabla real en este checkout devuelve cero tandas cerradas sin cubrir. Las pruebas de cierre usan tablas sintéticas. Una tanda vacía no se da por cerrada. Los recibos anteriores sin declaración no acreditan tandas. Con techo superado y ninguna tanda cerrada se deja la línea Tandas: vacía.
- El PID se escribe en el directorio Git común para que lo vean los worktrees. Se respeta cualquier bloqueo existente sin mirar procesos. Una muerte forzosa sin posibilidad de ejecutar limpieza puede dejar el archivo. Se mantienen los bloqueos por documentación y lint.
- La regla anterior cruzaba cualquier ruta con cualquier escritura. Se conservan las órdenes críticas y el control del índice. El análisis reconoce literales, prefijos de raíz, asignaciones simples y receptores Path. No interpreta expresiones arbitrarias ni todos los lenguajes. No se modificó protegeDesactivacion ni advisor-off.
- A12-1 se reproducía porque el resultado se atribuía solo a Bash. Se usa el mismo extractor de orden de shell al exigir consulta y al caducarla. Las pruebas simulan los resultados, sin lanzar eval.
- H15 guardaba una lista de ids sin identificar el resumen. Se admite la lista anterior y se usa uuid, fecha o número de resumen. Sin transcripción legible se conserva el estado.
- No se hicieron operaciones de integración ni commits en este worktree. Los tests CLI crean historial y worktrees sintéticos dentro del temporal. El verificador local usa entornoPostgres, que valida 127.0.0.1:5433 y genera una base verif_* con retirada al salir. No se usó la base del proyecto ni se ejecutó Stryker.

## Órdenes ejecutadas

Salidas en tmp_codex/salidas. TMPDIR apuntó a tmp_codex de la raíz de cada ejecución. Órdenes largas limitadas con timeout. Se agrupan las lecturas repetidas.

- rc 0 — git status --short, git rev-parse --short HEAD, git diff --stat, git diff --check, wc -lc, consultas locales con rg, head, tail y sed sobre instrucciones, skills, documentación, recibo A12 y fuentes. pjm brief y pjm search "motivoCierre" desde el principal, sin coincidencias en la búsqueda.
- rc 0 — node -v (24.22.2), pnpm --version (12.8.1), docker info --format '{{.ServerVersion}}' (29.5.2). rc 1 — node -p "require.resolve('fast-check')" en la raíz sin dependencias. Las búsquedas de node_modules y guías Next locales dieron ausencia. Guía de estructura consultada en la instalación web del principal. El sandbox denegó ps en una comprobación auxiliar de la duración de la suite.
- rc 0 — edición con python3, cat y sed en archivos permitidos. Para el ciclo focal inicial, NODE_OPTIONS resolvió solo fast-check 4.11.0 del principal con registerHooks. Las suites finales usaron las dependencias de la copia sin ese ajuste.
- rc 1 → 0 — node --test --test-name-pattern='Stop guarda|D33 exige auditar|un dictamen|distingue el texto|D32 caduca al recibir|el aviso se comparte|tandas cerradas|auditar escribe|auditar respeta|integrar dos tarjetas — (éxito|falla verificar)' herramientas/lib/{advisor,auditoria,codex,ganchos,lecciones,normas}.test.mjs. rojo.txt y verde.txt, 12 fallos iniciales y 12 pases. Stop bloqueaba con un pendiente, Python daba true en vez de false, pnpm test conservaba la vigencia, faltaban Tandas y el bloqueo, y el aviso tras compactar era vacío.
- rc 1 — node --test --test-name-pattern='receptor de Path' herramientas/lib/normas.test.mjs. Path.open no se reconocía. rc 0 — node --test herramientas/lib/normas.test.mjs, 33/33 tras corregirlo.
- rc 1 — node --test --test-name-pattern='resuelve el destino|Stop lee|libera el bloqueo' herramientas/lib/{codex,normas}.test.mjs. Una copia en tmp_codex se confundía con la ruta protegida. rc 0 — node --test --test-name-pattern='resuelve el destino|Stop lee|libera el bloqueo|ctx_execute' herramientas/lib/{codex,normas}.test.mjs, 7/7.
- rc 0 — consulta local con node --input-type=module de tandasPendientes(".") → [].
- rc 1, 1, 0 — node herramientas/saber.mjs lint durante edición, primero 6552 y 6145 bytes frente al máximo de 6144, luego corregido.
- rc 0 — git ls-files -z -- ':!.projectmem' | rsync -a --from0 --files-from=- ./ "$s/verificacion/" con s="$TMPDIR/salidas". Repetido tras los ajustes. rc 1 — pnpm install --offline --frozen-lockfile --ignore-scripts --package-import-method=copy, ERR_PNPM_NO_OFFLINE_TARBALL. rc 0 — cmp de package.json y pnpm-lock.yaml con el principal y cp -cR de su node_modules a la copia. rc 0 — node --test herramientas/lib/*.test.mjs intermedio, 285/285, antes de ampliar regresiones.
- rc 0 — cmp de los 14 archivos tras verificar, mv de los almacenes temporales de pnpm y retirada con rm -rf de la copia desechable y sus almacenes. git status --porcelain --untracked-files=all cotejado con diff y git diff --check, rc 0. Solo los 14 archivos permitidos en el diff.

### Aceptación final

Las suites Node y pnpm corrieron en la copia sincronizada con TMPDIR="$PWD/tmp_codex" y N8N_PESADO_DIR="$PWD/tmp_codex/cola". Cada orden se limitó a 270 segundos. Sin GITHUB_ACTIONS.

```text
node --test herramientas/lib/*.test.mjs
rc 0   tests 289   pass 289   fail 0   cancelled 0   skipped 0   todo 0   duration_ms 52731.987709

GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs
rc 0   tests 289   pass 289   fail 0   cancelled 0   skipped 0   todo 0   duration_ms 52191.031375

node herramientas/saber.mjs lint
rc 0
aviso: CLAUDE.md: 40/40 pasa del 80 % del tope
aviso: docs/DECISIONES.md: 30/30 pasa del 80 % del tope
ok: 19 páginas

pnpm verificar --sin-mutantes
rc 0   tsc --noEmit y eslint --max-warnings 0
Test Files  57 passed (57)
Tests  1073 passed (1073)
All files | 99.7 | 98.25 | 99.71 | 99.95 |
jscpd  71 archivos, 1 clon TypeScript, 7 líneas (0.09 %), 0 clones JavaScript.
```

Salidas finales en tests.txt, sin-git.txt, saber.txt y verificar.txt.

Siguiente paso: el coordinador revisa el diff y decide la integración de H16-GANCHOS.
