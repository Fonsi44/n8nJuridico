# H16-GANCHOSL · #0153

## Skills usadas

- superpowers:test-driven-development para los rojos sobre J y los cambios de supervisor y arnés.
- superpowers:verification-before-completion para repetir las sondas y cotejar las puertas y sus salidas.
- cierre-de-sesion en el alcance de Codex, con recibo local y memoria de solo lectura. encargo-codex e integrar-encargo corresponden al coordinador.

## Bloqueado

Nada pendiente. La puerta general pasó al ejecutarla por CLI con la cola compartida. Las pruebas del encargo usan procesos y estado sintético, sin Postgres propio. Sin Stryker ni cambios en los clientes.

## Cambiado

- `herramientas/gancho.mjs` aplica J, reserva la confirmación asíncrona al supervisor y reintenta el sondeo durante la limpieza.
- `herramientas/lib/gancho-pretool.test.mjs` incorpora las pruebas de J, el inventario heredado, la cancelación, el reloj interno y las reproducciones de L.
- `docs/conocimiento/paginas/ganchos.md` conserva J y solo precisa la frontera de confirmación en L (D21).
- `tmp_codex/RESULTADO.md` recoge evidencia y decisiones. Salidas resumidas aquí y registros locales en `tmp_codex/salidas/`.

## Encontrado

Base real de L `0337e6c388c1c334ec3731e863a89e4eccd008af`, posterior al cotejo en b53fd84. SHA256 de `docs/encargos/RECIBOS/20261215_H16-GANCHOSJ/codex.diff` igual a `a4a9b7b8b90c313fd7819c44bf7b8f64352b9bedf25778c710c8b20af40fbc82`. Aplicó limpio en los tres archivos. Las huellas de revisión, reproducción y log coinciden con el análisis. J intacto.

### Rojo y verde

- En rojo1.txt, tras publicar aviso-0 y matar al supervisor con SIGKILL antes de rename, J avanzó de ["1"] a ["1","0"] al soltar al huérfano sin sucesor. El control posterior a confirmar sí pasó. El rescate declaró vacío con líder 41559, grupo -41559 y auxiliar 41563 aún vivos según el observador, recogidos por la salvaguarda independiente. Dos EPERM transitorios provocaron bloqueo de limpieza.
- En rojo2.txt solo se asentó la barrera del participante que rompió el encuentro en cada orden. J aceptó la salida retrasada hasta 8050 ms internos, con 8066 ms exteriores.
- En focal-l.txt el supervisor somete fs.promises.rename tras entrega íntegra, acuse, cierre y limpieza. Se eliminó el confirmador separado. La puerta que reanudaba al auxiliar de J se abre ahora con el único emisor muerto. Sin sucesor se observan por separado JSON completo con aviso-0, salida por SIGKILL y ["1"]. El siguiente intento entrega solo aviso-0, pasa a ["1","0"] y el posterior queda vacío. Tras el efecto de rename ya consta ["1","0"] y no hay reentrega. Con sucesor, la puerta antigua se libera tras adquirir B, quedan intactos su UUID, su pendiente y ["previo"], y solo B deja ["previo","0"]. El rename ya sometido y el unlink de recuperación compiten por el mismo nombre exclusivo. La caché sigue siendo opcional. Se admite repetición si el dueño muere antes del envío.
- El descriptor heredado en spawn mantiene abierto el inventario hasta el alta del hijo o la salida. Se exige EOF, cierre y ausencia comprobada. En la prueba reforzada el supervisor 80163 muere antes de retornar de spawn y antes del alta. El observador independiente vio 80189 y 80215. El rescate señalizó 80163 y 80189, quedó vacío en 99 ms y sobrevivió el centinela 80162. Si no se acredita la recogida se conserva el temporal.
- En los dos fallos concurrentes ambas barreras notificaron señal abortada y temporal aún presente en finally. Se comprobaron procesos ausentes y temporales retirados después. La cancelación anidada tras exit y close tardó 231 ms desde el arranque exterior. El doble inerte acreditó vencimiento de la recogida y conservación del temporal hasta liberarlo expresamente.

### Medición monótona en ms, focal-l.txt

Inicio de Node como origen. Precarga antes de stdin, vencimientos, ESRCH de todos los grupos y código al salir en el mismo reloj. Salida y recogida exteriores se miden desde antes de spawn. Todos los bloqueos siguientes dieron 2, sin vivos antes del rescate.

| Caso | Precarga | Vencimientos | Último ESRCH | Salida interna | Cliente | Recogida |
|---|---:|---:|---:|---:|---:|---:|
| stdin abierta | 17,5 | 7201,5 | 7246,2 | 7246,2 | 7264 | 7265 |
| precheck suspendido | 18,7 | 7201,9 | 7245,0 | 7245,0 | 7259 | 7260 |
| stderr cerrada | 17,9 | 7202,3 | 7245,3 | 7245,3 | 7261 | 7262 |
| stderr llena | 18,8 | 7200,7 y 7701,3 | 7706,9 | 7707,0 | 7721 | 7722 |
| evaluador sin close | 18,6 | 7200,9 | 7239,6 | 7239,7 | 7255 | 7256 |
| stdout llena | 18,8 | 7201,1 | 7244,4 | 7244,5 | 7263 | 7264 |
| rename sin resolver | 18,7 | 7701,0 | 266,4 | 7701,1 | 7716 | 7717 |

