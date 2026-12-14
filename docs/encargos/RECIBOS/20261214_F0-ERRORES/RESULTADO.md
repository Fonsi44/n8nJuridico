# F0-ERRORES · #0166

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para reproducir los 11 fallos antes de modificar el producto y repetir las pruebas tras la corrección.
- superpowers:verification-before-completion para verificar el árbol final y contrastar el informe JSON de Stryker con el fuente.
- cierre-de-sesion del repo remite a Codex a este recibo. Encargo e integración corresponden al coordinador.

## Bloqueado

Ninguna comprobación pendiente. Se omiten tres casos condicionales de trabajador-aislado.test.ts por plataforma y disponibilidad de sandbox-exec. No hubo mediciones ni llamadas a APIs reales.

## Cambiado

- src/pipeline/run.ts registra una vez la clase del fallo inesperado con nombres cerrados y lanza un Error nuevo con el mensaje «Error interno del pipeline», sin causa.
- tests/pipeline/run.test.ts cubre ambas entradas ante fallos del modelo, búsqueda, lectura, texto y objeto, así como el rechazo por fallo de progreso. Comprueba identidad, prototipo, propiedades, pila, mensaje y traza ante marcas sintéticas privadas, incluido un nombre válido.

## Encontrado

- HEAD 4629979 frente a la referencia previa 257045e. Trabajé en el árbol entregado. El precheck señala #0166 y 18 cambios recientes.
- Rojo documentado antes de editar el producto. Los 11 casos nuevos resolvían como abstención llm_no_disponible en lugar de rechazar. Pasaron 202 casos.
- eval/run.ts, líneas 581–584, recoge el mensaje fijo como motivo de incidencia. Se conservan ErrorOrdenArticulo, las caídas con causa, presupuesto, rechazo y salidas inválidas del verificador. parsePlan y su reintento quedan intactos.
- Uso instanceof para distinguir TypeError y Error sin leer error.name. Para el resto uso [omitido]. El mutante de cadena vacía de la línea 342 es equivalente en el registro porque identificador también la convierte en [omitido].
- Faltaban dependencias y la caché offline estaba incompleta. Comprobé con cmp que package.json y pnpm-lock.yaml coincidían con el principal (rc 0 ambos). Copié node_modules localmente. En el primer intento focal pnpm intentó reinstalar automáticamente y el entorno denegó las conexiones al registro. Repetí la copia y forcé el modo offline sin instalación automática. El segundo intento falló por EPERM al crear el ticket compartido. Usé la cola local N8N_PESADO_DIR del envoltorio en tmp_codex/pesado desde rojo3.
- No se dividió la fuente. El informe de mutación corresponde al contenido exacto del archivo final.

## Órdenes ejecutadas

Se usaron TMPDIR=$PWD/tmp_codex, GITHUB_ACTIONS=false y N8N_LIVE=0. Antes de las pruebas se comprobó la ausencia de .env.local y web/.env.local, incluidos enlaces (rc 0). Desde rojo2 se exportaron PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false y PNPM_CONFIG_OFFLINE=true y sus equivalentes npm_config en minúsculas. Se usó el Postgres efímero del envoltorio. Salidas en tmp_codex/salidas/. Duraciones en segundos de pared, incluida la cola.

```text
deps | 0 s | rc 1 | timeout -k 8 280 pnpm install --offline --frozen-lockfile --ignore-scripts
copia | 27 s | rc 0 | timeout -k 8 280 cp -a /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojo | 74 s | rc 1 | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts
copia2 | 24 s | rc 0 | timeout -k 8 280 cp -a /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojo2 | 1 s | rc 1 | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts
rojo3 | 6 s | rc 1 | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts
verde | 4 s | rc 0 | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts
verificar | 16 s | rc 0 | timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
mutar | 153 s | rc 0 | timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
diff | 0 s | rc 0 | git diff --check
cached | 0 s | rc 0 | git diff --cached --check
memoria | 1 s | rc 0 | cd /Users/fonsi/Documents/n8nJuridico && pjm brief
memoria | 0 s | rc 0 | cd /Users/fonsi/Documents/n8nJuridico && pjm search 0166
memoria | 0 s | rc 0 | cd /Users/fonsi/Documents/n8nJuridico && pjm precheck src/pipeline/run.ts
```

- Verde focal con GIT_DIR=/nonexistent. Pasaron 137 casos del pipeline y 76 del evaluador, 213 en total.
- Verificación completa sin mutantes con GIT_DIR=/nonexistent. Tipos y lint correctos, 87 archivos, 2014 pruebas superadas y 3 omitidas. Cobertura de src/pipeline/run.ts del 100 % en sentencias, ramas, funciones y líneas. Duplicados dentro del límite, 2 clones globales.
- Stryker limitado a src/pipeline/run.ts. De 457 mutantes, 190 no compilan, 243 muertos, 19 agotaron tiempo, 5 sobrevivieron y ninguno quedó sin cobertura. Resultado conservador de 243 / 267 = 91,01 %, contando los 19 tiempos agotados en el denominador y ninguno como muerte. Supera el 85 %. Stryker muestra 98,13 % al incluirlos como detectados.
- Ambos controles de diff sin incidencias. git status --short (rc 0) muestra solo los dos archivos permitidos. Sin cambios preparados ni commit.

Siguiente paso: el coordinador puede auditar #0166 e integrar los dos archivos.
