# F4-PALANCASEC
## Skills usadas
superpowers:systematic-debugging para aislar lecturas y turnos, claude-api para el contrato local, superpowers:test-driven-development para regresiones, superpowers:verification-before-completion para el cierre. superpowers:using-superpowers orientó la selección inicial. La pauta local de cierre-de-sesion reserva a Codex el recibo. La integración y el registro en projectmem corresponden al coordinador.
## Bloqueado
Sin bloqueo para el criterio por fuente. Hay tres ejecuciones de tramo con rc 1 por el umbral local de Stryker y ocho mutantes agotados incluso en exclusiva. Los detallo con el cómputo conservador. La suite del núcleo terminó con rc 0 en el reintento, con cuatro omisiones de Vitest. La prueba de PostgreSQL sí se ejecutó. No se usaron clientes reales, API, red externa, BOE ni pnpm eval. No hay commit ni cambios en el índice.
## Cambiado
Acumulado de EB recibido en el índice. Ajustes de EC en el árbol de trabajo.

- `src/llm/anthropic.ts` toma los primitivos a la vez que charge, mantiene el bruto de caché separado de ?? 0, asocia por identidad débil y emite señales en las continuaciones originales.
- `eval/gasto.ts` conserva la promesa del cliente, valida la emisión, separa reserva, petición y liquidación, concilia con el callback y descarta atribuciones dudosas.
- `eval/run.ts` clasifica con la primera lectura de system de MAX_TOKENS y deja comprobarSalida en el recorrido común.
- `eval/cli.ts` conserva los bytes de EB. Un libro y un observador para ambos modelos.
- `tests/llm/provider.test.ts` compara efectos de ejecuciones independientes, lecturas, microtareas y manipulación del observador.
- `tests/eval/gasto.test.ts` migra controles manuales al proveedor local, prueba APIPromise, thenable, errores, procedencia de callbacks, importes, model y sustitución de fila.
- `tests/eval/run.test.ts` cuenta accesos, mantiene la identidad con y sin contador y verifica el esquema temporal exclusivo y su retirada.
- `tests/eval/cli.test.ts` conserva los bytes de EB y los recorridos aislados de 12 y 21 µ€.
- `tmp_codex/RESULTADO.md` y evidencias en `tmp_codex/salidas/`.
## Encontrado
Guarda de los dos entornos correcta. GITHUB_ACTIONS=false N8N_LIVE=0. Sin API ni medición. Gasto 0 €. Todo el contraste de comportamientos es sintético.

La misma fila por 6 µ€ es compatible con dos usos distintos. Por eso se valida la forma de los campos, se proyectan solo los números usados por la fórmula y se verifica que al cerrar siga la misma fila. El adaptador manual conserva el diagnóstico de cierres sin poder fabricar una acreditación de caché. Los controles de importes grandes, sumas exactas, sistema/modelo al emitir, restauración del argumento, matriz texto/bloque y corrección de importes pasan por el proveedor con SDK y libro simulados. Las anomalías de fila parten de la fila auténtica y cambian una propiedad, número o identidad. La clave conserva caso, intento de caso, llamada y reserva. El total suma notificaciones incluso huérfanas y el desfase firmado resta lo atribuible. No se clasifica como transporte un estado imposible de inspeccionar.

Coordinación conserva el contraste de la nueva base, las ocho rutas y los recibos y la revisión independiente. Mando, medición, sello y D33 aparte. Cualquier cambio de tarifa, presupuesto o controles corresponde al propietario.
## Órdenes ejecutadas

Horas locales del 14/12/2026. La guarda de ambos .env.local, incluidos enlaces, precedió a las tandas con GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR del worktree. El envoltorio aplicó timeout -k 8 280 con la cola incluida. Las salidas grandes se conservaron localmente y se resumieron mediante context-mode. En las regresiones que usan material histórico solo se tomaron rutas, códigos y agregados.

### Base, índice y SHA-256 de entrada

