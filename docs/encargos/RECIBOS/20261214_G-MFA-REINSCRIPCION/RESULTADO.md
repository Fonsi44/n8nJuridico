# G-MFA-REINSCRIPCION · 14/12/2026

## Skills usadas

- `superpowers:test-driven-development` para reproducir primero el rechazo en POST y en la validación interna, después los efectos de cada operación.
- `superpowers:systematic-debugging` para aislar la espera de PostgreSQL, corregir la comprobación de la respuesta interna del titular y localizar el exceso de complejidad.
- `superpowers:verification-before-completion` para contrastar las pruebas con PostgreSQL, el estado del worktree, la compilación y el informe de mutaciones.
- De las skills del repositorio, `cierre-de-sesion` remite al ejecutor Codex a este recibo. Redacción e integración corresponden al coordinador.

## Bloqueado

Sin bloqueos. Las seis órdenes de aceptación terminaron con rc 0. La interfaz queda para G-MFA-UI-RECUPERACION. No se hizo commit.

## Cambiado

- `web/lib/cuenta/mfa.ts` amplía la validación estricta, comparte la verificación del factor actual, separa los contextos de alta y sustitución y completa cada paso dentro de la transacción existente.
- `web/lib/cuenta/recuperacion.ts` añade `regenerarCodigosRecuperacion`, que sustituye en el mismo cliente las filas usadas y disponibles de la cuenta bloqueada.
- `web/pruebas/cuenta-mfa.test.ts` cubre POST, validación interna, origen, contador sin factor y alta pendiente. Ajusta las esperas, los plazos y la limpieza de la instrumentación.
- `web/pruebas/cuenta-recuperacion.test.ts` cubre ambos medios de prueba, límites, sesiones, lotes, abandono, caducidad, aislamiento, concurrencia, cifrado, revocación y reversión al fallar escrituras.
- `tmp_codex/RESULTADO.md` recoge el contrato, las decisiones y las verificaciones.

## Encontrado

El worktree se recibió limpio en `48d4f23`. Incluye `ba19ccb` y los cinco archivos autorizados de la web coincidían con esa base. La decisión del propietario de 13/12 consultada con projectmem fija TOTP, diez códigos de un solo uso almacenados por huella y restablecimiento por el titular anotado en actividad. Los dos prechecks no dieron advertencias.

### Contrato comprobado

Se mantiene `POST /api/cuenta/mfa`. La ruta ya distingue `preparar` y delega todo lo demás. Se probó sin modificarla. Los cuerpos son objetos JSON estrictos sin identidad, modo ni semilla enviados por el cliente. No hay conversión de tipos. La caché es `private, no-store`.

| Cuerpo, sin valores sensibles | Respuesta de éxito y efecto |
| --- | --- |
| `{accion:"regenerar",codigo}`, seis cifras | 200 con `{id,correo,codigosRecuperacion}`. Verifica el factor actual y avanza su intervalo. Sustituye el lote, elimina los retos y abre sesión. Conserva la semilla y las otras sesiones. |
| `{accion:"reinscribir",codigo}`, seis cifras o veinte hexadecimales minúsculos | 200 con `{modo:"reinscribir",semilla}`. El formato elige una única vía. Consume el código o avanza el intervalo, invalida los otros retos y guarda la semilla cifrada sin prolongar el plazo. No devuelve cuenta interna, no abre sesión ni cambia cookies. |
| `{accion:"preparar"}` en ese reto | Repite el paso autorizado con la misma semilla. Con solo el primer factor en otro reto devuelve `{modo:"verificar"}` si hay factor confirmado. |
| `{accion:"confirmar",codigo}` en ese reto | Solo admite un TOTP de la semilla pendiente. Responde 200 con `{id,correo,codigosRecuperacion}`. La cuenta interna para la sesión sigue siendo solo `{id,correo}`. |
| `{accion:"recuperar",codigo}` sin sustitución pendiente | Conserva la respuesta `{id,correo}` y el comportamiento previo de consumo individual sin cambiar el factor ni los restantes códigos. |

El contexto de sustitución es `mfa:reinscripcion:<id>:<huella del reto>`. Un sobre de alta ordinaria, otra cuenta u otro reto no se abre. El primer intervalo de la nueva semilla es independiente del anterior y queda consumido. En la prueba se seleccionan dos semillas sintéticas distintas en el intervalo del reloj de PostgreSQL y se comprueba como booleano que el código viejo difiere de los dos admitidos por la nueva.

