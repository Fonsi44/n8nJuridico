# H16-GANCHOSG · #0153 · PreToolUse

## Skills usadas

- `superpowers:test-driven-development` para reproducir los defectos con el gancho E y fijar los oráculos antes de cambiarlo.
- `superpowers:verification-before-completion` para comprobar los códigos, los tiempos, los procesos, la documentación y el árbol final.

## Bloqueado

Ninguna puerta pendiente. El primer intento de verificación no pudo abrir el ticket de la cola desde el subproceso de context-mode. La misma orden por CLI con la cola compartida y salida redirigida pasó. Se resumió con context-mode.

## Cambiado

- `herramientas/gancho.mjs` parte de E y separa evaluación, publicación, diagnóstico y confirmación bajo el reloj del supervisor. Fija el PID por IPC.
- `herramientas/lib/gancho-pretool.test.mjs` unifica el rescate de todas las invocaciones y verifica cierres, saturación, orfandad, concurrencia y reintentos.
- `docs/conocimiento/paginas/ganchos.md` documenta el contrato de PreToolUse y abrevia texto contiguo para respetar los topes de D21.
- `tmp_codex/RESULTADO.md` recoge el cotejo y las pruebas. Los registros están en `tmp_codex/salidas/`.

## Encontrado

- Base de G `96679e36be51db6a954a67d63599137f3e2770d7`, inicialmente limpia. SHA256 de `docs/encargos/RECIBOS/20261215_H16-GANCHOSE/codex.diff` igual al previsto, `fc4824ee9c12bf3d9e297aa8de27a8c929042fb35b0169d16fa8a2f0f583a7ce`. Se aplicó sin adaptar los dos archivos. No se modificaron E, las políticas ni los clientes. Los dos plazos siguen en 10 s.
- Rojo sobre E en `rojo3.txt`. Con stdout sin consumo y stderr saturada intervino el rescate a los 12 s. Al cerrar stderr quedaron vivos evaluador y precheck (65685 y 65694) tras salir el supervisor. Al matar al supervisor 65669 antes de reservar apareció el titular 1. En `rojo4.txt` E aceptó una salida truncada dentro del evaluador.
- El nuevo arnés ya rescataba las repeticiones en el rojo. Para verificar también la omisión de E se reconstruyó su diff en un temporal y se instrumentó solo la prueba antigua con SIGSTOP y un vigilante externo. En ambas posiciones fue necesario matar al supervisor a los 12 s (77192 y 77195). Sonda complementaria posterior al primer verde, con el gancho original de E. Se retiró la copia.
- El reloj arranca con Node. Evaluación y publicación comparten el corte absoluto de 7500 ms. El margen hasta 7850 ms admite diagnóstico o confirmación. El resto hasta 8000 ms permite recoger el último grupo. Cada fase termina por fallo, vencimiento o acuse más cierre correcto, y siempre recoge su grupo antes de continuar. El supervisor nunca escribe directamente en el cliente. Se aísla NODE_OPTIONS en los auxiliares de salida y caché porque el primer verde mostró que una precarga del evaluador podía contaminar el diagnóstico.
- Se cotejan los bytes del protocolo antes de publicarlo. El silencio permitido se conserva. Una escritura parcial no se reintenta. La confirmación de caché es opcional tras el éxito, como en E. Si falla antes del renombrado, puede repetirse el aviso. La recuperación mantiene el criterio de PID vivo de E, con la limitación habitual de posible reutilización de PID.
- El arnés observa la primera porción sin reanudar el canal. En los primeros rojos el propio listener de lectura podía drenar la tubería. Se corrigió y se amplió el mensaje no consumido a más de 5 MB de JSON. Otro intento publica en esa sesión mientras se comprueba que la reserva del primero sigue intacta. Tras fallar el primero se entrega el aviso una vez.
- En `focal.txt` las 86 comprobaciones de procesos dieron cero vivos antes del rescate. Solo los dos reintentos detenidos expresamente requirieron rescate. Ambos dejaron cero vivos y se comprobó la retirada de sus temporales. La prueba de orfandad mata deliberadamente al supervisor antes de reservar.

### Duración por caso

Milisegundos redondeados de `focal.txt`. El caso incluye la preparación y las repeticiones. La última columna mide la primera ejecución del gancho o el rescate deliberado. El registro conserva cada PID y cada ejecución por separado.

| Caso | Total ms | Gancho o rescate ms |
| --- | ---: | ---: |
| herramienta bloquea entradas inválidas sin revelar el contenido | 913 | 106 |
| herramienta conserva la denegación D18 | 104 | 103 |
| bash bloquea entradas inválidas sin revelar el contenido | 1017 | 110 |
| bash conserva la denegación D18 | 121 | 120 |
| codex bloquea entradas inválidas sin revelar el contenido | 1085 | 125 |
| codex conserva la denegación D18 | 149 | 147 |
| codex permite una orden inocua sin emitir decisión | 98 | 97 |
| una excepción al evaluar una orden oculta la traza y bloquea | 141 | 139 |
| un fallo de carga queda aislado en las tres entradas | 417 | 132 |
| descarta salida parcial y responde una vez: sin cierre | 129 | 127 |
| descarta salida parcial y responde una vez: cierre al vencer | 129 | 127 |
| descarta salida parcial y responde una vez: error de arranque | 95 | 94 |
| una inicialización que termina con cero antes de evaluar no autoriza la acción | 735 | 134 |
| la salida ordinaria llega completa y en orden aunque exceda el búfer de la tubería | 719 | 575 |
| un fallo tras preparar la salida tampoco consume la lección | 796 | 371 |
| recupera un cerrojo abandonado y conserva el de un titular vivo | 1255 | 826 |
| recupera también el directorio vacío de versiones anteriores | 570 | 407 |
| ediciones simultáneas deduplican por sesión, máximo cinco y reinicio tras compactar | 916 | 448 |
| una salida truncada dentro del evaluador no se publica ni confirma | 781 | 362 |
| un huérfano anterior a la reserva conserva la identidad original | 770 | 271 |
| bloqueo con stdin abierta | 8309 | 7665 |
| bloqueo con pjm que ignora SIGTERM | 8192 | 7664 |
| bloqueo con stderr cerrada | 8177 | 7664 |
| bloqueo con stderr llena | 8182 | 7666 |
| bloqueo con evaluador sin close | 8145 | 7594 |
| stdout llena deja el aviso recuperable | 8192 | 7681 (concurrente 830) |
| stdout cerrada deja el aviso recuperable | 1120 | 649 |
| rescate del reintento 1 suspendido | 12321 | 12017 |
| rescate del reintento 2 suspendido | 12808 | 12017 |
| plazos reales y rescate | 12838 | — |

