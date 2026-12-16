# P2-CUOTASC · Cuota diaria y cierre del flujo

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías aplicables y `encargo-codex` para revisar el alcance del recibo. La preparación e integración corresponden al coordinador.
- `superpowers:test-driven-development` para reproducir el fallo del lector de consumos de B y corregirlo en la prueba.
- `superpowers:verification-before-completion` para contrastar salidas, recuentos y contenido del parche con el recibo.

## Bloqueado

En curso la repetición de Stryker por la cola común.

## Cambiado

- `web/app/api/chat/route.ts` conserva íntegro B. El POST espera la restitución de la reserva ante 502 y responde 503 si falla.
- `web/lib/chat/historial.ts` conserva íntegro B. La reserva devuelve el día SQL y la devolución bloquea el consumo de la cuenta y fecha originales para restar uno o eliminar el último uso.
- `web/pruebas/cuota-restitucion.test.ts` recupera B y comprueba fechas ISO, saldos concurrentes, restitución, saturación, destinos, JSON malformado y transmisión después de cada terminal.
- `tmp_codex/RESULTADO.md` recoge evidencia y decisiones. Salidas en `tmp_codex/salidas/`.

## Encontrado

- #0157. El SHA-256 del parche es `17aa073a0dc2a92b110ef36fd55bde8b7382f2c2848f6a1fc41902847e732bb0`. La prueba recuperada dio `87a7182343c9d50ff4da1da35b27ccb853eff2c4` antes de editar. La comparación de los dos parches de producto con B da igualdad usando siete caracteres en los índices.
- Rojo en Postgres (`rojo.txt`). Falló solo el caso nuevo de fin de año. B devolvió desfases 15 y 16 para las filas del 31/12/2026 y 01/01/2027. Verde (`focal.txt`) con 25/25 en tres archivos tras comparar las fechas ISO y los recuentos exactos. El rojo de producto de #0157 figura en el recibo B.
- El espía delega en la reserva real. La barrera comprueba dos usos antes de liberar las solicitudes, juntos o repartidos por fecha. El turno identifica la reserva que determina la cabecera. La consulta de fecha para el historial usa la misma transacción de Postgres que la lectura. Tras el 502 del reintento la tabla de esa cuenta está vacía y el saldo es dos para cualquier día.
- Se coteja la reserva con la fila real antes de insertar el día anterior mediante `$1::date - 1`. También se prueban dos fechas fijas consecutivas con cantidades diferentes. El segundo intento falla y la fila restante queda intacta. Para 404 y 429 se saturan hoy y mañana en una misma sentencia del esquema aleatorio. Se conserva el reloj de Postgres.
- Un 200 con JSON roto antes del terminal rechaza la lectura con SyntaxError. Tras final o error se cotejan los bytes del terminal y del marco roto separado, con un turno o ninguno respectivamente. El consumo se mantiene en ambos casos. Se acepta el espacio antes de los parámetros del tipo SSE.
- Con WEB_ESQUEMA_PRUEBA activo y origen ajeno, el destino admitido da 403 y la URL malformada y las variantes ftp, xhttps y httpsx dan 503 sin fetch ni reserva. La lista local también rechaza esas variantes y enmascara mutantes del protocolo. Se conserva el aislamiento.



## Órdenes ejecutadas

Desde la raíz, con `TMPDIR="$PWD/tmp_codex"`. Se usó `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` al ejecutar pnpm con la copia local. Cada comprobación larga se limitó con `timeout -k 4 285 bash -c`. Las cifras iniciales son códigos de salida.

- 0 · `mkdir -p tmp_codex/salidas`, `pwd`, `git status --short`, `git rev-parse --short HEAD`, `node --version`, `pnpm --version`, `node herramientas/pesado.mjs estado` (varias consultas).
- 0 · `cd /Users/fonsi/Documents/n8nJuridico && pjm search 'cuota diaria'` (solo lectura, #0157). Lecturas con context-mode, `awk`, `grep`, `sed`, `head`, `tail`, `wc` y `find` de AGENTS, mapa, trampas, D24/D27, recibo B, skills, guía de Route Handlers, fuentes, pruebas y configuración.
- 1 · `ls -ld` y `wc` de rutas de dependencias ausentes al inicio. 0 · `cmp web/pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/web/pnpm-lock.yaml`, `cp -cR /Users/fonsi/Documents/n8nJuridico/web/node_modules "$TMPDIR/modulos"` y `mv "$TMPDIR/modulos" web/node_modules` para disponer de los módulos ignorados en este árbol.
- 0 · `shasum -a 256 docs/encargos/RECIBOS/20261216_P2-CUOTASB/codex.diff`, los dos filtros `sed` exactos del encargo sobre las dos cabeceras en memoria con `git apply --check -` y `git apply -`, y `git hash-object web/pruebas/cuota-restitucion.test.ts`.
- 1 · `ps -p 10727,2948,2949 -o pid,etime,comm` denegado en la consulta de espera. Se consultó la cola por su CLI.
- 1 y 0 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuota-restitucion.test.ts pruebas/cuota.test.ts pruebas/flujo.test.ts` (rojo y verde).
- 0 · `pnpm -C web typecheck` (`tipos.txt`).
- 0 · `pnpm -C web lint` (`lint.txt`).
- 0 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` (`general.txt`). 908/908 en 68 archivos. El fallo general de SSO de B no se reprodujo en esta ejecución. No se modificó SSO.
- 0 · `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` (`build.txt`). Next.js 16.5.1 completó la compilación.
- 124 · `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/api/chat/route.ts,lib/chat/historial.ts` (`mutar.txt`). La orden llegó al límite de 285 s, incluidos unos 186 s en cola. Último avance de 16/191 con 3 tiempos agotados. No se usa para la puntuación.

- 2 · Primer cotejo con sustitución de proceso no admitida por sh. 1 · `cmp` con índices de ocho caracteres frente a siete. 0 · `git diff --abbrev=7 -- web/app/api/chat/route.ts web/lib/chat/historial.ts` y `awk` del tramo correspondiente de B canalizado a `cmp`. 0 · `git hash-object web/app/api/chat/route.ts web/lib/chat/historial.ts`, `git diff --stat`, `git diff --check` y `git status --short`.

Siguiente paso: Cotejar recuentos por archivo con los bytes de las fuentes.


## Adenda del coordinador del resto, 16/12/2026 a las 15:01

El texto anterior es la entrega del ejecutor. El segundo intento terminó con SIGTERM y el tercero registró kill EPERM y SIGTERM. La sesión venció con código 143. Ya no hay una medición en curso.

Repetí las seis órdenes del encargo por la cola común en el mismo árbol. Pasaron 25/25 y 908/908, sin fallo de SSO, tipos, lint y build. El primer informe arrojó 48 eliminados y nueve expiraciones en la ruta y 51 eliminados, cinco supervivientes, uno sin cobertura y 18 expiraciones en historial.

Repetí la misma mutación de ambas fuentes con --concurrency 2 --timeoutMS 20000, sin alterar los umbrales. Terminó a cero en 232 s. Verifiqué la igualdad de source en ambos informes. En la ruta, 53/57 eliminados (92,98 %), cuatro supervivientes en 9–10 y 39 errores de compilación. En historial, 64/75 (85,33 %), diez supervivientes en 9, 10, 54, 70, 108 y 113, uno sin cobertura en 113 y 20 errores de compilación. Cero expiraciones en ambos archivos. Los porcentajes excluyen solo los errores de compilación.