```text
Mon Dec 14 17:02:30 CET 2026
c807b5d642067ceeddd334956af714f28b038253
823cf83cb1627f105120c0af58fbeb94084df6918add10b3aa3307803c8f757b  -
6994f699b15e46b899c4a897ebbb1008f80a156e73fe4516321e13baaa9e65e3  eval/gasto.ts
78f2985b77dd5ade4a0f512d94b0d247d56a72ffe2663d17ff9df862eefa76ad  eval/run.ts
999043b6e9c532e5745fcae3802162fd59dd9deafd026fe818917e60794c509c  eval/cli.ts
9deb68368de8d59ce9f12f04187135a669308c280bb92a4d53c7f26cb47c3833  src/llm/anthropic.ts
b72c724fa321248d26309798c22442367f466b61851bd74eec530d480abde10e  tests/eval/gasto.test.ts
a3e6cf2ef0be04db9a71a63acbdd67e7b2b99985aa554b4bab4981d1e8eb516c  tests/eval/run.test.ts
c1507d7e50ee57720d109070114cac053e61514db901648886b60c5eb769720e  tests/eval/cli.test.ts
0090af3affff03714a73e1a7e58b382c4d5629b4694d854f1bc95e239df882c2  tests/llm/provider.test.ts
391aaef4ec6664e7967f1a99bcbdca7dbcaebc077bb5f3d00a12efb33b298482  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/control-lecturas.sh
b23bd600b90e9c638739383e77edced1507cb519ef7db57d6f0eef5f7b509142  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/etapa.sh
3ed903ff718fdb23e1c8f6b4560b4e97bc402368fe87eeba0455a12b3517ae2c  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/429.sh
f7278244b1c4731a7d1bb8e0de7a633702d510488f1a7bf24da3c0ed5ab627ab  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/sonda.sh
6a753f854d2f6e2b327e0eda2239855a0dd613f54ec8b121669c3c2d27019af5  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/previa-eb-reversion.sh
```

### Consultas, controles y puertas

- 17:03:15 mkdir, guarda, git status, rev-parse, diff --cached --binary, shasum del índice, codex.diff, fuentes y sondas en tmp_codex/salidas/base.txt rc=0. Lecturas de reglas, skills y antecedentes rc=0.
- 17:03:15 pjm search F4-PALANCASEB rc=0 en tmp_codex/salidas/pjm-F4-PALANCASEB.txt
- 17:03:15 pjm search #0106 rc=0 en tmp_codex/salidas/pjm-#0106.txt
- 17:03:15 pjm search llm_spend rc=0 en tmp_codex/salidas/pjm-llm_spend.txt
- 17:03:15 pjm precheck eval/gasto.ts rc=0 en tmp_codex/salidas/pjm-gasto.ts.txt
- 17:03:15 pjm precheck eval/run.ts rc=0 en tmp_codex/salidas/pjm-run.ts.txt
- 17:03:15 pjm precheck eval/cli.ts rc=0 en tmp_codex/salidas/pjm-cli.ts.txt
- 17:03:15 pjm precheck src/llm/anthropic.ts rc=0 en tmp_codex/salidas/pjm-anthropic.ts.txt
- 17:03:15 pjm precheck tests/eval/gasto.test.ts rc=0 en tmp_codex/salidas/pjm-gasto.test.ts.txt
- 17:03:15 pjm precheck tests/eval/run.test.ts rc=0 en tmp_codex/salidas/pjm-run.test.ts.txt
- 17:03:16 pjm precheck tests/eval/cli.test.ts rc=0 en tmp_codex/salidas/pjm-cli.test.ts.txt
- 17:03:16 pjm precheck tests/llm/provider.test.ts rc=0 en tmp_codex/salidas/pjm-provider.test.ts.txt
- 17:03:18 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/control-lecturas.sh → tmp_codex/salidas/pre-control-lecturas.txt
  17:03:18 rc=1
- 17:03:18 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/etapa.sh → tmp_codex/salidas/pre-etapa.txt
  17:03:18 rc=0
- 17:03:18 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/429.sh → tmp_codex/salidas/pre-429.txt
  17:03:19 rc=0
- 17:03:19 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/sonda.sh → tmp_codex/salidas/pre-sonda.txt
  17:03:19 rc=0
- 17:03:19 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/previa-eb-reversion.sh → tmp_codex/salidas/pre-previa-eb-reversion.txt
  17:03:20 rc=0
- 17:03:20 /bin/zsh -e → tmp_codex/salidas/pre-igual.txt
  17:03:21 rc=1
- 17:03:21 /bin/zsh -e → tmp_codex/salidas/pre-estado.txt
  17:03:21 rc=1
- 17:03:21 /bin/zsh -e → tmp_codex/salidas/pre-promesa.txt
  17:03:21 rc=1
- 17:03:21 /bin/zsh -e → tmp_codex/salidas/pre-orden.txt
  17:03:22 rc=1