## Órdenes ejecutadas

Se usó `TMPDIR="$PWD/tmp_codex"`. Agrupo las consultas y repeticiones por orden. Las salidas extensas se filtraron con context-mode. Los nombres de registros son relativos a `tmp_codex/salidas/`.

| Orden o tanda | Salida y resumen |
| --- | --- |
| `pwd`, `git status -sb`, `git rev-parse HEAD`, `node -v`, `uname`, `which pnpm docker docker-compose timeout` | 0 en las consultas de entorno. Node 24.22.2 en Darwin |
| `wc`, `head`, `tail`, `grep`, `sed`, `cat`, `nl`, `find`, `ls` para AGENTS, mapa, páginas, skills, revisión y corpus, recibo E, guías, clientes, fuentes, pruebas y registros | 0 en consultas útiles. Sin coincidencias hubo grep 1. ls de dependencias ausentes y grep de la ruta antigua de la guía dieron 1 o 2. Se leyó la guía de runtimes en el principal |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm precheck herramientas/gancho.mjs` | 0, consulta de memoria |
| `shasum -a 256 $R/codex.diff`, `git apply --stat $R/codex.diff`, `git apply --check $R/codex.diff`, `git apply $R/codex.diff` con R igual al recibo de E | 0 cada una. Suma cotejada otra vez al terminar |
| `cmp` de package.json, web/package.json y pnpm-lock.yaml con el principal, `git check-ignore node_modules/ web/node_modules/`, `timeout 100 rsync -a --exclude=.cache` de ambas instalaciones ignoradas | 0 cada una. Dependencias locales de verificación como en E |
| `python3`, `cat`, `sed -i.bak`, `mv`, `rm` de temporales propios, `node --check` del gancho y la prueba | 0 en las tandas de edición y sintaxis |
| `GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs` sobre E | 1 en rojo.txt, rojo2.txt y rojo3.txt. Se corrigieron una ruta del doble y el drenaje involuntario. Rojo estable con los cuatro fallos de proceso o canal detallados arriba |
| `GIT_DIR=/nonexistent node --test --test-name-pattern='truncada\|descarta' herramientas/lib/gancho-pretool.test.mjs` | 1 en rojo4.txt. E devolvía 0 al truncar |
| `mkdir -p`, `git show HEAD:herramientas/gancho.mjs`, `patch -s -p1`, `python3` en la copia temporal de E. `GIT_DIR=/nonexistent SUSPENDER=1` y `SUSPENDER=2 timeout 25 node --test --test-name-pattern='sonda E'` | Preparación 0. Cada prueba falló, un fallo por ejecución en reintento-e1.txt y reintento-e2.txt. El wait conjunto dio 0 |
| `GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs` sobre G | 1 en verde1.txt por precarga y captura del prefijo parcial. 0 en verde2.txt y focal.txt, 30/30 en 23,83 s en la última |
| `GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs` | 0 en relacionadas.txt, 76/76 |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 0 en lib.txt, 396/396 |
| `node herramientas/saber.mjs lint` | 1 en saber.txt y saber-final.txt por tamaño y cómputo del salto final. 0 en lint.txt, 28 páginas. Avisos de topes de CLAUDE.md y DECISIONES.md |
| `test -w` de la cola, `docker info --format '{{.ServerVersion}}'`, `ps -ax -o pid,ppid,etime,comm` | Escritura de cola 1 desde context-mode y 0 por CLI. Docker 0. ps denegado, tubería 0. Las pruebas verifican los PID directamente |
| `pnpm_config_verify_deps_before_run=false pnpm_config_offline=true timeout 280 pnpm verificar --sin-mutantes` | 1 en verificar.txt por EPERM de la cola. 0 en verificar-cli.txt con Postgres temporal del verificador en 127.0.0.1:5433. Tipos, lint, cobertura y duplicados pasaron. 89 archivos, 2292 pruebas aprobadas, 4 omitidas. Sin Stryker |
| `git diff --stat`, `git diff --numstat`, `git diff --check`, `git status --short`, `wc -lc`, `find tmp_codex/salidas` | 0. Solo los tres archivos previstos en el árbol, incluida la prueba nueva sin añadir. Cero directorios temporales de pruebas pendientes |

Siguiente paso: coordinación audita el diff y la prueba nueva y coteja el orden de integración con H16-GANCHOSF y H11-GANCHO-ADVISOR.
