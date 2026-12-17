# F4-UNION · Resultado

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para reproducir el rojo de la unión y ampliar la batería antes de implementar.
- superpowers:verification-before-completion para comprobar resultados, códigos e inventario.
- cierre-de-sesion del repo remite a Codex a este RESULTADO.md. encargo-codex e integrar-encargo corresponden al coordinador.

## Bloqueado

Sin bloqueos pendientes. Docker denegó acceso al socket de Colima desde context-mode. Se completaron las pruebas desde la terminal ordinaria con el verificador, su base efímera y la cola compartida. Las salidas se analizaron mediante context-mode.

## Cambiado

- eval/run.ts enlaza la captura cerrada al emisor y la respuesta del intento, y añade el diagnóstico al detalle ya proyectado solo para abstención por auditoría.
- tests/eval/run.test.ts añade pruebas de atribución, concurrencia, rechazo y privacidad, las cinco celdas de #0293 y las aserciones del corte real de #0294.
- tmp_codex/RESULTADO.md recoge decisiones y comprobaciones.

## Encontrado

- HEAD 1acd4271 incluye 86812a86. El recibo METAPRUEBAS disponible está fechado 20261217, no 20261216. Se consultó el del 17.
- RETIRADASD distingue rechazo antes y después de auditar, cero auditado y ausencia de identidad. Ante identidad dudosa prevalece indeterminado incluso sin salida. La parada null validada es disponible. El sitio auditoria mide implicación.
- Los recuentos se obtienen del canal cerrado y la parada de la instantánea validada. Se descartan entregas tardías al cerrar el intento. No se asigna causa a ninguna retirada ni se reconstruyen informes. Solo pruebas sintéticas con fixtures, sin proveedor externo, red ni gasto.
- #0293 y #0294 pasaron antes del cambio de producto. Eran lagunas de cobertura. Ningún test nuevo abre Pg directamente.

## Órdenes ejecutadas

Cada shell exportó COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Los registros se guardan en tmp_codex/salidas/. Rc y segundos incluyen esperas de cola.

