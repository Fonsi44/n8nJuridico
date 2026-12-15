# H16-GANCHOSJ · #0153

## Skills usadas

- `superpowers:test-driven-development` para reproducir sobre G, comprobar los rojos y corregir por etapas.
- `superpowers:verification-before-completion` para cotejar la entrega, los canales, el estado de los procesos y las puertas.

## Bloqueado

Sin bloqueos pendientes en el corpus focal. Las comprobaciones de procesos usan Node 24.22.2 en Darwin. No se han probado otros sistemas operativos ni clientes interactivos.

## Cambiado

- `herramientas/gancho.mjs` incorpora la base G, reserva por generación, comprueba los grupos de todas las fases y bloquea si falla su limpieza.
- `herramientas/lib/gancho-pretool.test.mjs` incorpora el arnés de G, añade cancelación heredada y los cuatro escenarios de J y refuerza la saturación de stderr.
- `docs/conocimiento/paginas/ganchos.md` documenta el plazo, la generación, la recuperación, la entrega y la comprobación de grupos dentro de D21.
- `tmp_codex/RESULTADO.md` recoge decisiones, alcance de las reproducciones y comprobaciones. Registros en `tmp_codex/salidas/`.

## Encontrado

Base J limpia `c363995c93cae40544e8acf35fb99dcff2abf427`. El diff de `docs/encargos/RECIBOS/20261215_H16-GANCHOSG/` dio SHA256 `05f920015088b9de702d035ced266c07ab79e775005c6609196a10cfb401960b`. Aplicado directamente en J, sin adaptar las tres rutas pese al cambio de base respecto al cotejo en 7f284a7. G y su recibo se conservan. H, I y H11 quedan para el cotejo de coordinación.

### Evidencia anterior a la corrección

- En G, `reserva-0153.mjs` aisló la secuencia 37723 → 37723 y 37724 → 37724 tras confirmar el sucesor. La reproducción usa funciones extraídas. El corpus de J ejecuta los procesos completos en una copia sintética y detiene cada operación de fs inmediatamente antes de su efecto.
- `rojo.txt` mostró dos entradas 44240 y 44247 al reanudar la escritura de A. Las pruebas de confirmar y retirar ya preservaban el fichero de B con PID distintos en G, pero fallaba la exigencia de generación única. No se simuló reutilización real de PID.
- Los dos grupos sin líder conservaron un auxiliar al entrar en limpieza. En G desaparecieron antes de salir en esa ejecución, pero faltó el sondeo. Los tres dobles inertes devolvieron 0 incluso ante fallo o persistencia. No se atribuye al gancho una fuga real por esos dobles.
- El primer montaje mixto agotó el reloj por D32 en rutas protegidas. Se aportó una consulta sintética válida y se detuvo B antes de crear su reserva. En `rojo2.txt` la secuencia mixta pasó ya sobre G, como corresponde a la carencia de cobertura. El anidado registró su auxiliar, observó exit y close exteriores y tardó 12006 ms pese a cancelar, con rechazo distinto del esperado.
- En `focal.txt` la lectura anticipada dejó espacio para 50 bytes de diagnóstico tras 65536 de relleno. Se repite el llenado hasta EAGAIN al lanzar el diagnóstico y se exige solo relleno. En `focal-final.txt` y `todas2.txt` se detectó además un error de sondeo al señalizar con el líder aún por recoger. Se conserva el bloqueo ante cualquier error. Ahora se da a libuv oportunidad de recoger al líder dentro de la misma ventana antes de sondear el grupo.

- En `todas-final.txt` el arnés obtuvo EPERM al observar al huérfano. En `lib-verde.txt` el supervisor bloqueó con diagnóstico de sondeo durante la salida del auxiliar sin líder. Se inicia el sondeo en el siguiente intervalo de 5 ms tras enviar SIGKILL incluso si ya salió el líder. La ausencia siempre requiere ESRCH. El supervisor mantiene el bloqueo ante error y el arnés mantiene en seguimiento los PID con EPERM.

### Decisiones

- Se transmite por IPC el PID original con UUID. La recuperación desvincula el único nombre antiguo antes de sustituir el directorio por otro ya poblado. Abrir con r+ no recrea el pendiente y el descriptor abierto sigue ligado al inodo anterior. Confirmar y liberar requieren el nombre exclusivo en el propio rename o unlink. Un rmdir tardío no puede retirar un directorio ya poblado. Siguen admitiéndose los cerrojos anteriores por PID. Un PID reutilizado que parezca vivo puede demorar la recuperación conservadoramente.
- El reloj monotónico arranca con Node. Evaluación y publicación ordinaria comparten el límite de 7200 ms. Confirmación o diagnóstico llegan hasta 7700 ms. Cada grupo dispone de hasta 300 ms de limpieza con tope absoluto de 7970 ms, dentro de los 8 s. Solo ESRCH al sondear acredita ausencia. Se mantienen los 10 s de ambos clientes. La caché sigue siendo opcional.
- El arnés usa AsyncLocalStorage para registrar cada anidado y heredar señal y límite. Compite la espera completa contra la cancelación, aun con barrera irresoluble. Reserva 1200 ms de los 12000 para rescate. Comprueba cierre, PID y grupos antes de retirar temporales. En la muerte intencionada de A se espera explícitamente al huérfano. El centinela es ajeno al gancho y se recoge aparte.

### Verde focal

`focal-j.txt` recoge los 40 casos en 28763 ms, con 101 observaciones sin PID ni grupos vivos antes de rescatar. Se indica rc, bytes stdout/stderr y duración observada en ms. La ausencia interna se midió en el evento de salida del supervisor para los dos casos sin líder. En el resto, la observación externa es al completar el intento, antes del rescate.

