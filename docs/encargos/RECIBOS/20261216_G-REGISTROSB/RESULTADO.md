# G-REGISTROSB · #0170

## Skills usadas

- Superpowers `using-superpowers` para identificar las guías aplicables y `test-driven-development` para las pruebas de las dos fronteras antes de cambiar producción.
- Superpowers `verification-before-completion` para cotejar los resultados de cada comprobación con la aceptación.

## Bloqueado

Nada pendiente de implementación.

## Cambiado

- `web/lib/http.ts` crea la respuesta como antes y registra solo el estado ya validado por Response.json cuando está entre 500 y 599.
- `web/lib/registro-servidor.ts` emite una línea JSON por console.error en servidor y aísla los fallos del sumidero. La lista cerrada controla sitio.
- `web/instrumentation.ts` exporta onRequestError con el tipo de Next y solo pasa contexto.routeType al registro.
- `web/pruebas/errores-web.test.ts` prueba el contrato HTTP, el ámbito entre dos cuentas de Postgres, la operación que falla, la privacidad del callback, el navegador y la avería del sumidero.

## Encontrado

Elegí `{"evento":"fallo_http","estadoHttp":503}` y `{"evento":"error_next","sitio":"route"}`. Solo se aceptan render, route, action y proxy. El resto produce `{"evento":"error_next"}`. Se usa el estado numérico de la respuesta creada porque Response.json limita el rango a 200–599. No se envían mensajes, objetos de error, peticiones, respuestas ni identificadores al emisor. El alcance es el de los dos puntos del encargo.

El GET de expediente usa dos altas y dos expedientes reales en esquema aleatorio, con limpieza en finally y 30 s de plazo. Se sustituye la resolución de sesión para elegir la primera cuenta. Solo en la tercera petición se fuerza un rechazo único de leerExpediente. La lógica de conCuenta, incluida la traducción a 503, permanece intacta.

En el informe final de mutación sobreviven dos cambios en cuerpo, fuera del código añadido. Omitir el retorno temprano cuando no hay datos acaba en el mismo resultado de lectura inválida, y dejar vacío el catch devuelve undefined igualmente. Los 34 errores de compilación de mutantes se excluyen del cálculo de Stryker. No hay mutantes sin cobertura ni vencimientos.

### Inventario comprobado en rojo

Análisis del árbol sintáctico TypeScript de `web/app/api` y `web/lib`, más lectura de las delegaciones. El detalle por línea está en `tmp_codex/salidas/inventario.txt`. Todas las llamadas enumeradas devuelven el resultado. Las rutas parten de `/api` y E representa `expedientes/[id]`.

- Hay 15 llamadas directas con 503 literal en 14 manejadores. Coinciden con el inventario inicial. Son `auth/[...auth]` (vía presentar), `chat` (dos), `copia`, `copia/[id]`, `cuenta/invitaciones`, `cuenta/mfa`, `cuenta/mfa/restablecer`, `despacho`, `E/agenda`, `E/documentos`, `E/escrito`, `E/reunion`, `normas/[id]/bloques/[bloque]` y `sesion`.
- Hay cinco llamadas con 503 literal en bibliotecas. Las cuatro previstas son `cuenta/acceso.ts` (acceder desde cuenta y sesion), `expedientes/api.ts` (conCuenta), `integraciones/importar-documento.ts` (descargar desde E/importar/google-drive y E/importar/onedrive) e `integraciones/oauth.ts` (comenzar desde gestionar). **Faltaba** `salidas/error-http.ts`, donde errorDeSalida traduce SinConfirmacion a 503 para E/agenda y E/escrito.
- 22 llamadas de ruta devuelven conCuenta directamente desde `expedientes`, E y sus sufijos agenda, borrador, cotejo/[tipo]/[original], documentos, documentos/[documento], documentos/[documento]/norma, escrito, exportar, ficha, horas, motor, portal, recordatorio y reunion.
- Otras cinco llamadas a conCuenta llegan por importarDocumento, gestionar (POST y DELETE de `integraciones/[proveedor]/[servicio]`), paraSelector (`integraciones/google/drive/token` e `integraciones/microsoft/onedrive/token`) y **dos delegaciones adicionales**. Son conClientes en `clientes/api.ts` (E/clientes, conflictos y consultar) y conCorreo en `correo/api.ts` (E/correos, [correo] e importar). Este último también propaga el estado de DocumentoInvalido, incluido el 503 por almacén sin configurar.
- Otros 5xx cubiertos son los 502 literales de chat (dos en reenviar), E/correos/importar e importar-documento. Hay estados variables en despacho, E/cotejo/[tipo]/[original], E/documentos, E/exportar, clientes/api, correo/api, importar-documento (excepción y descarga) y salidas/error-http. Entre ellos hay 502 de contactos, correo y descargas. ErrorDeImpresion solo admite 400 y 422.