La primera transacción confirma el consumo o avance y la preparación juntos. Cancelar o dejar caducar pierde esa prueba. Siguen vigentes el factor previo y las demás sesiones. En el reto pendiente las otras acciones se rechazan con 401 sin evaluar una segunda prueba del factor viejo. Se mantiene la ventana común de cinco fallos en cinco minutos para las pruebas fallidas, incluso al renovar el reto. Una fila de contador sin semilla no acredita un factor.

La segunda transacción guarda el factor nuevo y su intervalo, revoca las sesiones anteriores, sustituye el lote, elimina los retos y abre la sesión nueva. Solo tras el COMMIT se publican las cookies. Se provocaron por separado fallos de inserción de códigos y sesión en regeneración y confirmación. Las comparaciones booleanas de factor, intervalo, lote, sesiones, retos y cookies demuestran la reversión al comienzo de ese paso. No resucita la prueba original. También se ensayó el fallo al guardar la semilla inicial por ambas vías.

Se conservaron los errores 400 de cuerpo, 401 de verificación, 403 de origen, 429 de límite y 503 genérico «No se pudo completar el acceso.». Sin migraciones, cambios de cookies, controles, permisos, interfaz ni reglas del titular o del 403 múltiple. Sin instalación, llamadas a terceros, acceso manual al archivo de entorno ni operaciones Git de integración.

## Órdenes ejecutadas

Órdenes desde el worktree con `TMPDIR="$PWD/tmp_codex"`, caché de tsx y telemetría de Next desactivadas. Salidas largas en `tmp_codex/salidas/`. Las comprobaciones largas llevan `timeout -k 6s 285s` por fuera de la orden, incluida la espera en la cola.

### Lecturas y preparación

- rc 0 · `pwd`, `git status --short`, `git rev-parse --short HEAD`, `git log -3 --oneline`, `git merge-base --is-ancestor ba19ccb HEAD`, `git diff --stat ba19ccb HEAD -- web/lib/cuenta web/pruebas/cuenta-*.ts web/app/api/cuenta/mfa` y consulta del historial de los cinco archivos.
- rc 0 · `mkdir -p tmp_codex/salidas`, `node -v`, `pnpm -v`, consultas de disponibilidad con `command -v` y `ls`. Node v24.22.2, pnpm 12.8.1. Consultas de solo lectura con `cat`, `rg`, `grep`, `sed`, `head`, `tail`, `nl` y `wc` sobre reglas, skills, documentación, guía local de Route Handlers, fuentes, pruebas, migraciones, cola, configuración y salidas.
- rc 0 · `rg -ni 'G-MFA-UI-RECUPERACION|regenerar códigos|reinscribir' docs/`. Revisados plan 3, spec, D7, D33, D35, tarjetas, revisión de G-MFA-RECUPERACIONB, trampas y redacción de encargos.
- rc 0 cada una · En `/Users/fonsi/Documents/n8nJuridico` se ejecutaron `pjm brief`, `pjm search "segundo factor"`, `pjm precheck web/lib/cuenta/mfa.ts` y `pjm precheck web/lib/cuenta/recuperacion.ts`. Sin escritura en projectmem.
- rc 0 · Consultas de `node herramientas/pesado.mjs estado`. Las búsquedas opcionales de un nombre de documentación de Stryker, de configuración local de Prettier y de un informe previo no encontraron coincidencias (glob o grep 1). Se usaron la configuración y las dependencias instaladas de la web.
- rc 0 · Edición por parches y bloques de texto, `node --input-type=module` para plazos de Vitest y formato con Prettier local de los fragmentos añadidos. `git diff --check` sin incidencias.

### Ciclos de pruebas