Las ocho rutas de 942700b a c807b5d no difieren en base. Coinciden las seis huellas de EB, proveedor y prueba, codex.diff e índice. Precheck advierte rotación en run, cli y test de run, #0009 aparte. Rojos EC sintéticos antes de editar: getter variable 4→3 µ€, segundo acceso aborta, sin observar 2/0/error, [0,2] publicado [25,0] por 6 µ€, estado 400 termina OK, APIPromise pierde identidad y dos discrepancias de ocho en reserva y cierre. Verdes etapa, 429, sonda y reversión. Causa: esperas de adaptadores y lectura especulativa antes de charge, además de otra lectura de system. No extrapolar a clientes reales.
- 17:06:33 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-rojo.txt
  17:06:34 rc=1
  ec-rojo bloqueado por EPERM del subproceso context-mode en la cola compartida. Reintento por CLI con redirección y análisis exclusivamente por context-mode.
- 17:06:46 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-rojo2.txt
  17:07:02 rc=1
  ec-rojo2 confirma 17 rojas, 319 verdes. Lectura de beta, getter, turnos, identidad de promesa, error síncrono (rechazo no manejado en EB), fila artificial y limitador.
- 17:08:52 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/control-lecturas.sh → tmp_codex/salidas/prueba-control-lecturas.txt
  17:08:53 rc=0
- 17:08:53 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/etapa.sh → tmp_codex/salidas/prueba-etapa.txt
  17:08:53 rc=0
- 17:08:53 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/429.sh → tmp_codex/salidas/prueba-429.txt
  17:08:54 rc=0
- 17:08:54 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/sonda.sh → tmp_codex/salidas/prueba-sonda.txt
  17:08:54 rc=0
- 17:08:54 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/previa-eb-reversion.sh → tmp_codex/salidas/prueba-previa-eb-reversion.txt
  17:08:55 rc=0
- 17:08:55 /bin/zsh -e → tmp_codex/salidas/prueba-igual.txt
  17:08:55 rc=0
- 17:08:56 /bin/zsh -e → tmp_codex/salidas/prueba-estado.txt
  17:08:56 rc=0
- 17:08:56 /bin/zsh -e → tmp_codex/salidas/prueba-promesa.txt
  17:08:56 rc=0
- 17:08:56 /bin/zsh -e → tmp_codex/salidas/prueba-orden.txt
  17:08:56 rc=0
- 17:08:59 env GIT_DIR=/nonexistent pnpm typecheck → tmp_codex/salidas/ec-intermedio.txt
  17:09:01 rc=0
- 17:09:04 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-intermedio2.txt
  17:09:14 rc=1. Fallaron 19 controles que aún simulaban liquidaciones sin pasar por charge. Se migraron al proveedor local.
- 17:10:28 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-focal1.txt
  17:12:57 rc=0
- 17:13:33 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes → tmp_codex/salidas/ec-nucleo1.txt
  17:14:22 rc=1
- 17:14:58 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-rojo-fila.txt
  17:15:35 rc=1
- 17:16:27 ec-focal1 336/336. ec-nucleo1 rc=1, seis excesos de complejidad. ec-rojo-fila 9 rojos de 343 al alterar las filas, incluido el reemplazo idéntico. Edición local y separación de funciones rc=0.
- 17:16:28 env GIT_DIR=/nonexistent pnpm typecheck → tmp_codex/salidas/ec-ts2.txt
  17:16:31 rc=0
- 17:16:38 env GIT_DIR=/nonexistent pnpm exec eslint eval/gasto.ts eval/run.ts eval/cli.ts src/llm/anthropic.ts tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts → tmp_codex/salidas/ec-lint2.txt
  17:16:39 rc=1
- 17:16:49 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-verde-fila.txt
  17:17:32 rc=0
- 17:17:35 node, instrumentación estática 10.1.1 en memoria, límites de sentencias y recuento awk, rc=0 en tmp_codex/salidas/inventario-provisional.txt
    eval/gasto.ts 569 69 [[1,141,160],[142,222,165],[223,258,52],[259,407,192],[408,409,0]] 42cc1f90b81af6714bbc797b09350cc080393eade2891560b2624302e6670cc1
    eval/run.ts 1119 164 [[1,170,170],[171,284,175],[285,398,151],[399,523,174],[524,610,144],[611,713,167],[714,805,138]] bc26f6453ebb2c63858f8101e49d4f2327c8e9e5cfd44ec93d8b37a895fb10a8
    eval/cli.ts 126 28 [[1,125,126]] 999043b6e9c532e5745fcae3802162fd59dd9deafd026fe818917e60794c509c
    src/llm/anthropic.ts 428 76 [[1,175,172],[176,274,167],[275,356,89]] 834901980eace008dca6f4b4bd6970f93c70e8bb55b635dc542b9d0abaea0150
