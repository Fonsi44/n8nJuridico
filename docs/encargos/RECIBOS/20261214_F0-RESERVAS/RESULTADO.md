# F0-RESERVAS · #0168

## Skills usadas

- superpowers:test-driven-development para escribir las siete pruebas y registrar el rojo antes de editar budget.ts.
- superpowers:verification-before-completion para contrastar salidas, recuentos, omisiones y mutación.
- cierre-de-sesion en su modalidad Codex para el lint documental y este recibo. La integración corresponde al coordinador.

## Bloqueado

Ningún bloqueo pendiente para comprobar el encargo. Tres pruebas ajenas de trabajador-aislado se omiten por condiciones de plataforma y sandbox. Sin mediciones, llamadas reales al proveedor ni recuperación sobre datos reales. Queda pendiente cualquier política de caducidad automática.

## Cambiado

- src/llm/budget.ts — createPgSpendStore ofrece reconcile y comparte con settle una sentencia que elimina la identidad exacta, asienta los cargos y devuelve la suma solo si había reserva.
- tests/llm/reserva.test.ts — dos pools en esquema efímero, pérdida de conexión, saldos, identidad, confirmación, ausencia, concurrencia, avisos y reversión SQL.

## Encontrado

El worktree partía de 4629979. El antiguo INSERT no distinguía la ausencia del éxito sin cargos. Ahora el resultado procede del DELETE incluso con lista vacía. La ausencia o una discrepancia lanza Error('Reserva ausente') sin aviso ni asiento. El éxito notifica una vez la suma de los cargos redondeados, incluido 0n. El bloqueo de reserve, el bloqueo del proveedor al fallar settle y los presupuestos se conservan.

Con 60 de 100 retenidos, 45 acreditados dejan 55 disponibles y bloquean 56. Se asientan también los 110 completos y se bloquea 1. Confirmar cero deja disponibles 100. El error 22003 en el segundo asiento conserva la reserva y revierte ambos. En carrera solo gana una operación.

### Inventario y recuperación manual

Consulta de solo lectura por antigüedad, sin umbral. Conservar id, micros y at como texto de esta consulta, sin Date ni conversiones a número.

```sql
SELECT r.id::text AS id, r.micros::text AS micros,
       to_char(r.at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS at,
       now() - r.at AS antiguedad
FROM llm_spend_reservations AS r
ORDER BY r.at, r.id;
```

Antes de actuar, cotejar externamente la fila con la llamada terminada y la facturación íntegra. La API recibe la declaración del operador y no consulta al proveedor. Si hay dudas, dejar la reserva intacta. Usar una única alternativa con el pool del libro correspondiente y la fila exacta del inventario.

```ts
const store = createPgSpendStore(pool);
// cargosAcreditados contiene todos los cargos reales con provider, model, inTok, outTok y eur.
await store.reconcile(fila, { completed: true, confirmedCharges: cargosAcreditados });
```

Solo con confirmación expresa de coste cero, usar en su lugar
`await store.reconcile(fila, { completed: true, confirmedCharges: [] });`.
Si falta la reserva o se pierde la respuesta, volver a cotejar el inventario y los asientos. Nunca añadir cargos por separado ni deducir saldo libre de la edad.

### Evidencia

- Rojo previo a producción (rojo3) con 131 aciertos y 7 fallos. Seis por faltar reconcile y uno porque el segundo settle vacío resolvía. La carrera dejó además una promesa de settle sin esperar al faltar reconcile, con un timeout de conexión en el desmontaje.
- Verde focal con 138/138 en tres archivos, sin omisiones ni errores pendientes.
- Verificación completa sin mutantes con tipos, lint, 87 archivos, 2017 pruebas aprobadas y 3 omitidas de 2020. Cobertura de budget.ts al 100 % en las cuatro métricas. Dos clones en el análisis general (13 líneas, 0,11 %).
- Stryker solo sobre budget.ts completo, 694 pruebas iniciales, 115 mutantes instrumentados. 86 muertos, 0 por timeout, 5 supervivientes, 0 sin cobertura y 24 errores de compilación excluidos. 86/91 = 94,51 %. Sobreviven el texto del aviso de confirmación y cuatro booleanos del almacén en memoria. Sin tramos.
- Lint documental correcto en 27 páginas, avisos de topes CLAUDE.md (40/40) y docs/DECISIONES.md (30/30). Ambos diff --check limpios.

## Órdenes ejecutadas

Preparación y consultas agrupadas con context-mode, rc 0 por bloque, salvo ausencias indicadas. mkdir -p tmp_codex/salidas, pwd, git status --short, git rev-parse --short HEAD, lectura y filtrado con awk, grep, sed, head, tail, wc, find, ls y Node de AGENTS.md, docs/README.md, skills, guía Vitest de Next del proyecto principal, migraciones, fuentes, pruebas, envoltorio, configuración e informes. Consulta pjm search "0168" desde el principal. node -v y pnpm -v devolvieron v24.22.2 y 12.8.1. cmp de package.json y pnpm-lock.yaml con el principal dio rc 0 en ambos. Las consultas de node_modules y web/node_modules locales dieron ausencia inicial. Ediciones con apply_patch correctas. Duraciones individuales de inspección no instrumentadas.

Cada comprobación pasó primero el guard de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0. TMPDIR="$PWD/tmp_codex", GITHUB_ACTIONS=false y N8N_LIVE=0. Postgres temporal del envoltorio en 127.0.0.1:5433. Salidas en tmp_codex/salidas/<nombre>.txt.

Faltaba caché para la instalación offline. Copié las dependencias instaladas con el mismo lockfile. En el primer intento focal pnpm intentó reinstalar automáticamente desde npm y la red quedó bloqueada por EPERM. Repetí la copia con pnpm_config_verify_deps_before_run=false, pnpm_config_offline=true y equivalentes npm_config. El segundo intento falló por EPERM en la cola compartida. Desde rojo3 usé N8N_PESADO_DIR="$PWD/tmp_codex/pesado" y órdenes secuenciales.

```text
dependencias | rc 1 | 0 s | timeout -k 8 280 pnpm install --offline --frozen-lockfile --ignore-scripts
copia | rc 0 | 41 s | timeout -k 8 280 cp -RP /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojo | rc 1 | 83 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
copia2 | rc 0 | 36 s | timeout -k 8 280 cp -RP /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojo2 | rc 1 | 1 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
rojo3 | rc 1 | 11 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
verde | rc 0 | 11 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
verificar | rc 0 | 21 s | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
mutar | rc 0 | 114 s | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
lint-doc | rc 0 | 0 s | timeout -k 8 280 node herramientas/saber.mjs lint
diff | rc 0 | 0 s | git diff --check
indice | rc 0 | 0 s | git diff --cached --check
```

Siguiente paso: auditar e integrar los dos archivos y registrar #0168 con el coordinador.
