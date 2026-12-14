# F4-LIMITE · Límite de entrada del chat

Worktree `n8nJuridico-wt-limite-chat`, HEAD inicial `76d27ac`, 14 de diciembre de 2026. Sin commit ni cambios de rama.

## Skills usadas

- `encargo-codex` como referencia para contrastar alcance, receta de Postgres y aceptación. Preparación, lanzamiento e integración corresponden al coordinador.
- `superpowers:using-superpowers` para seleccionar las guías aplicables.
- `superpowers:test-driven-development` para reproducir primero el fallo en el montaje y cubrir los cortes antes de implementar. Segundo ciclo para lecturas fallidas y memoria compartida.
- `superpowers:systematic-debugging` para seguir el proveedor entregado al orquestador, aislar la frontera de reserva y reproducir el efecto de clonar memoria compartida.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la cobertura, las mutaciones por archivo y la limpieza de las bases temporales.

## Bloqueado

El contador real sigue pendiente de G-SALIDA-RED y G-SALIDA-MIGRAR. La ruta de producción solo inyecta `fetch`. Con una estimación superior a 95.000, el chat se abstiene por falta de contador incluso si los tokens reales habrían cabido. Cualquier autorización adicional de cuenta, proveedor o gasto corresponde al propietario. No se llamó a la API de Anthropic ni se usaron datos de clientes.

## Cambiado

- `src/llm/provider.ts` amplía exclusivamente los sitios y las tres cantidades opcionales de `LlmFailureCause`.
- `src/server/limite-entrada.ts` protege la petición, estima su tamaño y valida el recuento antes de delegar al proveedor.
- `src/server/deps.ts` monta ambos proveedores base y comparte el envoltorio cuando coinciden. El contador opcional procede del servidor.
- `tests/server/deps.test.ts` comprueba el montaje real, la identidad de proveedores, los modelos, el esfuerzo y el bloqueo sin recuento.
- `tests/server/limite-entrada.test.ts` cubre fronteras en bytes y tokens, comparación con el evaluador, mutaciones diferidas, fallos y abstenciones del orquestador.
- `tests/llm/provider.test.ts` usa cliente y gasto en memoria para comprobar que los cortes preservan lo gastado y evitan reservas, generación y liquidación.
- `tmp_codex/RESULTADO.md` recoge decisiones, órdenes y resultados.

## Encontrado

- En el rojo de montaje, la promesa de redacción devolvió `generado` sin contador. Con contador inyectado tampoco hubo recuentos. El montaje pasaba directamente los proveedores base. La corrección se limita al chat, después de que `createProvider` valide los modelos y resuelva si el redactor comparte instancia.
- Salvo el sistema exacto del planificador, la estimación suma los bytes UTF-8 del JSON de la petición completa, los del modelo serializado y 1.024 de margen. Hasta 95.000 inclusive se genera directamente. Por encima se cuenta una vez con el modelo efectivo. La estimación sirve para decidir cuándo contar.
- Un recuento entero seguro desde 0 hasta 95.000 permite seguir. El exceso confirmado da `cota_entrada/tokens_contados`. La ausencia, excepción o respuesta inválida dan `contador_tokens` con `no_disponible`, `fallo_contador` o `recuento_invalido`. El orquestador comunica `abstention/llm_no_disponible`. Las causas se construyen localmente y omiten contenido, errores ajenos y recuentos inválidos.
- La generación conserva una copia propia. El contador recibe otra copia profunda. En el segundo rojo comprobé que una lectura fallida de `system` dejaba escapar el error y que `structuredClone` comparte los bytes de `SharedArrayBuffer`. Cerré ambos casos. Durante la serialización se rechazan esa memoria y sus vistas sin transformar los valores admitidos. Una instantánea imposible da `contador_tokens/instantanea_invalida` sin estimación.
- La reserva en euros sigue dependiendo de los parámetros del proveedor, precios, salida y presupuesto. Un corte previo evita reservar, generar, reintentar o cargar esa etapa. El gasto anterior permanece. Un rechazo económico posterior conserva `BudgetExceededError` y la abstención `presupuesto`. También se propagan intactos el rechazo del modelo y el fallo de generación.
- Las pruebas usan recuentos y respuestas sintéticos. No miden tokens reales, coste ni calidad. El contraste con `limitarModeloEval` se limita a decisiones de entrada en redacción válida. El evaluador también controla `maxTokens`, `advisor` y la salida. El chat añade el posible corte por ausencia del contador.
- `pjm precheck` señaló cambios frecuentes en ambos archivos, 4 en `provider.ts` y 9 en `deps.ts` en 30 días. Se mantuvo la edición acotada. Permanecen intactos el evaluador, el prerregistro, la batería, los precios, el límite económico, el máximo de evidencias, los registros y las excepciones de arquitectura.

## Órdenes ejecutadas

Se usó `TMPDIR="$PWD/tmp_codex"`. Las salidas largas están en `tmp_codex/salidas/`. Las órdenes de pruebas se acotaron con `timeout` por debajo de cinco minutos, con la cola propia del proyecto.

