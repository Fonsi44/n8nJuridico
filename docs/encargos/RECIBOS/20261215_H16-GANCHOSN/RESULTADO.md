# H16-GANCHOSN · #0153

## Skills usadas

- superpowers:test-driven-development para los rojos de barrera, primer envío y rastro incompleto, el cambio mínimo y la segunda pasada tras el refactor.
- superpowers:verification-before-completion para cotejar L, las pruebas con Git inaccesible, los plazos, los residuos y los códigos de salida.
- Los flujos de encargo e integración del repo corresponden al coordinador. Codex cierra en este recibo.

## Bloqueado

pnpm verificar --sin-mutantes no terminó en el límite por ejecución. Con dependencias locales la primera tanda pasó tipos y lint y venció en cobertura tras esperar la cola. La siguiente venció en la cola compartida (ticket 33). Sin resultado completo de cobertura ni duplicados. Se usó el flujo de Postgres temporal del verificador, restringido a Docker 127.0.0.1:5433. Tras SIGTERM no pude confirmar el borrado de la base temporal del primer reintento. El verificador contempla la recogida de huérfanas de más de seis horas. No intervine en bases ni turnos ajenos.

## Cambiado

- docs/conocimiento/paginas/ganchos.md · aplicación literal de L.
- herramientas/gancho.mjs · aplicación literal de L.
- herramientas/lib/gancho-pretool.test.mjs · corpus de L, barreras antes y después del alta, observación independiente, bajas por ESRCH, doble de reutilización y cronología por fase.
- tmp_codex/RESULTADO.md · este recibo. Trazas locales en tmp_codex/salidas/.

## Encontrado

### Procedencia e identidad

HEAD inicial 13627993bf5c0ad67c3932d92b1967fc7d56c335, árbol limpio. El recibo 20261215_H16-GANCHOSL indica base 0337e6c388c1c334ec3731e863a89e4eccd008af, 1322 líneas de cambio (16+15, 246+41, 1004+0) y SHA256 del ENCARGO f71139f145f78f1420ad713d154d23f1a52f99e6ae50f0779b3befb8ec82e6ff, verificados. REVISION y resto-l-revision coinciden en los dos P2 y el P3. El antecedente fd8f36c corresponde al chequeo de coordinación. En este HEAD también pasó git apply --check antes de aplicar L.

SHA256 cotejados antes de aplicar, todos iguales al encargo.

- codex.diff 28a7e2f4b8e36eddcce0c2f2e4780925761914309556a93831fb5dace4ad6127
- regla-corpus-0153-arnes-l.md f0375da7fdf510f37b8db5bd665bbc884a7409cdb428b4794e7d2d8021e5388a
- resto-l-revision.md 2ee26f56c5715ecaff93af7d00d8e22517d26f848ffecbdf430c11678015cdf1
- coord-alta.mjs 52f04cd4a36aeb693fd50685d11e28d1ff0a7e481c54e6d6e725c6b24110f046
- coord-alta.log 72f4d9857747c48d84cbd86c20d10e87176a54516d3c3d209b064f74df147380

Blobs previos 943c417 y 7541622 conforme al índice del parche. Tras aplicar L, cc8f5eb y 2308e20, test f4c8c42. SHA256 iguales al aplicar y al terminar N.

- ganchos.md 7d89857011b9223845bfd8d769366d22b72f0a1aafde7ab40280401eda6442c3
- gancho.mjs 47a6adf9cbdc64694b3dd03a24ce6f0b9723efb91a568176aa8c8f5898a451ef

### Rojos sobre L

- rojo-n.txt. Con los casos nuevos, ambos intervalos encontraron alta y cuerpo sin la barrera previa. Líderes 50526 y 50581, centinelas 50486 y 50540. El rescate ordinario recogió una tarea a 76 y 74 ms respectivamente. Estos rojos prueban la ausencia de la barrera, no una fuga posterior al alta.
- rojo-coord-n.txt. Reproducción adicional con el arnés de coordinación sin modificar. Tras matar al supervisor 28264 se mató también al líder 28345 como estímulo para forzar EOF. A 148 ms el rescate informó vacío y a 150 ms recogió una tarea. El observador aún vio -28345 y auxiliar 28529, centinela 28259. Intervino la salvaguarda externa después de fallar la aserción. Reproduce el par 5691/5692 del log de apoyo. En N se observa al líder sin crear auxiliares en ese intervalo.
- rojo-n.txt. Para ensayar el bucle de L se extrajeron sondeo y envío con inyección del doble, conservando el recorrido histórico y enviados. Tras ESRCH de -101 y EPERM de -202, el doble recibió SIGKILL para ambos. La deduplicación evitaba sólo la repetición.
- rojo-diag.txt. Código 2 a 7722 ms, 131072 bytes de relleno. Grupos 52290 y 56716. Al recortar la traza al evaluador (vencimiento 7200,83 y extinción 7211,67 ms), comprobarPlazo aún la aceptó. Falló la contraprueba por falta de excepción.

### Verdes de N

Medidas monótonas en ms de archivo-final.txt. EOF desde el inicio del caso, recogida desde el intento y fases desde el arranque del supervisor. Se mantienen los techos internos de 8000, cliente de 10000 y rescate de 12000.

