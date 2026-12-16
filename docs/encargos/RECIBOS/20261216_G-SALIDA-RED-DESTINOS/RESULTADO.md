# G-SALIDA-RED-DESTINOS

## Skills usadas

- `superpowers:test-driven-development` para el rojo de los contratos y el verde del recorrido completo.
- `superpowers:verification-before-completion` para cotejar pruebas, códigos de salida, fuentes e informes de mutación.
- Consulté la cabecera de `encargo-codex`. Reserva su uso al coordinador y excluye al ejecutor del encargo.

## Bloqueado

Nada pendiente del encargo. Los fallos iniciales de preparación y acceso al contenedor se resolvieron antes de verificar.

## Cambiado

- `src/salida/registro.ts` define las dos familias, deriva los tipos y valida y copia la selección.
- `src/salida/puerta.ts` acepta la selección como cuarto argumento y comprueba el destino antes del envío.
- `src/salida/proxy.ts` admite `permitidos` en las dependencias, exige el mapa histórico cuando falta y copia las rutas propias validadas.
- `src/salida/autorizaciones.ts` fija el esquema de marcas en el constructor con la selección del segundo argumento.
- `src/salida/conciliacion.ts` comparte el esquema de marca y fija el tercer argumento de ambas funciones antes de leer las fuentes.
- `tests/salida/puerta.test.ts` cubre el modo histórico, los subconjuntos, las selecciones inválidas y los límites de espera y concurrencia.
- `tests/salida/proxy.test.ts` prueba cada operación europea con un doble local, el mapa exacto, su tipo histórico, la copia, los bytes, el resultado y el coste.
- `tests/salida/autorizaciones.test.ts` comprueba el aislamiento de marcas, el consumo único y la copia de la selección.
- `tests/salida/conciliacion.test.ts` prueba el cambio de destino con idénticos datos y la mutación de permisos antes de resolver las fuentes.
- `tmp_codex/RESULTADO.md` recoge el resultado y las comprobaciones.

## Encontrado

- La omisión de la selección mantiene `anthropic` y `openai`. Usé listas de solo lectura y validación en ejecución para admitir subconjuntos dinámicos. Un mapa de una clave exige selección explícita. No se infieren permisos de las URLs.
- El registro rechaza una marca ajena antes de reservar su ID y el proxy descarta los destinos ajenos antes de pedir el consumo. Se conserva el contrato de consumo por ID. Si la petición cambia entre dos destinos permitidos, el cotejo posterior al consumo impide observarla y transportarla.
- Los identificadores europeos no habilitan un transporte. Las pruebas nuevas usan datos inventados y el doble del puerto existente. No añadí red, credenciales, persistencia ni reservas de gasto.
- Rojo previo al cambio de producto en `salidas/rojo3.txt`, con 9 fallos y 115 aciertos. Para `contador-ue` se reprodujeron «Mapa de destinos inválido», «Marca inválida» y «No se pudo conciliar el periodo».
- Verde sin Git en `salidas/verde.txt`, con 124 de 124 pruebas en 5 archivos. Verificación en `salidas/verificar2.txt`, con 90 archivos, 2344 pruebas superadas y 4 omitidas. Cobertura global del 99,68 % de sentencias y 98,64 % de ramas. jscpd señaló un clon ajeno a esta entrega entre `cache/migrate.ts` e `indice/cargar.ts`.
- El worktree carecía de dependencias. El lockfile coincidía con el principal. Tras fallar la instalación local y la reinstalación automática de pnpm, usé una copia local de sus dependencias y desactivé la reinstalación automática para estas órdenes. La cola y TMPDIR quedaron en `tmp_codex/`. El entorno de context-mode denegó el socket Docker. La CLI local sí alcanzó el contenedor en 127.0.0.1:5433 y el verificador gestionó bases temporales propias.

### Mutación por fuente

Cotejé el contenido de cada fuente con el JSON de Stryker tras cada tanda. Todas superan el 85 %. Hubo cero agotados y cero mutantes sin cobertura. Los errores de compilación quedan fuera del denominador.

| Fuente | Detectados | Supervivientes | No compilan | Puntuación |
| --- | ---: | ---: | ---: | ---: |
| registro.ts | 22 | 0 | 5 | 100 % |
| puerta.ts | 42 | 0 | 29 | 100 % |
| proxy.ts | 78 | 4 | 26 | 95,12 % |
| autorizaciones.ts | 20 | 0 | 13 | 100 % |
| conciliacion.ts | 59 | 0 | 25 | 100 % |

En `proxy.ts` sobrevivieron dos sustituciones de mensajes internos por cadenas vacías (líneas 37 y 41) y dos vaciados de bloques de captura (56 y 66). Los mensajes se ocultan al exterior. En ambas capturas la ausencia de retorno también impide acreditar la vigencia o el éxito. Las tablas de las dos tandas constan en `salidas/mutar1.txt` y `salidas/mutar2.txt`. El segundo informe JSON reemplaza al primero.

## Órdenes ejecutadas

Las salidas están en `tmp_codex/salidas/`. Las tandas de pruebas y preparación usaron `timeout -k 4s 280s`. En las tandas finales usé `TMPDIR="$PWD/tmp_codex"`, `N8N_PESADO_DIR="$TMPDIR/pesado"`, `pnpm_config_verify_deps_before_run=false` y `pnpm_config_offline=true`.

| Orden o consulta | Salida |
| --- | --- |
| `git status --short`, lectura local de reglas, skills, documentación, fuentes, pruebas y configuración con context-mode | 0 |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search "G-SALIDA"` | 0 |
| `ls -ld node_modules node_modules/next/dist/docs` al inicio | 1, ausentes |
| `pnpm install --offline --frozen-lockfile --ignore-scripts` | 1, almacén incompleto |
| `cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml` | 0 |
| `cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/` | 0 |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/salida` | 1, EPERM en la cola compartida. 1 con cola local por reinstalación automática y fallo DNS |
| `node_modules/.bin/vitest --version` tras la reinstalación fallida | 127 |
| `cp -cR /Users/fonsi/Documents/n8nJuridico/node_modules tmp_codex/deps` | 0 |
| `mv node_modules tmp_codex/instalacion-incompleta && mv tmp_codex/deps node_modules && node_modules/.bin/vitest --version` | 0, Vitest 5.1.2 |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm test tests/salida` | 1 en rojo, 0 en verde |
| `pnpm verificar --sin-mutantes` en context-mode | 1, socket Docker denegado |
| `docker ps --format '{{.Ports}}'` y `nc -z -w 2 127.0.0.1 5433` por CLI | 0 |
| `pnpm typecheck` | 0 |
| `pnpm verificar --sin-mutantes` por CLI | 0 |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/salida/registro.ts,src/salida/puerta.ts,src/salida/proxy.ts` | 0, 97,26 % |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/salida/autorizaciones.ts,src/salida/conciliacion.ts` | 0, 100 % |
| `node` para cotejar `reports/mutation/mutation.json` con las fuentes en cada tanda | 0 en ambas |
| `ps -p 88742 -o etime,command` | 1, consulta denegada. La espera se completó mediante la sesión de la CLI |
| `git diff --check` y `git status --short` | 0 |

Siguiente paso: Auditoría del coordinador antes de integrar G-SALIDA-RED-DESTINOS.