| Orden o grupo de lecturas | rc | Evidencia |
| --- | --- | --- |
| `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD`, `node -v`, `pnpm -v` | 0 | Inicio limpio, Node 24.22.2 y pnpm 12.8.1. |
| `cat`, `rg`, `sed -n`, `head`, `tail`, `grep` sobre reglas, skills, guía de Next, D5/D7/D9/D12/D27/D34, páginas, planes, diseños, prerregistro, contratos, pruebas y herramientas citados | 0 | Consultas locales. La guía de Next está en `app/getting-started/route-handlers.md`. |
| `rg -ni '95[._ ]?000\|cota_entrada\|límite de evidencia' docs/ src eval` | 0 | `busqueda.txt`. |
| Desde el principal, `pjm brief`, `pjm search "cota_entrada"`, `pjm search "95.000"`, `pjm search "contador de tokens"` | 0 cada una | Sin coincidencias en las tres búsquedas. El primer bucle pasó un argumento sobrante a brief (rc 2). Se repitió correctamente. |
| Desde el principal, `pjm precheck src/llm/provider.ts` y `pjm precheck src/server/deps.ts` | 0 cada una | Avisos de cambios frecuentes. |
| Sondeos de rutas y procesos | 1 | La ruta antigua de Next, un glob de tipos de Vitest y `ps` no estaban disponibles. `find`, `rg` en la distribución instalada y `node herramientas/pesado.mjs estado` dieron 0. |
| `python3`, `sed -i` y `cat` para ediciones acotadas | 0 | Solo los archivos permitidos. |
| `GIT_DIR=/nonexistent pnpm test tests/server/deps.test.ts` | 1 | Rojo inicial, 4 fallos esperados y 31 pases en `rojo.txt`. |
| `GIT_DIR=/nonexistent pnpm test tests/server/limite-entrada.test.ts tests/server/deps.test.ts tests/llm/provider.test.ts tests/pipeline/run.test.ts tests/salida/arquitectura.test.ts` | 0 | Primera ejecución, 282 pases. Tras el segundo ciclo, 285 pases en 5 archivos, `focal2.txt`. |
| `node -` con valores sintéticos para contrastar clonación y serialización en memoria | 0 | Una escritura en la segunda vista compartida cambió el byte de la primera a 1. |
| `GIT_DIR=/nonexistent pnpm test tests/server/limite-entrada.test.ts -t 'instantánea imposible'` | 1 | Segundo rojo, 3 fallos esperados y 2 pases, `rojo2.txt`. |
| `pnpm verificar --sin-mutantes` | 0 en ambas | Primer ciclo, 1.741 pases y 4 omisiones. Final, 81 archivos, 1.744 pases, 4 omisiones, tipos y lint correctos. Cobertura global de líneas 99,96 %. Las tres fuentes cubren el 100 % de sentencias, condiciones y métodos según `coverage/clover.xml`. jscpd detectó dos duplicaciones fuera de las fuentes tocadas, 0,13 % de líneas. Véase `verificar2.txt`. |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate 'src/server/limite-entrada.ts,src/server/deps.ts,src/llm/provider.ts'` | 0 | 291 mutantes en 3 fuentes. Resultado global 95,52 % en 1 min 14 s. Véanse `mutar.txt` y `reports/mutation/mutation.json`. |
| `node -` para cotejar cada fuente con el JSON de Stryker y agrupar por estado | 0 | Coinciden los tres textos con los archivos del worktree. Desglose abajo. |
| `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db` con `psql` sobre el catálogo administrativo `postgres` | 0 en cada consulta | Solo se consultaron nombres `verif_*` en `pg_database`. Sin imprimir la conexión. |
| `git diff --check`, `git status --short`, `git rev-parse --short HEAD` | 0 | Seis archivos de producto y pruebas, recibo ignorado por Git y HEAD intacto. |

### Mutación por fuente

El porcentaje divide los eliminados por la suma de eliminados, supervivientes y sin cobertura. Hubo cero tiempos agotados y cero sin cobertura. Las variantes que no compilaron quedan fuera del cálculo.

| Fuente | Eliminados | Supervivientes | No compilan | Porcentaje |
| --- | ---: | ---: | ---: | ---: |
| `src/server/limite-entrada.ts` | 39 | 0 | 21 | 100,00 % |
| `src/server/deps.ts` | 51 | 2 | 29 | 96,23 % |
| `src/llm/provider.ts` | 102 | 7 | 40 | 93,58 % |

Los nueve supervivientes corresponden a código previo. Siete vacían literales de configuración de `provider.ts` y dos afectan al mensaje de configuración y las opciones de zona horaria en `deps.ts` (líneas 28 y 56). Ninguno corresponde al límite ni a su montaje.

### Aislamiento y limpieza

La receta local de `entornoPostgres` comprueba el destino Docker en 127.0.0.1:5433 y genera una base por ejecución. Se consultó el catálogo antes, durante y después. Se observaron, en orden, `verif_61033_1797210391520f7666c51797f452a`, `verif_65025_1797210453925455dc45a2bad00e6` y `verif_66426_17972104719849f95ee0d3ddfb5c1`. Cada consulta posterior devolvió cero filas. Constan en `tmp_codex/salidas/bd-*.txt`. No se usó la base de trabajo.

Siguiente paso: auditar e integrar F4-LIMITE y conectar el contador autorizado en G-SALIDA-MIGRAR tras G-SALIDA-RED.
