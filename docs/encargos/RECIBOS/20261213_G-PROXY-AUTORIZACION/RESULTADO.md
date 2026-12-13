# G-PROXY-AUTORIZACION · 13 de diciembre de 2026

Implementación terminada sobre `f65313d`, sin commit. Aceptación parcial. Pasaron 80 pruebas focales y Stryker alcanzó el 100 % en cada fuente. La comprobación general tiene dos fallos de Darwin. Hubo descargas automáticas de dependencias en la primera ejecución.

## Skills usadas

- `superpowers:test-driven-development` para los ciclos de registro, consumo y puerta.
- `superpowers:systematic-debugging` para aislar el comportamiento del separador de pnpm, reproducir la denegación de Darwin y revisar los mutantes supervivientes.
- `superpowers:verification-before-completion` para repetir las comprobaciones sobre los cuatro archivos finales y cotejarlos con la copia ensayada.
- Consulté el alcance de las tres skills del repositorio. Reservan el lanzamiento, la integración y el cierre de Claude al coordinador. Codex cierra con este recibo.

## Bloqueado

- `pnpm verificar --sin-mutantes` salió con 1 tras superar tipos y lint. Con Postgres temporal pasaron 1.636 pruebas, fallaron 2 y se omitieron 2. En `tests/expediente/adaptadores/trabajador-aislado.test.ts:227,250` fallan los dos casos «Darwin real» con `Trabajador no disponible`. El perfil del ejecutor aplicado a `/usr/bin/true` devuelve 71 y `sandbox-exec: sandbox_apply: Operation not permitted`. Coincide con la limitación descrita en `docs/encargos/RECIBOS/20261213_G-PROXY-TRABAJADOR/REVISION.md:9-12`. No cambié el ejecutor, el perfil ni las pruebas.
- Con pnpm 12.8.1 el script reenvía el separador literal `--` a Vitest 5.1.2. Ambas órdenes pedidas con ese separador ejecutaron 76 archivos y fallaron en los dos casos anteriores. Las órdenes sin separador sí acotaron los archivos y pasaron con `GIT_DIR=/nonexistent`. La cobertura adicional sin los dos casos Darwin tampoco acredita la suite completa.
- No puedo certificar cero tráfico externo durante la preparación. El worktree carecía de `node_modules`. Aunque copié la instalación local y definí `npm_config_offline=true`, en la primera orden pnpm reinstaló dependencias desde el registro npm y notificó 643 descargas en `salidas/rojo1.txt`. Moví su almacén automático de la raíz del worktree a `tmp_codex/`. Para las demás órdenes fijé también `pnpm_config_offline=true`, `pnpm_config_verify_deps_before_run=false` y el almacén temporal, y comprobé la configuración. La puerta solo usó datos sintéticos y un puerto local inyectado. No se llamó a Anthropic, a OpenAI ni a servicios de pago.

## Cambiado

- `src/salida/autorizaciones.ts` añade el contrato, la validación Zod estricta, la reserva síncrona de un solo uso y el historial inmutable del periodo.
- `tests/salida/autorizaciones.test.ts` cubre forma, copia, vigencia estricta, duplicados, concurrencia, reentrada, revocación, excepciones y conservación del historial.
- `src/salida/puerta.ts` vincula la aprobación al envío, autoriza la huella de los bytes finales y limpia el contexto al terminar.
- `tests/salida/puerta.test.ts` conserva las regresiones y comprueba identidad, aislamiento, orden, huella binaria, fallos, limpieza y conciliación con el registro real.
- `tmp_codex/RESULTADO.md` recoge el contrato para la tarjeta siguiente y las pruebas reproducibles.

## Encontrado