- 17:18:19 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-rojo-modelo.txt
  17:19:04 rc=1
- 17:19:13 ec-verde-fila 343/343. ec-rojo-modelo 2 rojos de 348, modelo alterado por el intermediario y estado inválido contado como transporte. Ajustes y separación del adaptador manual rc=0.
- 17:19:13 env GIT_DIR=/nonexistent pnpm exec eslint eval/gasto.ts eval/run.ts eval/cli.ts src/llm/anthropic.ts tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts → tmp_codex/salidas/ec-lint3.txt
  17:19:15 rc=0
- 17:19:18 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-focal.txt
  17:21:36 rc=1
- 17:21:49 ec-focal rc=1 en los límites 99 y 600 de EB. El contrato de EB cuenta los estados numéricos fuera de rango como transporte sin confirmar. Se conserva ese recuento y la incidencia de observación para datos inválidos. Accesor, proxy o herencia inseguros no aportan transporte ni 429. Corrección rc=0.
- 17:21:49 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes → tmp_codex/salidas/ec-nucleo.txt
  17:26:29 rc=124
- 17:26:29 /bin/zsh -c echo $$ >tmp_codex/salidas/ec-postgres.pid; exec node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/run.test.ts -t "informa el coste liquidado" --reporter=verbose → tmp_codex/salidas/ec-postgres.txt
  17:29:03 rc=0
- 17:29:03 docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db sh -c exec psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres → tmp_codex/salidas/ec-postgres-limpieza.txt
  17:29:03 rc=0
- 17:29:03 Catálogo del mismo contenedor, quedan 0 bases del envoltorio verif_84523_* tras el ensayo.
- 17:29:03 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts → tmp_codex/salidas/ec-focal2.txt
  17:32:23 rc=0
- 17:32:29 ec-nucleo rc=124 al entrar en jscpd, Vitest 87 archivos, 2062 pasadas y 4 omitidas. ec-postgres rc=0, caso específico ejecutado en 279 ms, otros 95 fuera de filtro. Esquema propio comprobado y borrado. Dos abonos de 92 µ€ tras redondeo por fila, 184 µ€ propios y otro de 92 µ€ por el segundo pool. ec-focal2 rc=0, 7 archivos, 348/348.
- 17:32:29 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/control-lecturas.sh → tmp_codex/salidas/post-control-lecturas.txt
  17:32:29 rc=0
- 17:32:29 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/etapa.sh → tmp_codex/salidas/post-etapa.txt
  17:32:29 rc=0
- 17:32:29 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/429.sh → tmp_codex/salidas/post-429.txt
  17:32:30 rc=0
- 17:32:30 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/sonda.sh → tmp_codex/salidas/post-sonda.txt
  17:32:30 rc=0
- 17:32:30 /bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica/previa-eb-reversion.sh → tmp_codex/salidas/post-previa-eb-reversion.txt
  17:32:31 rc=0
- 17:32:31 /bin/zsh -e → tmp_codex/salidas/post-igual.txt
  17:32:32 rc=0
- 17:32:32 /bin/zsh -e → tmp_codex/salidas/post-estado.txt
  17:32:32 rc=0
- 17:32:32 /bin/zsh -e → tmp_codex/salidas/post-promesa.txt
  17:32:32 rc=0
- 17:32:32 /bin/zsh -e → tmp_codex/salidas/post-orden.txt
  17:32:33 rc=0
- 17:32:33 node, instrumentación estática 10.1.1 en memoria, límites de sentencias y recuento awk, rc=0 en tmp_codex/salidas/inventario-final.txt
    eval/gasto.ts 576 72 [[1,144,166],[145,225,165],[226,302,94],[303,413,151]] 78f47ebdd6a94ae44c4a0379f63ddc11b428c1b8294950afeb49408b585170e1
    eval/run.ts 1119 164 [[1,170,170],[171,284,175],[285,398,151],[399,523,174],[524,610,144],[611,713,167],[714,805,138]] bc26f6453ebb2c63858f8101e49d4f2327c8e9e5cfd44ec93d8b37a895fb10a8
    eval/cli.ts 126 28 [[1,125,126]] 999043b6e9c532e5745fcae3802162fd59dd9deafd026fe818917e60794c509c
    src/llm/anthropic.ts 433 76 [[1,168,162],[169,265,145],[266,357,126]] da99341217ee3e720befce3ac0e8560387cbd055ef8ffc4881df1f778612fc31
