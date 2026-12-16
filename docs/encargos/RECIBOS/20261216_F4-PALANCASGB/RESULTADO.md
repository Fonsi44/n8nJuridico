# F4-PALANCASGB · Recibo final

## Skills usadas

- superpowers:test-driven-development para reproducir los dos P2 con el pipeline y el limitador reales antes de corregirlos.
- superpowers:verification-before-completion para volver a probar la fuente final, revisar los cambios y contrastar el inventario.
- cierre-de-sesion del repositorio en su modalidad Codex (este recibo). encargo-codex e integrar-encargo corresponden al coordinador.

## Bloqueado

Sin bloqueos pendientes. La CLI accedió a Docker y el verificador creó bases temporales en 127.0.0.1:5433. No se usó la base del proyecto.

## Cambiado

- eval/plan-congelado.ts guarda por transporte la causa del rechazo posterior al plan, propaga el error original y cierra antes de guardar una traza inválida.
- tests/eval/plan-congelado.test.ts añade cinco regresiones de suplantación en drafting y reentrada en guardar sin reloj.
- tmp_codex/RESULTADO.md recoge decisiones, incidencias y comprobaciones.

## Encontrado

- Con G en el índice, el error lanzado por emitir resolvía como abstención en control y artículo. El contador también se podía simular desde drafting. Ahora solo el rechazo directo del limitador acredita la causa. Para búsqueda también se exige la clase etapa_parcial.
- La segunda posición resolvía tanto al entrar en guardar como mientras se esperaba su promesa. Ahora se liberan las respuestas antes de ceder control. La primera abstención solo se devuelve con rechazo de contador observado, conservando el guardado único y sin acreditar control ni par. Las rutas válidas vuelven a comprobar la vigencia.
- Se conservaron los positivos de 95.001, contador rechazado, las pruebas de orden y el resto de G. Sin datos reales, medición, gasto, proveedor externo, advisor de Anthropic ni interpretación de resultados de recuperación. D32 queda para la revisión independiente de coordinación.
- El worktree no traía node_modules. Se comprobó igualdad de pnpm-lock.yaml y se copiaron dependencias locales del repo principal. El pnpm automático intentó reinstalar, falló por DNS y se restauró la copia. Desde entonces se desactivó esa comprobación automática y se impuso modo offline. La cola de pesado usa tmp_codex por EPERM en la predeterminada.

## Órdenes ejecutadas

Preparación, consultas y diagnósticos agrupados con context-mode y CLI. Lecturas de AGENTS.md, docs/README.md, método de evaluación, D32, plan 5, mesa, REVISION, skills, guía Vitest, fuente y pruebas, rc 0. pjm precheck eval/plan-congelado.ts desde el principal, rc 0 sin avisos. Los sondeos de rutas sin instalar, filtros sin coincidencias, socket Docker predeterminado ausente y ps restringido dieron rc 1. cmp de los dos lockfiles, rc 0. docker version, docker-compose ps db y pg_isready en 127.0.0.1:5433, rc 0. Sin cambios de rama ni del índice.

```sh
export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 pnpm install --offline --frozen-lockfile --ignore-scripts
timeout -k 8 280 rsync -a --exclude=.cache --exclude=.pnpm-store /Users/fonsi/Documents/n8nJuridico/node_modules/ node_modules/
export pnpm_config_verify_deps_before_run=false pnpm_config_offline=true N8N_PESADO_DIR="$TMPDIR/pesado"
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/eval/plan-congelado.test.ts tests/eval/par-articulo.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm typecheck
export N8N_PESADO_DIR="$TMPDIR/cola"
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/plan-congelado.ts
git diff --check
git diff --cached --check
```

- Exportaciones y comprobación de ausencia de .env.local, rc 0. Instalación offline rc 1 (0 s), rsync rc 0 (30 s y 14 s).
- Focal antes de los ajustes de pnpm y cola, rc 1 (73 s y 0 s). Primer rojo rc 1 (3 s), se separaron las aserciones concurrentes para evitar que finally tapara el éxito de la segunda llamada. Rojo rc 1 (2 s, 4 fallos). Rojo definitivo rc 1 (2 s, 5 promesas resueltas que debían rechazarse, 100 pruebas verdes).
- Focal verde rc 0 (2 s). Tras llamar a fallar directamente ante el falso corte, focal final rc 0 (70 s con cola, 1,59 s en Vitest), 105/105 en dos archivos. Typecheck rc 0 (5 s). Ambos git diff --check rc 0.
- Verificación desde context-mode rc 1 (2 s, socket). Registros en tmp_codex/salidas/.

- La misma verificación por CLI con cola predeterminada agotó los 280 s en cola, rc 124, sin iniciar typecheck. La repetición por CLI con N8N_PESADO_DIR en tmp_codex/cola terminó con rc 0 (18 s). Se redirigieron los registros a tmp_codex/salidas/ y se resumieron con context-mode.
- pnpm verificar --sin-mutantes completó tsc, ESLint sin avisos, cobertura y jscpd. Vitest tardó 10,77 s, 91 archivos, 2.401 pruebas verdes y 4 omitidas de 2.405. El resumen no identifica las cuatro por nombre. Sin tests live. Cobertura de plan-congelado.ts del 100 % en sentencias, funciones y líneas, 98,85 % en ramas (línea 134). Los dos duplicados detectados por jscpd quedan fuera de los archivos del encargo.
- Se guardó el recibo parcial antes de mutar. Mutación completa por CLI con cola local, rc 0 en 105 s, 66 pruebas iniciales, una sola fuente. No se necesitaron tramos. De 369 mutantes, 168 eliminados, 23 supervivientes, 0 sin cobertura, 0 por tiempo, 153 errores de compilación y 25 de ejecución excluidos por Stryker. Puntuación 168/191 = 87,96 %, umbral 85 %. Ningún agotado se contó como muerto.
- Inventario independiente mediante timeout 40 node --input-type=module con Instrumenter de la instalación local sobre eval/plan-congelado.ts. Primer intento rc 1 por omitir mutate, segundo con mutate=true rc 0 (<1 s). Cotejo con python3 mediante Counter contra reports/mutation/mutation.json, rc 0 (<1 s). Fuente idéntica en disco, inventario e informe. Se normalizaron líneas y columnas a base uno tanto al inicio como al final y se compararon operador, reemplazo y multiplicidad. Coinciden 369/369, 43 multilínea, 0 ausentes y 0 sobrantes.
- Límites de la mutación. Entre los supervivientes están sustituir por verdadero la comparación de clase de la línea 136 o la comprobación del sitio devuelto en la 213. El limitador real siempre emite etapa_parcial en ese corte y el pipeline real conserva el sitio del contador. Se mantuvieron esas defensas y no se falsificaron dichos componentes para mejorar el porcentaje.
- Revisión final con git diff --check y git diff --cached --check, ambos rc 0 (<1 s). git status --short, rc 0, solo los dos archivos de G en AM. Recibo en tmp_codex, sin commit.

Siguiente paso: auditoría independiente del coordinador sobre el acumulado G y estas correcciones.
