# F0-ENTRADAB · Pruebas POST

## Skills usadas

- superpowers:test-driven-development para reproducir los dos fallos sobre el acumulado antes de editar y repetir el mismo filtro tras el cambio.
- superpowers:verification-before-completion para contrastar las dos ramas, revisar los recuentos de Vitest y Stryker y comprobar ambos diffs.

## Bloqueado

Nada pendiente. Se resolvieron los fallos de instalación y de permisos de la cola antes del rojo válido.

## Cambiado

- `tests/server/chat-route.test.ts:65` exige URL no vacía y `N8N_VERIFICAR === '1'` en el registro de los dos POST. Vitest omite ambos antes de inicializar la fixture `pool`. Se conservan los dos modelos y todas las aserciones.

## Encontrado

- Con la URL ficticia y sin marca, los dos casos del índice intentaban abrir la conexión y fallaban con ECONNREFUSED en 127.0.0.1:1. Tras el cambio, el informe detallado identifica como omitidos a claude-haiku-5-5 y claude-sonnet-5-5. El tercer caso queda fuera del filtro. Con el Postgres efímero del envoltorio pasaron ambos.
- El índice conserva los cuatro archivos del acumulado. La corrección queda en el árbol de trabajo, sin preparar ni confirmar.
- Faltaban dependencias. El registro npm rechazó la conexión y el almacén local estaba incompleto. Tras comprobar la igualdad de los lockfiles, copié las dependencias instaladas del principal al node_modules ignorado del worktree. pnpm volvió a intentar instalar con npm_config, así que repetí la copia y usé pnpm_config. La cola predeterminada dio EPERM y usé la cola de tmp_codex. No se modificaron manifiestos ni el lockfile.
- Mutación calculada sobre mutantes ejecutables. En route.ts murieron 5 de 5 (100 %), con 7 errores de compilación. En provider.ts murieron 107 de 114 (93,86 %), sobrevivieron 7 y hubo 52 errores de compilación. En ambas fuentes hubo 0 tiempos agotados y 0 sin cobertura. Los errores de compilación quedan fuera del cálculo.

## Órdenes ejecutadas

Duración de pared en segundos enteros. Evidencias en `tmp_codex/salidas/entradab-*.txt` y los dos informes JSON de mutación. Consultas de lectura con context-mode para las instrucciones, guía de Vitest de Next, estado, dependencias, fixture, envoltorio y recuentos. El encargo no cita páginas de conocimiento.

```sh
# 0 · <1 s
mkdir -p tmp_codex/salidas
export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0
# 0 · <1 s, repetida antes de cada prueba
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3

# 1 · 74 s, fallo de descarga previo a Vitest
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat-route.test.ts -t 'POST cuenta antes de reservar'
# 1 · <1 s, ERR_PNPM_NO_OFFLINE_TARBALL
timeout -k 8 280 pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir=/Users/fonsi/Library/pnpm/store --package-import-method=copy
# 0 cada una · <1 s
pg_isready -h 127.0.0.1 -p 5433
cmp /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml pnpm-lock.yaml
# 0 · 28 s
timeout -k 8 280 rsync -a --exclude='/.cache' --exclude='/.vite*' --exclude='/.pnpm-workspace-state-v1.json' /Users/fonsi/Documents/n8nJuridico/node_modules/ node_modules/
# 1 · 74 s, reintento de instalación de pnpm
npm_config_verify_deps_before_run=false npm_config_fetch_retries=0 timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat-route.test.ts -t 'POST cuenta antes de reservar'
# 0 · <1 s
export pnpm_config_verify_deps_before_run=false pnpm_config_fetch_retries=0
# 0 · 15 s
timeout -k 8 280 rsync -a --exclude='/.cache' --exclude='/.vite*' --exclude='/.pnpm-workspace-state-v1.json' /Users/fonsi/Documents/n8nJuridico/node_modules/ node_modules/
# 1 · <1 s, EPERM en la cola
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat-route.test.ts -t 'POST cuenta antes de reservar'
# 0 · <1 s
export N8N_PESADO_DIR="$PWD/tmp_codex/cola"
# 1 · 2 s, rojo válido, 2 fallos ECONNREFUSED y 1 omitido
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat-route.test.ts -t 'POST cuenta antes de reservar'
# apply_patch en la línea 65, correcto
# 0 · 2 s, verde, 2 omitidos por condición y 1 por filtro
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat-route.test.ts -t 'POST cuenta antes de reservar'
# 0 · 9 s, 281 aprobados en 5 archivos, incluidos los 3 de chat-route
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat-route.test.ts tests/llm/provider.test.ts tests/server/deps.test.ts tests/server/limite-entrada.test.ts tests/salida/arquitectura.test.ts
# 0 · 14 s, 2016 aprobados y 3 omitidos en 88 archivos, 2 clones informados
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
# 0 · 16 s, 100 %
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate app/api/chat/route.ts
# 0 · <1 s
cp reports/mutation/mutation.json tmp_codex/salidas/entradab-ruta.json
# 0 · 125 s, 93,86 %
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/provider.ts
# 0 · <1 s
cp reports/mutation/mutation.json tmp_codex/salidas/entradab-proveedor.json
# 0 cada una · <1 s, sin incidencias
git diff --check
git diff --cached --check
# 0 · 1 s, 3 omitidos, ambos modelos identificados
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/server/chat-route.test.ts -t 'POST cuenta antes de reservar' --reporter=verbose
# 0 · 3 s, 2 aprobados y 1 omitido por filtro
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/server/chat-route.test.ts -t 'POST cuenta antes de reservar' --reporter=verbose
# 0 cada una · <1 s
git status --short
git diff --cached --stat
```

Siguiente paso: auditar la línea 65 junto con el acumulado e incluirla al integrar.