- Guarda de ausencia de .env.local y web/.env.local, rc 0. git status --short, git log -3 --oneline, git diff --stat, git diff --check y git diff --cached --check, rc 0.
- Lecturas locales por context-mode con grep, sed, head, tail, find, wc y node, rc 0 salvo las sondas de rutas inexistentes de METAPRUEBAS del 16, web/node_modules/next, eval/*muestra*.jsonl e informes previos, y filtros sin coincidencias (rc 1). Dependencias presentes, storeDir coincide con el repo principal. Sin instalación.
- Desde el principal, pjm brief, pjm search "F4-UNION", pjm precheck eval/run.ts y pjm precheck tests/eval/run.test.ts, rc 0 cada uno. Véanse memoria.txt, brief.txt, search.txt, precheck.txt y precheck-test.txt.
- Focal con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts`. Con `-t 'auditoría sin marcador'`, rojo rc 1 en 0 s por permisos de Docker. En terminal rojo-terminal rc 1 en 3 s por el fallo esperado dos veces, diagnóstico undefined en memoria y disco.
- Focal con `-t 'auditoría |celda del verificador|la búsqueda completa'`, rojo-ampliado rc 1 en 3 s, 5 fallos esperados y 8 verdes. Tras implementar, focal1 rc 0 en 8 s, 179/179.
- General con `timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`. verificar1 rc 2 en 5 s por TS18048, corregida la guarda de datos. verificar2 rc 1 en 6 s por complejidad de registrarSalida, simplificada.
- verificar3 rc 0 en 46 s, 94 archivos, 3714 pruebas verdes y 4 omitidas, líneas globales 99,93 %. Tipos, lint y duplicados superados.
- Inventario con `timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module -e …` usando Instrumenter.instrument local de Stryker 10.1.1 con mutate true, ignorers y excludedMutations vacíos, solo eval/run.ts. Rc 0 en 1 s, 1314 entradas, 1039 líneas.
- focal2 rc 0 en 8 s tras ajustar tipos y complejidad, 179/179 verdes.

### Mutación por tramos

Una orden independiente por fila, `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:INICIO-FIN"`. Se conserva cada informe en tmp_codex/salidas/. Cotejo en context-mode por fuente, posición inicial y final, operador, reemplazo y multiplicidad. El segundo tramo solapa el primero para cubrir bloques que cruzan el límite. Los agotados permanecen en el denominador.

- m1-245 rc=0 118s. Cotejo rc 0. 242 cotejados, 157/168 netos (93.45 %), 0 Timeout, 0 Killed descontados, 9 Survived, 2 NoCoverage y 74 CompileError.
- m231-339 rc=0 84s. Cotejo rc 0. 139 cotejados, 90/92 netos (97.83 %), 0 Timeout, 0 Killed descontados, 2 Survived, 0 NoCoverage y 47 CompileError.
- m340-465 rc=0 123s. Cotejo rc 0. 173 cotejados, 79/105 netos (75.24 %), 14 Timeout, 4 Killed descontados, 7 Survived, 1 NoCoverage y 68 CompileError.
- m466-598 rc=0 135s. Cotejo rc 0. 169 cotejados, 100/111 netos (90.09 %), 1 Timeout, 1 Killed descontados, 8 Survived, 1 NoCoverage y 58 CompileError.
- m599-692 rc=0 98s. Cotejo rc 0. 149 cotejados, 89/98 netos (90.82 %), 0 Timeout, 0 Killed descontados, 9 Survived, 0 NoCoverage y 51 CompileError.
- m693-821 rc=0 119s. Cotejo rc 0. 155 cotejados, 69/73 netos (94.52 %), 1 Timeout, 0 Killed descontados, 3 Survived, 0 NoCoverage y 82 CompileError.
- m822-930 rc=0 122s. Cotejo rc 0. 184 cotejados, 94/113 netos (83.19 %), 13 Timeout, 0 Killed descontados, 6 Survived, 0 NoCoverage y 71 CompileError.
- m931-1039 rc=0 91s. Cotejo rc 0. 126 cotejados, 84/94 netos (89.36 %), 7 Timeout, 0 Killed descontados, 3 Survived, 0 NoCoverage y 32 CompileError.

### Cotejo final

- cp de cada reports/mutation/mutation.json a tmp_codex/salidas/mINICIO-FIN.json y comprobación con python3 mediante context-mode, rc 0 en los ocho tramos. Cotejo conjunto con python3, rc 0, resumen en tmp_codex/salidas/cotejo.txt.
- Fuente eval/run.ts de 1039 líneas, SHA-256 c7e351fc2694e2147e44de625b6c181492306da07e9a20c7968c359e8b5fadb3. El inventario usa posiciones de base cero y el informe de base uno. Coinciden los textos y todas las entradas tras normalizar ambas coordenadas. El solape 231–245 incluye los bloques que cruzan el primer corte. De 1337 entradas se descontaron 23 repetidas con estados coincidentes. Quedan 1314 de 1314 sin huecos.
- 749 Killed, 479 CompileError, 46 Survived, 36 Timeout y 4 NoCoverage. Se excluyeron los errores de compilación del denominador. De los Killed se restaron 5 cuyo motivo era «Test timed out in 5000ms.». Los 41 agotados siguen en el denominador. Neto por fuente de (749 − 5) / (1314 − 479) = 744/835 = 89,10 %. Supera el 85 % exigido por fuente. Los tramos 340–465 y 822–930 quedan individualmente por debajo del 85 % neto.
- En la línea 110 sobrevive forzar la condición interna de salida única. El estado publicado ante múltiples salidas sigue siendo indeterminado por la guarda independiente del número de salidas. Las pruebas verifican el informe y no inspeccionan el estado privado.
- git diff --check y git diff --cached --check finales, rc 0 cada uno. git status --short, rc 0, solo los dos archivos de código permitidos modificados. Sin commit ni cambios de rama.

Siguiente paso: auditoría del coordinador antes de integrar F4-UNION y continuar con F4-VERIFICADORD.