| Caso | rc | stdout/stderr | ms |
| --- | --- | --- | --- |
| B tras escritura, confirmación y liberación obsoletas | 0 cada vez | 136/0 | 301, 288, 294 |
| Solapamiento, primero y segundo | 0, 2 | 147/0, 0/50 | 569, 405 |
| Recuperación y repetición | 0, 0 | 175/0, 0/0 | 254, 119 |
| Sin líder, normal y stdout cerrada | 0, 2 | 136/0, 0/50 | 488, 470 |
| Fallo de señal, sondeo y persistencia | 2 | 0/69, 0/69, 0/75 | 390, 356, 663 |
| Grande drenada y stdout saturada | 0, 2 | 900171/0, 131072/50 | 386, 7308 |
| stderr cerrada y saturada | 2 | 0/0, 0/131072 | 7310, 7727 |
| stdin abierta, precheck colgado y sin close | 2 | 0/50 | 7324, 7319, 7302 |

En los tres traspasos se mató al supervisor A con SIGKILL, sin código ordinario. La única entrada de B y el historial previo se conservaron al reanudar A. B confirmó y retiró el directorio. En la sesión mixta se cotejaron los ids 0, luego solo 0 confirmado con 1 pendiente y finalmente 0 y 1 confirmados.

Sin líder, en ambos cierres seguían vivos grupo y auxiliar. El sondeo dio ESRCH y ambos estaban ausentes a los 467 y 443 ms internos, con el centinela vivo. Los rescates deliberados de reintentos terminaron a los 10813 y 10807 ms. La cancelación anidada recogió el grupo suspendido en 310 ms y cerró el ámbito exterior en 312 ms, sin temporales ni rechazos sin observar. Estos rescates son del arnés.

## Órdenes ejecutadas

Órdenes agrupadas por operación. TMPDIR apuntó a tmp_codex. Se usó context-mode para extraer conclusiones de registros y ficheros grandes.

| Orden | Código y resultado |
| --- | --- |
| `pwd`, `git status --short`, `git rev-parse HEAD`, `node -v`, `uname -s`, `which pnpm`, `which timeout`, `pnpm --version`, `date` | 0 |
| Consultas locales con `ls`, `wc`, `grep`, `sed`, `head`, `tail`, `du`, `git diff --stat`, `git diff --numstat`, `pjm search "0153"` desde el principal | Lecturas filtradas. Faltaban node_modules y la guía de Next al inicio. Consultado su índice tras instalar dependencias. Sin cambios Next |
| `shasum -a 256` sobre diff de G, revisión y reproducción | 0, coinciden las tres huellas de la ampliación |
| `git apply --check` y `git apply` del diff de G | 0, 0 |
| `node tmp_codex/mesa-resto/reserva-0153.mjs` | 0, reprodujo la carrera en G |
| Ediciones locales con heredoc, sed y python3, `node --check herramientas/gancho.mjs` | 0 |
| `GIT_DIR=/nonexistent node --test --test-name-pattern='generación\|grupo \|anidada\|avisos distintos' herramientas/lib/gancho-pretool.test.mjs` y repetición con `avisos distintos\|anidada` | 1 y 1, rojo.txt y rojo2.txt |
| `GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs` | 0 focal1.txt, 0 focal.txt, 1 focal-final.txt, 0 focal-verde.txt y 0 focal-j.txt con el ajuste definitivo, 40/40 |
| `node -e` sobre el registro de stderr | 1 en rojo-stderr.txt, detectó los 50 bytes adicionales |
| `node herramientas/saber.mjs lint` | 1 por 6150 bytes, después 0 y 0 con 6141 bytes y 28 páginas. Avisos previos en CLAUDE.md y DECISIONES.md |
| `cmp` de package.json, web/package.json y pnpm-lock.yaml con el principal, `git check-ignore`, `test ! -e`, dos `timeout 105 rsync -a --exclude=.cache` | 0 cada una. Se repusieron las dependencias ignoradas ausentes como en G |
| `GIT_DIR=/nonexistent node --test --test-name-pattern='grupo sin líder\|huérfano anterior\|generación sustituida\|cancelación anidada' herramientas/lib/gancho-pretool.test.mjs` | 0 en las cinco repeticiones finales, 7/7 cada vez |
| `node --check herramientas/lib/gancho-pretool.test.mjs`, `node --check herramientas/gancho.mjs`, `git diff --check`, `node herramientas/saber.mjs lint` final | 0 cada una |
| `GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs` | 1 en adyacentes.txt por falta de fast-check, 0 en adyacentes2.txt, adyacentes-verde.txt y adyacentes-j.txt, 76/76 en 90121 ms en la última |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 1 en todas.txt por falta de fast-check, 1 en todas2.txt, todas-final.txt y lib-verde.txt por los sondeos descritos. 0 final en lib-j.txt, 406/406 en 90424 ms |
| `pnpm_config_verify_deps_before_run=false pnpm_config_offline=true timeout 280 pnpm verificar --sin-mutantes` | 127 en verificar.txt por falta de tsc. 0 en verificar2.txt, verificar-final.txt y verificar-j.txt. Tipos, lint, cobertura y duplicados pasaron. 89 archivos, 2292 aprobadas, 4 omitidas. Sin Stryker. Solo la puerta general usa el Postgres temporal del verificador en 127.0.0.1:5433 |
| `git status --short`, `git diff --check` | 0. Dos modificaciones y la prueba nueva sin seguimiento. Sin commit ni cambios de rama |

Siguiente paso: coordinación debe auditar J frente a H16-GANCHOSH, H16-GANCHOSI y H11-GANCHO-ADVISOR antes de integrar.