- 17:32:38 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes → tmp_codex/salidas/ec-nucleo2.txt

  17:34:15 rc=0. Núcleo con tsc, lint, Vitest y jscpd. 87 archivos, 2062 pasadas, 4 omitidas. Cobertura de sentencias 99,34 %, ramas 98,17 %, funciones 99,71 % y líneas 99,57 %.

### Efectos finales de las nueve sondas en EC

Cada una terminó con rc 0. Se compararon los efectos con los controles sin observación.

- `post-control-lecturas` fijo y accesores conservan 4 µ€ y éxito. Fijo acredita 10. Variable y el que fallaría en el segundo acceso solo se leen una vez y quedan indeterminados. Planos 3, 3, 4 y 4 µ€ para 0, 0, 10 y 10. Sin observar 4 lecturas, una delegación y OK.
- `post-etapa` redactor 4000, 4 µ€ y positiva. Los cambios emiten plan 2000, conservan 4 µ€ sin asignar. Incidencia reducida a observacion. Duplicado [1,1,1,1] mantiene 4 + 4 y contexto. Las cuatro anomalías quedan indeterminadas.
- `post-429` secuencia 429, 200, 500, 200. Cuatro reservas, dos liberaciones, 3 + 3 µ€ y [true,false,false,false].
- `post-sonda` 512, 0, 0, ausente y nula por 55, 55, 3, 3 y 3 µ€. Cinco cargos y dos proyecciones distintas en libro.
- `post-previa-eb-reversion` 429 estable conserva 4 µ€ sin desfase. Al volver de plan a redactor tras emitir quedan 4 µ€ de desfase y nada atribuible.
- `post-igual` 6 µ€ en cada fila. Hasta dos microtareas se consume y refleja [0,2]. Con tres o cuatro [25,0]. Restaurar los campos al tomar el umbral no engaña a la proyección.
- `post-estado` un solo acceso y consumo de then, sin beta ni lectura de modelo. Estado [1,1,2,0,0,1,1,"0",400]. Error original sin gasto y modelo inseguro con éxito y 4 µ€. Solo el fijo es positivo.
- `post-promesa` conserva la promesa especializada, identidad y método, cero consumos y análisis antes de esperar, luego uno de cada.
- `post-orden` ocho de ocho efectos iguales. Reservas 5, 5, 9 y 9 µ€, liquidaciones 9 µ€, salida final solo en la primera liquidación. Una visita en todos.

Los cuatro guiones en línea se extrajeron por separado del encargo de la mesa, líneas 53–108, 116–166, 174–198 y 206–251. Los cinco guiones externos se ejecutaron sin cambios. Los inventarios provisionales corresponden al desarrollo. Para el cómputo solo valen los finales con sus huellas, multilínea y cortes inclusivos.

### Ejecuciones Stryker por tramo

- 17:34:16 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cli.ts:1-125 → tmp_codex/salidas/ec-cli-1-125-1.txt
  17:36:31 rc=0
  17:36:31 ec-cli-1-125-1.json íntegro claves=126 faltan/sobran=[0, 0] restos=0 {'CompileError': 47, 'Survived': 8, 'Killed': 70, 'NoCoverage': 1}
- 17:36:32 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:1-170 → tmp_codex/salidas/ec-run-1-170-1.txt
  17:40:51 rc=0
  17:40:51 ec-run-1-170-1.json íntegro claves=170 faltan/sobran=[0, 0] restos=0 {'Killed': 101, 'CompileError': 58, 'Survived': 9, 'NoCoverage': 2}
- 17:40:51 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:171-284 → tmp_codex/salidas/ec-run-171-284-1.txt
  17:43:45 rc=0
  17:43:45 ec-run-171-284-1.json íntegro claves=175 faltan/sobran=[0, 0] restos=0 {'CompileError': 57, 'Killed': 110, 'Survived': 7, 'NoCoverage': 1}