- Antes del alta, líder y grupo 39683, centinela 39680. Se cortó sólo al supervisor en la barrera. El líder detecta la pérdida de su padre y sale por sí mismo, con tope de 1500 ms en la espera. EOF y recogida a 69 ms, cero altas, cuerpos, intentos de spawn auxiliar y señales del rescate. El observador comprobó ausencia de líder y grupo.
- Tras el alta, líder y grupo 39739, auxiliar 39798, centinela 39701. El cuerpo tomó copia del registro completo al entrar, antes de permitir el primer auxiliar. Con el supervisor muerto y EOF a 90 ms seguían vivos los tres identificadores. El rescate leyó su propio registro y señaló únicamente el grupo 39739. A 96 ms no quedaban procesos. En ambos casos se recogió una tarea, se retiró el directorio, el centinela seguía vivo y no intervino la salvaguarda. El observador no aporta PID al inventario. En la cancelación anidada la tarea interior terminó a 150 ms y las dos exteriores a 151 ms.
- Doble exclusivo, sin llamadas al sistema para los PGID simulados. Traza [[-101,0],[-202,0],[-202,0],[-202,"SIGKILL"],[-202,0]]. El histórico conserva ambos. La retirada tras ESRCH sobrevive a la reutilización. EPERM mantiene elegible el segundo grupo. Se incorporan también las bajas que el supervisor anotó al sondear.
- Evaluador 3853 arrancó a 32,47, venció a 7201,83 y desapareció a 7218,53. EAGAIN al escribir un byte a 7219,98. Diagnóstico 21948 arrancó a 7220,67, venció a 7701,66 y desapareció a 7707,56. Registro lateral tiempos, salida interna 7707,86, código 2, cliente 7738, recogida 7741 con una tarea, sin vivos previos. Supervisor 3841 y auxiliar 3866. stdout vacío, stderr sólo 131072 bytes de relleno. La traza recortada fue rechazada.

## Órdenes ejecutadas

TMPDIR=$PWD/tmp_codex. Salidas largas filtradas mediante context-mode. D=docs/encargos/RECIBOS/20261215_H16-GANCHOSL, F=herramientas/lib/gancho-pretool.test.mjs, S=tmp_codex/salidas. Consultas y ediciones agrupadas por operación.

- pwd, git status --short, git rev-parse HEAD, node -v, which pnpm, uname -s, lectura con grep, head, sed, wc y ls de reglas, skills, documentación, recibo, apoyos y código, 0. Darwin, Node v24.22.2. Un filtro sed inicial inválido se corrigió con grep (tubería rc 0). pjm search 0153 en el principal, 0.
- shasum -a256 de entradas, git hash-object, git apply --numstat, git apply --check (dos veces), git apply $D/codex.diff, git hash-object y shasum -a256 tras aplicar, 0 cada uno.
- python3 sobre $F para casos y extracción, implementación y refactor, 0 en las tres tandas.
- GIT_DIR=/nonexistent node --test --test-name-pattern='rescate entre spawn|primer envío|plazos reales y rescate bloqueo con stderr llena' $F, 1 (0/3). El patrón no seleccionó el subtest de stderr. GIT_DIR=/nonexistent node --test --test-name-pattern='plazos reales y rescate' $F, 1 (9/11, subtest y padre).
- GIT_DIR=/nonexistent node --test --test-name-pattern='rescate entre spawn|alta' $S/coord-alta.mjs, 1 (0/1).
- GIT_DIR=/nonexistent node --test --test-name-pattern='rescate entre spawn|primer envío|plazos reales y rescate' $F, 0 dos veces (14/14, 11618 y 11373 ms). GIT_DIR=/nonexistent node --test $F, 0 dos veces (51/51, 56141 y 34991 ms).
- node herramientas/saber.mjs lint, 0, 28 páginas. Avisos de tamaño de CLAUDE.md y docs/DECISIONES.md.
- GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs, 1 (60/61). GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs, 1 (421/423). Faltaba fast-check en ganchos y mutantes. pnpm verificar --sin-mutantes, 1 por DNS al intentar reponer dependencias desde el registro.
- Diagnóstico de entorno. ls de rutas ausentes, 1, ps denegado en la consulta de procesos (tubería rc 0). cmp de package.json, web/package.json y pnpm-lock.yaml frente al principal, git check-ignore y which rsync timeout, 0. timeout 105 rsync -a --ignore-existing --exclude=.cache --exclude=.pnpm-store desde los node_modules del principal a las dos rutas ignoradas del worktree, 0 y 0. node -e "require('fast-check')", 0.
- GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs, 0 (76/76 en 101802 ms, adyacentes2.txt).
- GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs, 0 (446/446 en 100528 ms, lib2.txt). Sin intervención externa. Grupos 46636 y 46681, auxiliar 46701, centinelas 46603 y 46673. Evaluador 37864, diagnóstico 40255, fin interno 7706,39 ms y cliente 7731 ms.
- pnpm_config_verify_deps_before_run=false pnpm_config_offline=true timeout 280 pnpm verificar --sin-mutantes, 124 (verificar2-n.txt). Misma orden con timeout -k 6 290, 124 (verificar3-n.txt). node herramientas/pesado.mjs estado, 0 en las seis consultas. Sin saltar la cola ni lanzar mutantes.
- git diff --check, git apply --reverse --check --exclude=$F $D/codex.diff, git hash-object, shasum -a256, git rev-parse HEAD, git status --short y find de residuos pretool-*, 0. Ningún directorio de intento restante. HEAD sin cambios, sólo las tres rutas previstas en el estado de Git. SHA256 final del test 1892d4ddfbd8eb86b633f183571da1d5b05b02a60b71ce50ab5fbbe2abaac6b8.
- Escritura y revisión de tmp_codex/RESULTADO.md con cat, python3 y grep, 0.

Siguiente paso: coordinación debe repetir pnpm verificar --sin-mutantes con capacidad en la cola y auditar el incremento sobre L antes de integrar.