El oráculo rechazó el doble de 8060,1 ms aunque llegó en 8081 ms al cliente. Máximo de recogida de los intentos completados 10810 ms incluyendo rescates forzados. Límites independientes de 8000, 10000 y 12000 ms.

### Darwin, repite1.txt a repite5.txt

Cada fila registra salida interna y exterior en ms. Ordinario significa exactamente «PreToolUse: no se pudo completar la comprobación» y salto de línea. El líder había salido con auxiliar y grupo presentes. Ambos ausentes al salir, centinela vivo.

| Vuelta | stdout | rc | Sondeo | Vivos antes del rescate | Diagnóstico | Interno / exterior |
|---|---|---:|---|---|---|---|
| 1 | normal | 0 | ESRCH | [] | vacío | 661 / 706 |
| 1 | cerrada | 2 | ESRCH | [] | ordinario | 580 / 611 |
| 2 | normal | 0 | EPERM → ESRCH | [] | vacío | 718 / 769 |
| 2 | cerrada | 2 | ESRCH | [] | ordinario | 600 / 633 |
| 3 | normal | 0 | ESRCH | [] | vacío | 439 / 475 |
| 3 | cerrada | 2 | ESRCH | [] | ordinario | 582 / 611 |
| 4 | normal | 0 | ESRCH | [] | vacío | 608 / 648 |
| 4 | cerrada | 2 | ESRCH | [] | ordinario | 993 / 1040 |
| 5 | normal | 0 | ESRCH | [] | vacío | 583 / 613 |
| 5 | cerrada | 2 | ESRCH | [] | ordinario | 593 / 626 |

focal2.txt captó EPERM → ESRCH en ambos casos. El oráculo de J exigía ESRCH al primer intento. Ahora admite EPERM intermedio y exige ESRCH final. Los dobles persistentes de señal, sondeo y persistencia exigen 2 con su diagnóstico de limpieza. Sin ampliación de los 300 ms ni del tope absoluto.

## Órdenes ejecutadas

Órdenes agrupadas por operación, desde L con TMPDIR en tmp_codex. T designa herramientas/lib/gancho-pretool.test.mjs, J el recibo y S tmp_codex/salidas. Los tests Node indicados llevan GIT_DIR=/nonexistent.

- 0 en ctx_resume, git status --short, git rev-parse HEAD, git log -1, git diff --stat, git diff --check, shasum -a 256, git apply --stat, git apply --check y git apply del diff J. pjm search "0153" desde el principal, 0.
- Consultas filtradas con ctx_execute, pwd, ls, wc, sed, grep, head, tail, awk, date, node -v, uname, which, git ls-files y python3, 0 por bloque salvo ausencias indicadas. git check-ignore del test 1, nuevo sin seguimiento. ls de node_modules y require.resolve de fast-check 1 al inicio. Sin guía Next local inicial, índice index.md consultado tras reponer dependencias, sin cambios de Next. head de index.mdx 1 por extensión.
- cmp de package.json, web/package.json y pnpm-lock.yaml, test ! -e, git check-ignore y dos timeout 105 rsync -a --exclude=.cache desde el principal, 0. Solo se repusieron las dependencias ignoradas ausentes, sin modificar versiones.
- Ediciones locales con python3, sed -i y cat, 0. node --check del gancho y del test, 0.
- node --test --test-name-pattern='sin sucesor|entre spawn|transitorio' T, 1 rojo1.txt. Patrón 'barrera rota|oráculo', 1 inicial por nombre duplicado y 1 tras corregirlo por los tres motivos esperados, rojo2.txt.
- node --test con patrón 'entre spawn|sin sucesor|sustituida|transitorio|barrera rota|avisos distintos|anidada|sin líder', 0 parcial.txt. Patrón 'entre spawn' reforzado, 0 intervalo.txt. Patrón 'grupo sin líder|sondeo transitorio|grupo inerte', 0 cinco veces, 6/6 cada vez.
- node --test T, 0 focal1.txt, 1 focal2.txt por las dos sondas intermedias, 0 focal-l.txt con 49/49 en 36574 ms.
- node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs, 0 adyacentes.txt con 76/76 en 106146 ms.
- node --test herramientas/lib/*.test.mjs, 0 todas.txt con 415/415 en 105905 ms y 0 todas-l.txt con 415/415 en 91489 ms tras reforzar el intervalo de alta.
- node herramientas/saber.mjs lint, 1 saber.txt por tamaño de ganchos.md, 0 saber2.txt y 0 saber-l.txt con 28 páginas. Versión final 59 líneas y 6142 bytes.
- node herramientas/pesado.mjs estado, 0. pnpm_config_verify_deps_before_run=false pnpm_config_offline=true timeout 280 pnpm verificar --sin-mutantes en context-mode, 1 verificar.txt por EPERM al escribir la cola compartida. Reintento por CLI con salida redirigida y análisis mediante context-mode, 0 verificar2.txt. Tipos, lint, cobertura y duplicados pasaron. 89 archivos, 2310 pruebas aprobadas, 4 omitidas y dos clones TypeScript informados fuera de los archivos del encargo.

Siguiente paso: auditar L frente al dictamen de J y las reproducciones antes de integrar.