- 17:43:45 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:285-398 → tmp_codex/salidas/ec-run-285-398-1.txt
  17:45:50 rc=0
  17:45:50 ec-run-285-398-1.json íntegro claves=151 faltan/sobran=[0, 0] restos=0 {'CompileError': 48, 'Killed': 87, 'Survived': 11, 'Timeout': 5}
- 17:45:50 node herramientas/pesado.mjs ejecutar --exclusivo -- node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:285-398 → tmp_codex/salidas/ec-run-285-398-1-exclusiva.txt
  17:48:05 rc=1
  17:48:05 ec-run-285-398-1-exclusiva.json íntegro claves=151 faltan/sobran=[0, 0] restos=0 {'CompileError': 48, 'Killed': 87, 'Survived': 16}
- 17:48:05 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:399-523 → tmp_codex/salidas/ec-run-399-523-1.txt
  17:50:12 rc=0
  17:50:12 ec-run-399-523-1.json íntegro claves=174 faltan/sobran=[0, 0] restos=0 {'CompileError': 69, 'Survived': 8, 'Killed': 96, 'NoCoverage': 1}
- 17:50:12 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:524-610 → tmp_codex/salidas/ec-run-524-610-1.txt
  17:51:53 rc=1
  17:51:53 ec-run-524-610-1.json íntegro claves=144 faltan/sobran=[0, 0] restos=0 {'CompileError': 74, 'Killed': 57, 'Survived': 13}
- 17:51:53 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:611-713 → tmp_codex/salidas/ec-run-611-713-1.txt
  17:54:20 rc=0
  17:54:20 ec-run-611-713-1.json íntegro claves=167 faltan/sobran=[0, 0] restos=0 {'CompileError': 61, 'Killed': 90, 'Timeout': 1, 'Survived': 15}
- 17:54:20 node herramientas/pesado.mjs ejecutar --exclusivo -- node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:611-713 → tmp_codex/salidas/ec-run-611-713-1-exclusiva.txt
  17:55:40 rc=0
  17:55:40 ec-run-611-713-1-exclusiva.json íntegro claves=167 faltan/sobran=[0, 0] restos=0 {'CompileError': 61, 'Killed': 90, 'Timeout': 1, 'Survived': 15}
- 17:55:40 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:714-805 → tmp_codex/salidas/ec-run-714-805-1.txt
  17:57:17 rc=0
  17:57:17 ec-run-714-805-1.json íntegro claves=138 faltan/sobran=[0, 0] restos=0 {'CompileError': 62, 'Killed': 65, 'Survived': 7, 'Timeout': 4}
- 17:57:17 node herramientas/pesado.mjs ejecutar --exclusivo -- node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts:714-805 → tmp_codex/salidas/ec-run-714-805-1-exclusiva.txt
  17:58:36 rc=0
  17:58:36 ec-run-714-805-1-exclusiva.json íntegro claves=138 faltan/sobran=[0, 0] restos=0 {'CompileError': 62, 'Killed': 65, 'Survived': 7, 'Timeout': 4}
- 17:58:36 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/gasto.ts:1-144 → tmp_codex/salidas/ec-gasto-1-144-1.txt
  17:59:44 rc=0
  17:59:44 ec-gasto-1-144-1.json íntegro claves=166 faltan/sobran=[0, 0] restos=0 {'CompileError': 51, 'Killed': 105, 'Survived': 10}
- 17:59:44 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/gasto.ts:145-225 → tmp_codex/salidas/ec-gasto-145-225-1.txt
  18:00:54 rc=0
  18:00:54 ec-gasto-145-225-1.json íntegro claves=165 faltan/sobran=[0, 0] restos=0 {'Killed': 104, 'CompileError': 51, 'Survived': 6, 'NoCoverage': 4}
- 18:00:54 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/gasto.ts:226-302 → tmp_codex/salidas/ec-gasto-226-302-1.txt
  18:01:45 rc=1
  18:01:45 ec-gasto-226-302-1.json íntegro claves=94 faltan/sobran=[0, 0] restos=0 {'Killed': 30, 'CompileError': 45, 'Survived': 13, 'NoCoverage': 6}
- 18:01:45 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/gasto.ts:303-413 → tmp_codex/salidas/ec-gasto-303-413-1.txt
  18:02:54 rc=0
  18:02:54 ec-gasto-303-413-1.json íntegro claves=151 faltan/sobran=[0, 0] restos=0 {'CompileError': 102, 'Killed': 46, 'Survived': 3}
