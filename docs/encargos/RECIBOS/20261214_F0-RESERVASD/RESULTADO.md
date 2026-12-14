# F0-RESERVASD · #0168

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para reproducir los dos defectos en el acumulado, añadir regresiones en rojo y aplicar el cambio mínimo.
- superpowers:verification-before-completion para contrastar las salidas focal, general y de mutación y los dos diffs.
- cierre-de-sesion remite el cierre de Codex a este recibo. Encargo e integración corresponden al coordinador.

## Bloqueado

Nada pendiente. La primera invocación de pnpm intentó reinstalar dependencias y falló al acceder al registro. Comprobé con cmp que el lockfile coincidía con el principal y restauré node_modules mediante copia local. El primer intento de Stryker agotó el límite de la orden tras esperar en cola. El segundo terminó dentro del límite.

## Cambiado

- src/llm/budget.ts — reconcile comprueba completed antes de leer confirmedCharges una sola vez. settle valida esa misma referencia con Array.isArray antes de leer length en ambas vías.
- tests/llm/reserva.test.ts — reutilicé el doble SQL con suma de micros y añadí 12 casos de lectura, rechazo y reintento, incluidos cuatro con pruebaPg y esquema aislado.

## Encontrado

- El oráculo del acumulado mostró cinco discrepancias. settle enviaba [] para {} y { length: 0 }. reconcile leía dos veces la lista y podía perder los 45 micros. El rojo focal confirmó tres fallos de lectura doble y cuatro de aceptación de no listas.
- Ambas vías usan el mensaje de confirmación existente. Se conservan el recorrido por índice, el redondeo, la sentencia, el callback y las pruebas de [] con coste cero.
- Cada rechazo en Postgres conserva id, 60 micros y fecha exacta sin asientos ni avisos. El reintento de reconcile usa el getter alternante. Ambas vías asientan una fila de 45, notifican una vez 45n, retiran la reserva y permiten 55 pero deniegan 56 bajo tope 100.
- Mutación de budget.ts al 95,70 % (89/93). De 121 mutantes, 28 no compilaron, 89 murieron, 4 sobrevivieron en las líneas 143, 146, 147 y 158 de memoria y 0 agotaron tiempo. Ningún superviviente en la frontera modificada.
- La verificación general omitió 3 pruebas de trabajador-aislado.test.ts. Los dos duplicados informados quedan fuera de los archivos del encargo.
- Se mantuvo intacto el índice de F0-RESERVASC. Sin commit. No se consultaron APIs externas del producto.

## Órdenes ejecutadas

Salidas en tmp_codex/salidas/. Duraciones de pared redondeadas a segundos. Inspección con context-mode, lectura local de AGENTS.md, docs/README.md, guía Vitest de Next, skills, regla y oráculo de coordinación, código y configuración, git status y git diff --stat (0, menos de 1 s por consulta). Ediciones de pruebas y parche de producto correctos (0, menos de 1 s cada uno).

Entorno de las comprobaciones

```sh
export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
# Tras restaurar dependencias
export N8N_PESADO_DIR="$PWD/tmp_codex/pesado" PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm_config_verify_deps_before_run=false
```

Guarda de entorno 0 en todas las tandas, menos de 1 s. Postgres temporal del envoltorio en 127.0.0.1:5433.

- `node --import tsx tmp_codex/mesa/coordinador/frontera-reservas.cjs` en rojo, 1, menos de 1 s, 5 discrepancias. En verde, 0, menos de 1 s, ninguna discrepancia.
- `cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml` dio 0 en menos de 1 s.
- Registro de ejecuciones con códigos y duraciones

```text
rojo rc=1 77s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
d-copia rc=0 31s timeout -k 8 280 cp -RP /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
d-rojo rc=1 10s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
d-verde rc=0 10s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
d-oraculo rc=0 0s node --import tsx tmp_codex/mesa/coordinador/frontera-reservas.cjs
d-verificar rc=0 32s timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
d-mutar rc=124 280s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
d-mutar2 rc=0 142s timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
git diff --check                         rc=0 <1s (antes y después del segundo intento de mutación)
git diff --cached --check                rc=0 <1s (ambas veces)
Lectura con node de reports/mutation/mutation.json  rc=0 <1s
```

- rojo corresponde al fallo de descarga previo a Vitest. d-rojo dio 7 fallos esperados y 161 aciertos en 3 archivos.
- d-verde dio 168/168 en 3 archivos (57 reserva, 5 budget y 106 provider).
- d-verificar pasó tipos, lint, cobertura y duplicados. 87 archivos, 2047 aprobadas y 3 omitidas de 2050. budget.ts obtuvo 100 % en las cuatro métricas.
- d-mutar quedó en 55/121 al vencer el límite externo. Solo cuenta d-mutar2, que superó el umbral del 85 % sin tiempos agotados.

Siguiente paso: auditar el cambio sobre el índice de F0-RESERVASC y registrar el cierre de #0168.
