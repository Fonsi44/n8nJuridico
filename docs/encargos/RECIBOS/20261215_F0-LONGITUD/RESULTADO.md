# F0-LONGITUD · #0190

## Skills usadas

- `superpowers:test-driven-development` para escribir los casos primero, reproducir el fallo por `reconcile` con el almacén real y aplicar después la guarda mínima.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la guarda sin marca, Postgres efímero, la verificación de producto y el recuento de mutantes.

## Bloqueado

Ninguno. Se completaron las comprobaciones solicitadas y se superó el umbral de mutación.

## Cambiado

- `src/llm/budget.ts` valida sin coerción la única lectura de `length` tras `Array.isArray` y antes de proyectar cargos. Acepta enteros de 0 a 2³²−1 y conserva el error existente.
- `tests/llm/reserva.test.ts` añade 40 pruebas parametrizadas de rechazo en las dos vías, 20 de ellas con Postgres, y 6 controles de longitud válida, lectura alternante y proyección en el límite superior.

## Encontrado

- En rojo, el Proxy con un cargo de 45 micros y longitud NaN pasó `Array.isArray`. `reconcile` retiró la reserva de 60 micros, conservó la ajena de 20, dejó vacía la tabla de cargos y avisó con 0n. El fallo ocurrió en la comparación del estado SQL y los avisos antes de cambiar el producto.
- En verde, cada rechazo mantuvo las dos identidades exactas y dejó intactos cargos y avisos. Con la misma identidad y longitud corregida, la liquidación retiró solo la reserva de 60, asentó una única fila de 45 micros y avisó una vez con 45n. Una repetición recibió «Reserva ausente».
- El centinela del índice cero permite probar 2³²−1 sin construir ni recorrer una colección de ese tamaño. La frontera SQL de prueba verifica lectura única, ausencia de coerción y de acceso por índice en los rechazos, y ausencia de sentencia de liquidación.
- El antecedente `regla-reservas.md` se leyó desde el repositorio principal porque faltaba en este worktree. Para recuperar las dependencias se copiaron las ya instaladas en `../f0-cuerpo`, tras comprobar que manifiesto y lockfile coincidían. La instalación sin red falló por un tarball ausente y la instalación que intentó acceder al registro encontró una denegación del entorno.
- Se usó el modo directo existente de `pesado.mjs` tras cancelar una espera de admisión sin ejecutar Vitest. Los comandos siguieron limitados por `timeout` y usaron dos procesos para Vitest y tres para Stryker.

## Órdenes ejecutadas

Las salidas están en `tmp_codex/salidas/`. Después del primer intento del rojo se aplicó `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` y `PNPM_CONFIG_OFFLINE=true`. Se usaron `TMPDIR="$PWD/tmp_codex"`, `GITHUB_ACTIONS=false` y `N8N_LIVE=0`. La guarda de ausencia de los dos `.env.local`, incluidos enlaces, dio 0 en las tandas. El envoltorio asignó una base temporal propia en `127.0.0.1:5433`.

- Lecturas de `AGENTS.md`, `docs/README.md`, regla de reservas, guía de Vitest instalada, código y configuración mediante context-mode. Consultas `pjm brief`, `pjm search '0190'` y `pjm precheck` de ambos archivos desde el repositorio principal. Estas consultas y comparaciones de manifiesto y lockfile dieron 0 y duraron menos de 1 s por consulta.
- `timeout -k 8 270 pnpm install --offline --frozen-lockfile --store-dir /Users/fonsi/Library/pnpm/store` dio 1 en menos de 1 s por tarball ausente.
- `timeout -k 8 270 pnpm install --frozen-lockfile --store-dir "$PWD/tmp_codex/pnpm-store"` se canceló tras denegaciones de red. La cancelación de la herramienta no devolvió código ni duración.
- `timeout -k 3 65 cp -cRP ../f0-cuerpo/node_modules ./node_modules` dio 0 en 8 s. La misma copia se repitió después de la reinstalación automática de pnpm y dio 0 en 10 s.
- El primer intento del rojo mediante el envoltorio dio 1 en 74 s por la reinstalación automática de pnpm. La repetición con esa reinstalación desactivada dio 143 en 34 s al cancelar la espera de admisión. El tercer intento llegó a ejecutar el caso.
- Rojo real con el filtro de NaN por `reconcile`. Una fallida y 102 omitidas. La reserva de 60 micros desapareció y se registró un aviso con 0n.
- Guarda con URL ficticia y sin `N8N_VERIFICAR`. Los 20 casos Postgres del filtro se omitieron. Los 83 casos restantes quedaron fuera del filtro.
- Verde de `reserva.test.ts`. 103 aprobadas, 0 fallos y 0 omitidas.
- `pnpm verificar --sin-mutantes`. Tipos, lint, cobertura y duplicados completados. 88 archivos y 2214 pruebas aprobadas, 3 omitidas y 0 fallos. Cobertura de `budget.ts` del 100 % en las cuatro métricas.

- Stryker ejecutó 815 pruebas iniciales y mutó únicamente `src/llm/budget.ts`. Resultado de 103 muertos sobre 106 puntuables (97,17 %), con 29 errores de compilación excluidos, 3 supervivientes en las líneas 146, 150 y 161, 0 sin cobertura y 0 tiempos agotados. Los 13 mutantes puntuables de la guarda nueva murieron.
- `git diff --check` y `git diff --cached --check` dieron 0. El árbol de cambios contiene los dos archivos autorizados.

Registro de las órdenes cronometradas con código, duración y etiqueta.

```text
0 10s copia2 timeout -k 3 65 cp -cRP ../f0-cuerpo/node_modules ./node_modules
143 34s rojo2 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts -t longitud de cargos en Postgres: reconcile rechaza NaN
1 6s rojo-pg timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts -t longitud de cargos en Postgres: reconcile rechaza NaN
0 1s guarda timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/reserva.test.ts -t longitud de cargos en Postgres
0 27s verde-pg timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts
0 71s verificar timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
0 128s mutar timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
0 0s recuento node tmp_codex/contar-mutantes.cjs reports/mutation/mutation.json
0 0s diff git diff --check
0 0s diff-indice git diff --cached --check
```

Siguiente paso: auditar e integrar el encargo desde coordinación.