- 18:02:54 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:1-168 → tmp_codex/salidas/ec-anthropic-1-168-1.txt
  18:04:00 rc=0
  18:04:00 ec-anthropic-1-168-1.json íntegro claves=162 faltan/sobran=[0, 0] restos=0 {'Killed': 64, 'CompileError': 94, 'Survived': 2, 'NoCoverage': 2}
- 18:04:00 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:169-265 → tmp_codex/salidas/ec-anthropic-169-265-1.txt
  18:05:32 rc=0
  18:05:32 ec-anthropic-169-265-1.json íntegro claves=145 faltan/sobran=[0, 0] restos=0 {'CompileError': 61, 'Killed': 72, 'Survived': 11, 'Timeout': 1}
- 18:05:33 node herramientas/pesado.mjs ejecutar --exclusivo -- node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:169-265 → tmp_codex/salidas/ec-anthropic-169-265-1-exclusiva.txt
  18:06:41 rc=0
  18:06:42 ec-anthropic-169-265-1-exclusiva.json íntegro claves=145 faltan/sobran=[0, 0] restos=0 {'CompileError': 61, 'Killed': 72, 'Timeout': 1, 'Survived': 11}
- 18:06:42 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:266-357 → tmp_codex/salidas/ec-anthropic-266-357-1.txt
  18:07:47 rc=0
  18:07:47 ec-anthropic-266-357-1.json íntegro claves=126 faltan/sobran=[0, 0] restos=0 {'CompileError': 66, 'Killed': 56, 'Survived': 2, 'Timeout': 2}
- 18:07:47 node herramientas/pesado.mjs ejecutar --exclusivo -- node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:266-357 → tmp_codex/salidas/ec-anthropic-266-357-1-exclusiva.txt
  18:11:34 rc=0
  18:11:34 ec-anthropic-266-357-1-exclusiva.json íntegro claves=126 faltan/sobran=[0, 0] restos=0 {'CompileError': 66, 'Killed': 56, 'Survived': 2, 'Timeout': 2}