En la tabla, `T` representa `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `M` es `pruebas/cuenta-mfa.test.ts` y `R` es `pruebas/cuenta-recuperacion.test.ts`.

| Salida | Orden | rc | Observación |
| --- | --- | ---: | --- |
| rojo1 | `T M -t 'regenerar\|reinscribir'` | 1 | Cuatro rojos. Las dos acciones daban 400 en POST y en confirmarReto antes de comprobar el reto ausente (401). |
| verde1 | misma | 0 | 4/4 tras ampliar los esquemas. |
| rojo2 | `T M R -t 'regenerar\|contador solo no permite'` | 1 | Cinco rojos. No se registraban los cuatro fallos y regenerar devolvía 401 en vez de 200 o 503. |
| verde2 | misma | 0 | 8/8. |
| tipos-previos | `pnpm -C web typecheck` | 0 | Comprobación intermedia. |
| rojo3 | `T M R -t 'reinscribir'` | 1 | Doce rojos. Inicio a 401, contador 2 en vez de 4, preparación de sobre ajeno a 200 y una espera de bloqueo no observada. |
| rojo3b | `T R -t 'en paralelo\|relee la membresía'` | 1 | Al refrescar la instantánea estadística del cliente de prueba con pg_stat_clear_snapshot se observó el bloqueo real. La concurrencia dio dos 401 en vez de un 200 y un 401. El precedente pasó. |
| verde3 | `T M R -t 'reinscribir'` | 1 | 14/15. El test comparaba el resultado del servicio del titular con el envoltorio HTTP. Se corrigió la expectativa del test. |
| verde3b | misma | 0 | 15/15. |
| typecheck, typecheck2 | `pnpm -C web typecheck` | 0, 0 | Sin errores. |
| lint, lint2 | `pnpm -C web lint` | 1, 0 | Complejidad 12 frente al máximo 10. Se movió la validación del paso de alta a confirmarAlta y se mantuvo el control. |
| focal | `T M R pruebas/cuenta-invitaciones.test.ts` | 0 | 72/72, tres archivos, 9,21 s. |
| suite | `T` | 0 | 439/439, 50 archivos, 26,77 s. |
| build | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0 | Next 16.5.1, 25/25 páginas, ambas rutas MFA compiladas. |
| mutacion | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'lib/cuenta/mfa.ts,lib/cuenta/recuperacion.ts,app/api/cuenta/mfa/route.ts'` | 0 | Arranque en seco 127 pruebas, 305 mutantes, 2 min 8 s. |

### Mutación y limpieza

rc 0 · `cd web && node --input-type=module` leyó `reports/mutation/mutation.json`, contrastó los tres textos fuente con el disco y comprobó el umbral individual. Se dividieron los eliminados por la suma de eliminados, supervivientes, agotados y sin cobertura. Los errores de compilación quedan fuera. Los seis tiempos agotados permanecen en el denominador y ninguno suma como detección.

| Fuente | Eliminados | Sobreviven | Agotados | Sin cobertura | Error de compilación | Solo eliminados |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `lib/cuenta/mfa.ts` | 114 | 2 | 3 | 1 | 89 | 114/120 = 95,00 % |
| `lib/cuenta/recuperacion.ts` | 64 | 0 | 3 | 0 | 14 | 64/67 = 95,52 % |
| `app/api/cuenta/mfa/route.ts` | 7 | 0 | 0 | 0 | 8 | 7/7 = 100 % |

Quedaron dos literales supervivientes en mfa.ts líneas 57 y 63 y otro sin cobertura en la 61. Los agotamientos corresponden a mfa.ts líneas 68, 94 y 97 y recuperacion.ts líneas 72 y 80 (dos en la 80). Son líneas preexistentes.

- rc 0 en cada censo · `docker exec n8njuridico-db-1 psql -X -U chat -d web -Atc "select nspname from pg_namespace where nspname ~ '^web_prueba_[0-9a-f]{24}$' order by 1"`. El primer recuento y el censo anterior a las comprobaciones finales daban 41 esquemas preexistentes. Se observaron 42 durante Vitest y 41 al terminar las pruebas. Durante Stryker se observaron 46 y al final 44.
- rc 0 · `find web/.stryker-tmp -type d -name 'web_prueba_*'` y muestreos del almacén de su sandbox antes de que terminara. `sed`, `sort -u` y `comm` confirmaron que los tres esquemas adicionales figuraban en ese sandbox y ninguno en los dos censos previos. No se atribuyeron esquemas por la hora o el prefijo solos.
- rc 0 · Dos ejecuciones de `node --input-type=module` con `docker exec -i n8njuridico-db-1 psql -X -qAt -v ON_ERROR_STOP=1 -U chat -d web`. La primera verificó base y propietario web, 39 tablas y las cuatro del flujo en cada esquema propio. La segunda revalidó la atribución y, ya cerrado el sandbox, aplicó la limpieza de aislamiento con `SET LOCAL ROLE web` y `DROP SCHEMA` con CASCADE exclusivamente a esos tres esquemas de pruebas en una transacción. Quedaron cero de esos tres.
- rc 0 · `cmp tmp_codex/salidas/esquemas-antes.txt tmp_codex/salidas/esquemas-fin.txt` confirmó los mismos 41 nombres previos. `git diff --check`, `git diff --stat --cached` y `git status --short` confirmaron el alcance, sin cambios en el índice.

Siguiente paso: el coordinador audita la entrega y coordina G-MFA-UI-RECUPERACION.
