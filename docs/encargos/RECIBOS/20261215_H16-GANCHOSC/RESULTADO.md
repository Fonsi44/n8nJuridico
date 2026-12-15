# H16-GANCHOSC · PreToolUse

## Skills usadas

- `superpowers:test-driven-development` para reproducir los fallos con procesos reales antes de cambiar el gancho, corregir el doble de pjm y comprobar el verde.
- `superpowers:verification-before-completion` para repetir las comprobaciones sobre la versión final y contrastar códigos, tiempos y procesos.

## Bloqueado

- Con `GIT_DIR=/nonexistent` pasan 368 de 369 pruebas de herramientas. La única que falla es la preexistente de `herramientas/lib/codex.test.mjs:815`. Su función `g` (línea 821) hereda GIT_DIR y `git init` intenta escribir en /nonexistent. El sistema lo impide. El archivo queda fuera del encargo.

## Cambiado

- `herramientas/gancho.mjs` supervisa herramienta, bash y codex desde antes de leer stdin, valida el objeto en un hijo y retiene stdout hasta el cierre correcto. Los errores y el vencimiento producen solo el diagnóstico fijo en stderr y código 2.
- `herramientas/lib/gancho-pretool.test.mjs` añade diez pruebas con procesos Node, casos D18, excepción, stdin abierto y precheck bloqueado. El arnés comprueba ambos PID y reserva 12 s para recuperar las pruebas.
- `tmp_codex/RESULTADO.md` recoge evidencias y límites.

## Encontrado

- #0153 y evt_c08c8eec3137408fa9a6 distinguen la entrada anómala deliberada del riesgo de excepción o demora. No hay evidencia de envío de JSON truncado por el cliente.
- Rojo válido antes de tocar el gancho, 6 fallos y 4 aciertos. La entrada vacía devolvía 0, la excepción 1 y ambas esperas llegaron al rescate de 12 s. En una primera pasada el pjm de prueba usó require en un paquete ESM y terminó prematuramente. Se corrigió con process.getBuiltinModule y se repitió el rojo.
- Verde final con GIT_DIR inválido, 10/10. Espera de stdin 8070 ms y Edit 8082 ms. En la tanda completa 8051 y 8040 ms. El auxiliar registró PID y PPID, y ambos desaparecieron. Sin GIT_DIR forzado, 8215 y 8067 ms. Los tiempos se miden desde el lanzamiento hasta el cierre, incluido el arranque de Node.
- Se usó fork y un canal privado para entregar la acción sin opción pública ni variable de excepción. Se descartó la versión inicial con import.meta.main para cubrir también las primeras versiones de Node 24. En POSIX, SIGKILL al grupo alcanza a pjm aunque ignore SIGTERM. El supervisor espera close del hijo y comprueba el reloj monotónico antes de publicar. Las acciones ajenas a PreToolUse siguen en el proceso original. D18, D32 y los avisos previstos conservan su política. Las órdenes analizadas son datos.
- La tarjeta excluye Postgres para las pruebas específicas. La verificación general usó el mecanismo de base temporal Docker local de herramientas/verificar.mjs y herramientas/lib/postgres.mjs. Sin Stryker global. El patrón de stryker.herramientas.json cubre herramientas/lib/*.mjs y excluye tests. herramientas/gancho.mjs queda fuera.
- El worktree carecía de node_modules. Tras cotejar paquete y lockfile se copiaron las dependencias ignoradas desde el repo principal al worktree. Se evitó descargar paquetes y se conservó el control de la cola de pesados. Los recibos locales están en tmp_codex/salidas/.

## Órdenes ejecutadas

Con TMPDIR en tmp_codex y límite de 285 s por tanda. Se agrupan consultas de lectura repetidas.

| Orden o sonda | Código y resultado |
| --- | --- |
| pwd, mkdir -p tmp_codex/salidas, git status --short, uname, which, node -v, pnpm --version, pnpm store path | 0 |
| wc, awk, sed, grep, head, tail, find, ls, du y ps para reglas, skills, documentación, fuentes, procesos y recibos | 0 en las consultas de lectura. ls y find dieron 1 al buscar dependencias ausentes y grep 1 en búsquedas sin coincidencias |
| En el repo principal, pjm search 'ganchos fallan abiertos', pjm search evt_c08c8eec3137408fa9a6, pjm search 'anómala', pjm search '0153' y pjm precheck de ambos archivos | 0. La búsqueda por número recuperó la precisión |
| Sondas de node herramientas/gancho.mjs con Bash D18 en las tres acciones | 0 en las tres, JSON deny |
| Sonda bash con command objeto antes del cambio | 1 con excepción |
| mktemp, chmod, pjm de prueba, sonda Edit, comprobación de typeof require y limpieza del temporal | 0, require indefinido |
| GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs | 1 en rojo.txt, 1 en rojo2.txt corregido, 0 en verde.txt y 0 en verde-fork.txt final |
| node --test herramientas/lib/gancho-pretool.test.mjs | 0, 10/10 |
| Sonda node --input-type=module con precarga de salida parcial y error del hijo | 0, verificó rc 2, stdout vacío y stderr exacto |
| GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs | 1 por falta de fast-check, 0 tras preparar dependencias, 76/76 |
| cmp de package.json y pnpm-lock.yaml, rsync -a de node_modules sin cachés y node -p de require.resolve | 0 |
| GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs | 1, 368/369, véase Bloqueado |
| node herramientas/saber.mjs lint | 0 en ambas pasadas, 28 páginas. Avisos de tamaño de CLAUDE.md y docs/DECISIONES.md |
| pnpm verificar --sin-mutantes | 1 al intentar descargar dependencias. Con pnpm_config_verify_deps_before_run=false y pnpm_config_offline=true, 1 por EPERM de context-mode en la cola. Misma orden por CLI con salida a verificar3.txt leída con context-mode, 0. Pasaron tipos, lint, cobertura y duplicados. 88 archivos, 2167 pruebas aprobadas y 4 omitidas |
| node --check de ambos archivos y git diff --check | 0 |
| env -u GIT_DIR node --test herramientas/lib/*.test.mjs | 0, 369/369, incluidos ambos plazos en 8033 y 8060 ms |

Siguiente paso: auditar H16-GANCHOSC y tramitar aparte el aislamiento de GIT_DIR en la prueba de codex.test.mjs.