## Órdenes ejecutadas

Salidas de comprobación en `tmp_codex/salidas/`. Se usó `TMPDIR="$PWD/tmp_codex"`.

- 0 · `git status --short`, consulta de AGENTS, mapa, reglas G-REGISTROS, D24/D27, instrucciones web, skills y guía de instrumentación de Next 16.5.1. `cd /Users/fonsi/Documents/n8nJuridico && pjm search 'web no registra errores'` confirmó #0170.
- 1 · `pnpm -C web install --offline --frozen-lockfile`. Faltaba una entrada en el almacén local. Al inicio no había node_modules.
- 0 · `cmp` del manifiesto, lock y configuración pnpm de web con el principal. `cp -cR` de sus dependencias instaladas a web/node_modules dentro del worktree. Una tanda de inspección con `pnpm -C web exec vitest --version` agotó 20 s y dejó incompleta la copia. Repetí la copia y la consulta con verificación automática de dependencias desactivada (0, Vitest 5.1.2).
- 0 · `rg` y análisis Node con TypeScript de llamadas y retornos. `node herramientas/pesado.mjs estado` para comprobar los turnos.
- 1 · Primer intento de prueba focal desde el proceso aislado de context-mode. EPERM al escribir el turno de la cola común. Reintentado desde la CLI con salida a fichero y lectura por context-mode.
- 2 · `pnpm -C web typecheck` en rojo. Único diagnóstico TS2307 por ausencia de ../instrumentation.
- 2 · Error de sintaxis en el cierre de la primera orden de sonda. 1 · Sonda corregida con `GIT_DIR=/nonexistent node` y transpilación en memoria de fallo. El 503 conservaba private, no-store pero se observaron cero eventos frente a uno esperado.
- 0 · `pnpm -C web lint` previo.
- 1 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/errores-web.test.ts` (rojo2.txt). 12 de 13 fallaron. El 503 de ruta y los 5xx directos devolvieron cero eventos, y faltaba el módulo de Next en nueve casos. El otro fallo fue una entrada de control con Application/JSON. Corregí el dato a application/json, respetando la comparación existente. Sonda Node de ese cuerpo con el límite exacto, 0.
- 0 · Tras implementar, `pnpm -C web typecheck` y `pnpm -C web lint` (sin diagnósticos).
- 0 · Dos sondas `GIT_DIR=/nonexistent node` transpiladas en memoria. El 503 ya emite una vez y mantiene private, no-store. Pasaron 200 estados (400–599), nueve tipos de ruta con error y petición inaccesibles y ambos casos de sumidero averiado.
- 124 · Repetición de la focal en cola compartida, sin llegar a iniciar Vitest en 268 s. Consulté `docs/conocimiento/paginas/cola-pesados.md`. Para respetar el tope por tanda usé la cola aislada documentada con `N8N_PESADO_DIR="$TMPDIR/pesado"` y `N8N_PESADO_MAX_ACTIVOS=1` en los siguientes pasos. Se mantienen pesado.mjs, la comprobación de recursos y la ejecución secuencial.
- 0 · Misma focal (verde2.txt), 13/13 en un archivo.
- 0 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` (suite.txt). 903/903, 68 archivos.
- 0 · `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` (build.txt). Compilación, TypeScript y 27/27 páginas.
- 0 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/http.ts,lib/registro-servidor.ts --concurrency 3` (mutacion.txt). El global de 86,11 % pasó, pero http.ts quedó en 83,33 % y registro-servidor.ts en 100 %. Se limitó la concurrencia de Stryker por la carga compartida.
- 0 · Lectura Node del informe de Stryker. Los diez supervivientes de http.ts estaban en la liberación del lector, la decodificación del cuerpo y el protocolo de origen. Añadí aserciones de desbloqueo, UTF-8 inválido y protocolos en las pruebas, sin alterar la implementación existente.
- 0 · Repetición de la focal (verde3.txt), 13/13. `pnpm -C web typecheck` (0) y `pnpm -C web lint` (0) tras completar esas pruebas.
- 0 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/http.ts,lib/registro-servidor.ts --concurrency 4` (mutacion2.txt). Global 97,22 %. **http.ts 96,67 %** (58 detectados y 2 supervivientes) y **registro-servidor.ts 100 %** (12 detectados). Se cotejó también el JSON con Node (0).
- 127 · En una repetición del build se invocó por error el número de la sesión previa. No llegó a ejecutar Next. Se relanzó con la orden completa.
- 0 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` (suite2.txt), 903/903 en 68 archivos.
- 0 · `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` (build3.txt), TypeScript correcto y 27/27 páginas generadas.
- 0 · `git diff --check` y `git status --short`. Solo aparecen los cuatro archivos web autorizados. No se hicieron commits.

Siguiente paso: auditar los cuatro archivos y el inventario antes de integrar y cerrar #0170.