- 18:11:39 Python, contraste de fuentes y multiconjuntos, rc=0 en tmp_codex/salidas/tasas.md y tmp_codex/salidas/*.ts.conciliacion.json.
- 18:12:39 git diff --check rc=0 sin salida.
- 18:12:39 git diff --cached --check rc=0 sin salida.
- 18:12:39 shasum -a 256 del parche en índice, de las ocho rutas y de los guiones, rc=0 en tmp_codex/salidas/{indice-final,huellas-ec,guiones-final}.txt. Índice intacto y cinco guiones sin cambios. Python, control de procedencia, fuente y limpieza de 20 JSON, rc=0.

### Verificación de mutaciones sobre los bytes finales de EC

Usé Instrumenter local 10.1.1 en memoria, las opciones predeterminadas del esquema más stryker.config.json, plugins a null, excludedMutations e ignorers vacíos. Los extremos de las sentencias de nivel superior del AST y la última línea según awk fijaron límites que no parten mutantes. La salida de inventario-final.txt indica para cada fuente total, multilínea, [desde,hasta,cantidad] y SHA-256. Los ficheros *.ts.inventario.json contienen las claves completas. Cada ejecución de /bin/zsh tuvo una marca .inicio y copia del JSON posterior a esa marca antes de la siguiente ejecución.

Quince tramos y cinco repeticiones en exclusiva dieron veinte JSON nuevos. El cotejo incluye CompileError, ambos extremos en base uno, mutador y sustitución, ignorando el id local. Se comprobó una sola fuente por JSON y los bytes de source. Ningún resto sandbox-* al cierre ni aviso de fallo al borrar las bases. La unión incluye solo el último informe íntegro de cada tramo. La primera tasa es 100 × Killed / (Killed + Survived + NoCoverage). La conservadora añade Timeout y RuntimeError solo al denominador.

| Fuente | Claves | Killed | Survived | NoCoverage | Timeout | RuntimeError | Ignored | CompileError | Tasa | Conservadora | Faltas, extras, duplicados | Unión |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| eval/gasto.ts | 576/576 | 285 | 32 | 10 | 0 | 0 | 0 | 249 | 87.156% | 87.156% | [0, 0, 0] | íntegra |
| eval/run.ts | 1119/1119 | 606 | 75 | 4 | 5 | 0 | 0 | 429 | 88.467% | 87.826% | [0, 0, 0] | íntegra |
| eval/cli.ts | 126/126 | 70 | 8 | 1 | 0 | 0 | 0 | 47 | 88.608% | 88.608% | [0, 0, 0] | íntegra |
| src/llm/anthropic.ts | 433/433 | 192 | 15 | 2 | 3 | 0 | 0 | 221 | 91.866% | 90.566% | [0, 0, 0] | íntegra |

La suma de las cuatro fuentes es 2254 claves. Los tres rc 1 de Stryker se deben a la puntuación del tramo, con informes nuevos completos. Ocurrió en run 285–398 en exclusiva (84,47 %), run 524–610 (81,43 %) y gasto 226–302 (61,22 %). Las cuatro fuentes superan el 85 % con ambas tasas. No se modificaron umbrales, exclusiones ni configuración.

### Revisión de supervivientes y agotados

El cotejo exacto por ubicación, mutador y sustitución está en `tmp_codex/salidas/*.ts.revisar.txt` y `*.ts.conciliacion.json`. Estos últimos identifican los informes seleccionados. Un superviviente indica una variación que los tests no distinguieron. La clasificación siguiente no presupone equivalencia.

- En gasto sobreviven controles de tipo y proxy en 69–82, frontera de importe en 99 y conversión de suma en 135. También aparecen la igualdad entre notificado y asignado en 178, transiciones anómalas en 187, 202 y 217, registro de cierres y códigos en 231–251, ordinal cero en 256, reserva y cierre manual en 273–299 y validación de la emisión única en 374. Las señales repetidas internas no se fabrican desde pruebas. La correlación por clave, la comprobación de la fila y la del abono se superponen. Hay ramas defensivas y del adaptador manual sin cobertura.
- En el proveedor sobreviven la protección del primer observador en 55, límites de espera y reserva de advisor, el número de filas en 254 y 269, las igualdades de modelo y contadores de 256 y la cota de salida de 307. Las comparaciones previas de 256 vuelven a contrastarse con la identidad y los campos propios tras settle. La prueba que sustituye la fila por una copia idéntica fue roja antes de ese segundo contraste.
- En run sobreviven variantes del contador y soloBusqueda en 121–160, cotas y reintentos en 495–569, espera de las demás tareas en 630, controles del saldo en 671 y 718 e indicadores de informe en 752–768. El mutante de 630 fuerza esperar incluso sin instrumentación. En 718 persisten condiciones constantes y el límite estricto mayor que cero. Las demás ubicaciones figuran en el inventario de revisión.
- En cli quedan la revisión de Git, argumentos, límites del pool, precio supletorio de lectura de caché en 88 y los indicadores de etapa parcial en 117. Falta cobertura del valor por defecto de modelo en 55. La ruta comprobada mantiene los importes de 12 y 21 µ€.
- En exclusiva pasaron de Timeout a Survived los cinco StringLiteral con sustitución `""` de run en 303:21, 304:23, 306:23, 307:23 y 308:23. Persistieron en run el cuerpo vacío en 618:64, las variantes de bucle en 783:25 (OR, true y >) y el decremento en 783:93. En anthropic persistieron los cuerpos vacíos en 178:77 y 314:42 y el decremento en 314:31. Ninguno suma como muerto.

### Huellas finales del árbol de trabajo

```text
78f47ebdd6a94ae44c4a0379f63ddc11b428c1b8294950afeb49408b585170e1  eval/gasto.ts
bc26f6453ebb2c63858f8101e49d4f2327c8e9e5cfd44ec93d8b37a895fb10a8  eval/run.ts
999043b6e9c532e5745fcae3802162fd59dd9deafd026fe818917e60794c509c  eval/cli.ts
da99341217ee3e720befce3ac0e8560387cbd055ef8ffc4881df1f778612fc31  src/llm/anthropic.ts
3dc80d6842f5c3c4b7e91ca0e3d48a102492e57a85ea3a6beb9f3ca2597c8456  tests/eval/gasto.test.ts
e8308d546b1da392b8591b004ded8307fb8ebf9b4b0d5c62a53786cd1bce3386  tests/eval/run.test.ts
c1507d7e50ee57720d109070114cac053e61514db901648886b60c5eb769720e  tests/eval/cli.test.ts
90098983aecd46816b711e3fb3c377e187d28b767e98d97e5ba722e6cbd96241  tests/llm/provider.test.ts
```

Siguiente paso: coordinación debe auditar el acumulado y el parche de EC, los tramos bajo umbral y los JSON nuevos antes de decidir la integración.