- El HEAD entregado es `f65313d`. La comparación con la base de redacción `f2dd128` dio cero diferencias en `src/salida` y `tests/salida`. Projectmem devolvió la incidencia #0040 y la advertencia de conservar las marcas al consumir. No encontró la tarjeta y ambos prechecks quedaron sin advertencias.
- Para G-PROXY se exportan `RegistroAutorizaciones` y `RegistroAutorizacionesEnMemoria` desde `./autorizaciones`, con `autorizar`, `consumir` e `instantanea`. Desde `./puerta` se exportan `crearPuerta`, `crearEnvioPorProxy` y `vigentePorId`. Inyectar la misma función en `new RegistroAutorizacionesEnMemoria(vigentePorId)` y en el proxy. Puerta y proxy necesitan el mismo proceso y la misma cadena asíncrona de `AsyncLocalStorage`. Fuera de ella o tras limpiar el id, la consulta devuelve false.
- El contexto privado guarda también el destino validado hasta reservar el envío. Así se rechazan cambios de destino, dos delegaciones de una misma entrada y tareas diferidas tras su cierre. La vigencia usa la misma función y el mismo objeto de la entrada. El registro y el proxy no reciben el objeto aprobado.
- Al consumir, el registro retira el UUID del conjunto de pendientes antes de consultar la vigencia, sin esperas. Una negativa, respuesta no estricta o excepción cierra definitivamente ese intento y conserva la entrada con `consumida:false`. El historial impide reciclar el UUID. La reserva previa evita una segunda entrega incluso si la propia consulta reentra en `consumir`.
- Cada intento genera un UUID y calcula SHA-256 y longitud sobre una copia privada de los bytes serializados una vez. El registro de dominio mantiene sus huellas, la longitud UTF-8 del texto y el coste tras el éxito. Los fallos del adaptador se propagan con un mensaje fijo sin datos del cliente.
- Si se sustituye la aprobación tras consumir y antes de observar o iniciar el transporte, la autorización permanece con `consumida:true`. En el ensayo hubo cero observaciones, transportes y registros de éxito. `conciliar(await autorizaciones.instantanea(), [])` devolvió `conforme:false` e incluyó el UUID en `faltantes`. La ventana entre observación y transporte corresponde a la segunda tarjeta.
- Sin `proxy.ts`, clientes, reintentos, destinos reales ni cambios en arquitectura o excepciones. El esquema propio coincide con el privado de conciliación por exigencia del encargo. jscpd señala esa coincidencia y otra preexistente, con un 0,13 % total de líneas duplicadas.

## Órdenes ejecutadas

Usé `TMPDIR="$PWD/tmp_codex"`, salidas en `tmp_codex/salidas/*.txt`, la cola del proyecto y `timeout -k 5 275` para cada comprobación. Para aislar los artefactos trabajé sobre una copia temporal de los archivos versionados en `tmp_codex/ensayo`, sin copiar `.git` ni `.env.local`. Sincronicé ambas carpetas de salida antes de cada prueba y cotejé los cuatro archivos con `cmp`. Se conservaron los logs, los informes de mutación y las huellas SHA-256. El índice de las ejecuciones es `salidas/comandos.txt`.

