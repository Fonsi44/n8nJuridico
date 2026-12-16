# D2-LEXNET-CONFIG · Parte E

## Skills usadas

- `superpowers:test-driven-development` para comprobar las dos raíces y el alias exacto antes y después del cambio.
- `superpowers:verification-before-completion` para ejecutar los controles de E y cotejar el alcance del diff.

## Bloqueado

- Ningún control de E pendiente. La validación integrada corresponde a coordinación en el árbol conjunto de C y E.

## Cambiado

- `web/next.config.ts` importa `resolve` de `node:path`, calcula una vez `resolve(process.cwd(), "..")` y comparte la raíz entre Turbopack y Output File Tracing.
- `web/tsconfig.json` añade el alias exacto `"zod": ["./node_modules/zod"]` junto a `@/*`.

## Encontrado

- El control ejecutado desde `web` falló antes del cambio por las dos raíces limitadas a `web` y la ausencia del alias exacto. Pasó tras el cambio. Este control inspeccionó la configuración y no añadió una ruta ni un consumidor.
- En el rojo previo de coordinación, en `7957849`, `createRequire` resolvió Zod desde `web` y devolvió `MODULE_NOT_FOUND` desde `src/plazos/calculo.ts`. TypeScript dio `TS2307`. El alias y la raíz de Turbopack corrigieron tipos y Vitest, y la compilación requirió también ampliar la raíz del trazado. La sonda retirada obtuvo 114 referencias existentes y ambos estados en servidor, sin coincidencias en estáticos. Esos resultados proceden de coordinación.
- El registro de paquetes falló por DNS. Para verificar E se copió al worktree la instalación de `web` del repo principal tras cotejar `web/package.json` y `web/pnpm-lock.yaml` byte a byte. Se desactivó la reinstalación automática de pnpm para ejecutar los scripts con esa copia. La raíz del worktree quedó sin `node_modules`.
- Docker y el directorio de la cola compartida devolvieron errores de permisos. Se utilizó `pesado.mjs` con una cola en `tmp_codex` y un Postgres 17 temporal del worktree. El primer intento apuntó a la base y rol `postgres` y el producto los rechazó. El reintento con base y rol `web` propios del clúster temporal pasó. Quedaron cero esquemas de prueba y se detuvo el servidor.
- E solo contiene configuración y carece de fuente de producto para mutar. El build de E verifica la aplicación aislada. El POST de expedientes con el consumidor de C en `web/lib/agenda/lexnet.ts` sigue pendiente de comprobación en el lote.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
|---|---:|---|
| `cd web && node --input-type=module` con aserciones de configuración, antes del cambio | 1 | Ambas raíces limitadas a `web` y alias exacto de Zod ausente. |
| `cd web && node --input-type=module` con las mismas aserciones, después del cambio | 0 | Ambas raíces en el padre de `web` y alias exacto presente. |
| `pnpm -C web install --frozen-lockfile --ignore-scripts` con almacén en `tmp_codex` | 1 | Falló la resolución DNS del registro. |
| `cmp -s` para el manifiesto y lockfile de `web` y `cp -cRp` para la instalación copiada | 0 | Dos coincidencias y copia completada. |
| `pnpm -C web typecheck` con reinstalación automática inicial | 1 | Falló la resolución DNS del registro. |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent …` | 1 | Permiso denegado en la conexión a Docker. |
| Binarios de Vitest y Next a través de `pesado.mjs` con cola compartida | 1, 1 | Permiso denegado al crear los ficheros de la cola. |
| `cd web && ./node_modules/.bin/tsc --noEmit` y `./node_modules/.bin/eslint . --max-warnings 0` | 0, 0 | Controles directos con las dependencias copiadas. |
| `initdb`, `pg_ctl start` y `psql` para crear el rol y la base `web` | 0, 0, 0 | Postgres 17 temporal inicializado y disponible. |
| `pnpm -C web typecheck` | 0 | TypeScript sin errores. |
| `pnpm -C web lint` | 0 | ESLint sin avisos ni errores. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm -C web test` | 1 → 0 | Rechazo inicial del rol y base `postgres`. Con rol y base `web`, 67 archivos y 890 pruebas aprobados en 43,79 s. |
| `node herramientas/pesado.mjs ejecutar --max-min 4 -- pnpm -C web build` | 0 | Compilación, TypeScript y generación de 27 páginas estáticas completados. |
| `psql` para contar esquemas de prueba y `pg_ctl stop` | 0, 0 | Cero esquemas residuales y Postgres detenido. |
| `git diff --check` y `git status --short` | 0, 0 | Diff limpio y solo las dos configuraciones versionadas modificadas. |

Las órdenes finales de pnpm se ejecutaron con `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. La cola local se seleccionó con `N8N_PESADO_DIR`. Las salidas se guardaron en `tmp_codex/salidas/`.

Siguiente paso: coordinación debe reunir C y E con solo dependencias de web y Postgres real, probar la propuesta sintética y la abstención en el POST de expedientes, medir la mutación por fuente de C y verificar el build y la traza de la ruta real sin referencias ausentes ni cálculo en cliente.