| Orden o grupo de lecturas | rc | Evidencia |
|---|---:|---|
| `pwd`, `git status --short`, `git rev-parse --short HEAD`, `git log -1 --oneline`, `git diff --exit-code f2dd128 HEAD -- src/salida tests/salida` | 0 cada una | Sin cambios iniciales en el worktree ni diferencias de base en salida. |
| `cat`, `sed`, `rg`, `head`, `tail`, `grep` sobre reglas, skills, guía de Vitest instalada, plan, spec, D7/D33/D35, recibos, fuentes, pruebas y configuración | 0 en las lecturas | Consultas de diagnóstico sin coincidencias devolvieron 1. |
| En el repo principal, `pjm brief`, `pjm search proxy`, `pjm search G-PROXY-AUTORIZACION`, `pjm precheck src/salida/puerta.ts`, `pjm precheck src/salida/autorizaciones.ts` | 0 cada una | Solo lectura. |
| `node -v`, `pnpm -v`, `uname -s`, `which pnpm pjm node`, `which docker-compose` | 0 cada una | Node 24.22.2, pnpm 12.8.1 y Darwin. |
| `ls -ld node_modules`, `timeout --version`, `ps -axo pid,ppid,command` | 1, 1, 1 | Sin instalación local, opción no admitida y listado de procesos denegado. `node herramientas/pesado.mjs estado` dio 0. |
| `mkdir -p tmp_codex/salidas tmp_codex/ensayo`, `cmp` de package.json y pnpm-lock.yaml con el principal, `git ls-files -z` canalizado a `rsync -a --from0 --files-from=- ./ "$TMPDIR/ensayo/"`, `cp -cR` de node_modules del principal, `rsync -ac` de fuentes y tests | 0 cada una | Manifiestos y lockfiles idénticos. |
| `mv .pnpm-store "$TMPDIR/.pnpm-store"`, `pnpm config get offline`, `pnpm config get verifyDepsBeforeRun` | 0 cada una | Valores efectivos true y false tras el primer rojo. |
| `GIT_DIR=/nonexistent pnpm test -- tests/salida/autorizaciones.test.ts tests/salida/puerta.test.ts` | 1 | Primer rojo. Módulo de autorizaciones ausente y `crearEnvioPorProxy is not a function`. También se ejecutaron los dos casos Darwin. |
| `GIT_DIR=/nonexistent pnpm test tests/salida/autorizaciones.test.ts` | 1, 0 | Con la primera lectura sin reserva hubo 5 fallos y 2 aciertos, incluida entrega doble. Tras el consumo atómico pasaron 7. |
| `GIT_DIR=/nonexistent pnpm test tests/salida/puerta.test.ts` | 1, 0 | Antes del adaptador fallaron los 12 casos nuevos y pasaron las 6 regresiones. Después pasaron 18. |
| `/usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)' /usr/bin/true` | 71 | Denegación del perfil sin ejecutar el producto. |
| `GIT_DIR=/nonexistent pnpm test -- tests/salida/autorizaciones.test.ts tests/salida/puerta.test.ts tests/salida/conciliacion.test.ts` | 1 | 1.355 pasaron, 283 omitidas, 2 fallos de Darwin. |
| `GIT_DIR=/nonexistent pnpm test -- tests/salida/arquitectura.test.ts` | 1 | Mismos 76 archivos y resultados. |
| `GIT_DIR=/nonexistent pnpm test tests/salida/autorizaciones.test.ts tests/salida/puerta.test.ts tests/salida/conciliacion.test.ts` | 0 | 64 de 64. |
| `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts` | 0 | 16 de 16. |
| `GIT_DIR=/nonexistent pnpm test tests/salida/autorizaciones.test.ts tests/salida/puerta.test.ts tests/salida/conciliacion.test.ts tests/salida/arquitectura.test.ts` | 0 | 80 de 80 en conjunto, incluidos los refuerzos de reentrada, sustitución y cierre. |
| `pnpm verificar --sin-mutantes` | 1, 1 | Tipos y lint a cero. 1.633 y 1.636 aciertos respectivamente. Dos fallos Darwin y dos omitidas en ambas tandas. `entornoPostgres` local crea y elimina una base propia `verif_*` en Docker 127.0.0.1:5433. |
| `node herramientas/pesado.mjs ejecutar -- node herramientas/verificar.mjs producto pnpm test:cobertura -t '^(?!.*Darwin real)'` | 0 | Diagnóstico con base temporal, 1.636 aciertos y 4 omitidas. V8 al 100 % en líneas, ramas, funciones y sentencias de ambas fuentes, según `salidas/cobertura-fuentes.txt`. |
| `pnpm duplicados` | 0 | 13 líneas duplicadas de 9.789. |
| `pnpm mutar --mutate src/salida/autorizaciones.ts` | 0, 0 | 90,48 % inicial. Tras comprobar los mensajes de rechazo, 100 % con 21 eliminados, 16 errores de compilación excluidos y cero supervivientes o tiempos agotados. |
| `pnpm mutar --mutate src/salida/puerta.ts` | 0, 0 | 95,45 % inicial. Tras comprobar el mensaje y el cierre antes de volver a la puerta, 100 % con 44 eliminados, 33 errores de compilación excluidos y cero supervivientes o tiempos agotados. |
| `git diff --check`, `git diff --exit-code -- tests/salida/arquitectura.test.ts src/salida/excepciones-transitorias.ts src/salida/conciliacion.ts`, `cmp` de los cuatro archivos, `shasum -a 256` | 0 cada una | Controles intactos y copia idéntica. `grep` de espacios finales en los dos archivos nuevos dio 1, sin coincidencias. |
| `timeout 120 rm -rf "$TMPDIR/ensayo" "$TMPDIR/.pnpm-store"` | 0 | Solo la copia y el almacén generados para esta ejecución. |

Siguiente paso: el coordinador debe repetir la verificación completa en Darwin con soporte para el perfil del trabajador y cotejar el contrato con G-SALIDA-RED antes de integrar.
