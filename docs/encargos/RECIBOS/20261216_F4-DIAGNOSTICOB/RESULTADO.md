# F4-DIAGNOSTICOB · #0009 · reparación 203348

## Skills usadas

- superpowers:test-driven-development para reproducir el fallo sobre A y verificar la corrección antes de refactorizar.
- superpowers:verification-before-completion para comprobar focal, general, inventarios, tiempos, huellas y diferencias. Las skills del coordinador no corresponden al ejecutor.

## Bloqueado

Sin bloqueos pendientes. El MCP no pudo acceder al socket de Docker. La terminal ordinaria sí, con el mismo gestor y la cola compartida.

## Cambiado

- src/pipeline/verificador.ts · A intacto. Clasifica en la primera lectura y mantiene la proyección histórica del analizador.
- tests/pipeline/verificador.test.ts · A intacto. Entradas inválidas y válidas, excepción opaca, esquema, privacidad, motivo libre, literal y E9.
- eval/run.ts · Se mantiene el aislamiento de A por intento. B toma la causa una vez en el detalle, proyecta su miembro JSON después del resumen y usa ese mismo valor para contar, guardar el pendiente y publicar. Los fallos de proyección conservan la ruta y el error original.
- tests/eval/run.test.ts · Se conservan las pruebas de A y la comparación entre ejecuciones. B añade el literal completo de ef525e88, un control negativo sin estadoHttp y casos de publicación con getters, herencia, enumerabilidad, toJSON, mutación, cota, omisión, null, búsqueda y fallo de proyección.
- tmp_codex/RESULTADO.md · Recibo y evidencia.

## Encontrado

El SHA256 de antecedente-A/codex.diff y de git diff --cached coincide en aca10fe305690ac20bd444dfc40db6f85b433e9a4f53bf490542c7097290780a. HEAD 738a4dc49dc17732a141640dedae656921a13d04 coincide con 2d068d44 y ef525e88 en las cuatro rutas. Pares base e índice de A en el orden eval/run, verificador, test eval y test verificador, f373319c→a9b0652c, 92bc0f0f→54e9f492, c3bd859b→92fb11e9 y 3ef507af→dc6649a9. Sin reaplicar A ni alterar el índice.

SHA256 de B
- eval/run.ts 9a095b590d2f5ab2d160f30d013f9d4e085d629a01e5865cb63f7989a1d52438
- tests/eval/run.test.ts 8ee2eec038a08137c843b77b570145a8b40ea0cad0827d1f34ac851d81073d57
- src/pipeline/verificador.ts 348e7cb4751399d4917e5634282025196c27bacdb801ea4d58dbb224ef269e0c
- tests/pipeline/verificador.test.ts cd63f2127fc2aa750d51289fd63a88f72d4c19d87d999373d449afbd3a56e497

La sonda reabierta da una lectura de clase, dos del contenedor y dos de sitio contando la consulta previa de corregirFalloFuente. El informe de la sonda coincide con ef525e88 al retirar solo diagnosticoVerificador y normalizar lote, archivo y tres duraciones comprobadas, con inicio fijo. Omitir estadoHttp invalida la comparación. El objeto del llamante sigue intacto. No se toca generación, recepción de C, proveedor, juez, reintentos, consumo ni promesas.

Conciliación en disco en orden json_ilegible, esquema_invalido, indeterminado. Cada terna suma las parejas exactas publicadas. Sonda (0,0,1), intercalados con reintento (1,1,0), observaciones múltiples y canario (0,1,5), corte sin detalle (0,0,0) y con detalle (1,0,0). Lote válido R1 (0,0,0), R2 (0,1,0) con código 2 y sin R3. En el lote con mutación, R1 pendiente y definitiva (0,0,1), R2 (0,0,0). Los contadores no prueban truncamiento, causa histórica ni impacto en calidad. #0009 sigue abierto.

## Órdenes ejecutadas

Entorno de cada shell con COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 TMPDIR="$PWD/tmp_codex", comprobaciones de ausencia de .env.local y web/.env.local incluidas las ligaduras, rc 0. Dependencias presentes. Sin instalación, red, credenciales ni gasto. Salidas de ejecución en tmp_codex/salidas/<etiqueta>.txt.

- ctx_resume, inspección con pwd, git status --short, git rev-parse HEAD, git diff --cached --raw, git diff --stat entre bases, shasum -a 256, wc, ls, find, grep, sed, awk y python3 de las reglas, páginas, decisiones D3 y D32–34, recibos, revisión D32, fuentes, pruebas e inventarios, rc 0. pjm search "verificador_invalido" desde el principal, rc 0. pnpm --version y node -v, rc 0. Un primer parche no encontró el contexto y se aplicó por sustitución local.
- Focal F = timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts
- F rojo en context-mode rc 1, 0 s, permiso Docker. F rojoT en terminal rc 1, 7 s, 3 fallos de 287. F rojo2 rc 1, 7 s, 4 fallos de 288. Dos lecturas de clase, conteo distinto del publicado, doble toJSON y desajuste en búsqueda.
- F verde rc 0, 7 s, 288/288. General G = timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes. G general rc 1, 8 s, complejidad 14 y variable sin usar. Se separó el predicado y se retiró la variable. F verde2 rc 0, 7 s, 288/288.
- git diff --check y git diff --cached --check, rc 0 ambos.
- node --input-type=module por stdin con Instrumenter de Stryker local, solo ambas fuentes completas, rc 0. python3 por stdin para comparar multiconjuntos de inicio y fin (línea y columna ajustadas a base uno), operador y reemplazo, y verificar igualdad del texto fuente. Rc 0 para el cotejo de A.

### Mutación

Verificador líneas 1–79. Fuente y test de verificador idénticos a A, pruebas de evaluación conservadas y focal verde. Cotejo de mutVer3.json de A (SHA256 4e4aa9ddff1fc3dcde93e1a9cbc883e3a72092bafb6eb46c1f9f65fad64de1ef) con el inventario regenerado idéntico al de A (feeca08a2e7b29298283560a57afee3421ca77b7c96b2eff88e5f1d59526c6aa). Coinciden 72/72, 40 errores de compilación, 31 muertos, un vivo, ningún agotado. Neto 31/32 = 96,88 %. No constan tiempo ni rc de la orden original en el JSON.

Eval líneas 1–873. Inventario SHA256 6ad9b5b059780a81612eb3bfa58584f4ef9cad12bcbd05ef355806df6e1f223e, 1172 mutantes. Tramos previstos 1–245, 246–442, 443–629 y 630–873, sin mutantes cruzados.


G general2 rc 0, 52 s. 92 archivos, 3312 pruebas verdes y cuatro omitidas.

M = timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate, seguido del argumento de cada tramo.

- M "eval/run.ts:1-245" m1 rc=0 tiempo=115s. SHA256 92cf890cc3d4e457143fbdaa5a45189b3717ae7339b968b0190d5a33a734603b. Coinciden los 265. Compilación 90, muertos 164, vivos 9, sin cubrir 2, Timeout 0, descartados por tiempo de Vitest 0. Neto 164/175.

- M "eval/run.ts:246-442" m2 rc=0 tiempo=172s. SHA256 bac8606d5a2c333be567d88211d691eaabb3a1d35c6e7e0cec15637713f440f7. Coinciden los 280. Compilación 103, muertos 150, vivos 10, sin cubrir 2, Timeout 15, descartados por tiempo de Vitest 5 ['144', '146', '172', '174', '240']. Neto 145/177.

- M "eval/run.ts:443-629" m3 rc=0 tiempo=143s. SHA256 4db55965ac96c3208a4951cd49ee904cae6533882d0b34d0aac3dac73715bc85. Coinciden los 276. Compilación 115, muertos 141, vivos 7, sin cubrir 0, Timeout 13, descartados por tiempo de Vitest 0. Neto 141/161.

- M "eval/run.ts:630-873" m4 rc=0 tiempo=195s. SHA256 2423847ee816669c968cc7b4d5a66af8a765c3002e4cba73716bae053c64299a. Coinciden los 351. Compilación 121, muertos 198, vivos 24, sin cubrir 0, Timeout 8, descartados por tiempo de Vitest 0. Neto 198/230.

### Cotejo final

- python3 por stdin al terminar cada tramo y al reunir los cuatro informes, rc 0 en los cinco cotejos. Igualdad de fuentes y multiconjuntos, sin posiciones faltantes ni sobrantes, 1172 de 1172. Los informes m1.json a m4.json están en tmp_codex/salidas/. Los tiempos incluyen la cola y la base temporal del verificador.
- eval/run.ts suma 429 errores de compilación, 653 Killed, 50 vivos, 4 sin cobertura y 36 Timeout. Los cinco Killed indicados en m2 corresponden a «Test timed out in 5000ms». Se excluyen del numerador y permanecen en el denominador junto a los 36 Timeout. Neto (653 − 5) / (1172 − 429) = 648/743 = 87,21 %. Se supera el 85 % por fuente. El umbral se calcula sobre la fuente completa.
- Quedan mutantes vivos, entre ellos las condiciones de 451 y 666, los bloques de omisión y error de 679 y 688 y la selección de la ruta del error en 833. El control de publicación comprueba rechazo y causa original, sin distinguir todas las variantes de la ruta. Los dos tests de evaluación citados como responsables de muertes en mutVer3, versión de a9 e intercalado, siguen presentes y verdes.
- Repetición final de git diff --check, git diff --cached --check, git status --short, git diff --cached | shasum -a 256 y shasum -a 256 sobre los cuatro archivos, rc 0 en cada orden. Sin cambios de huella. A queda en el índice y B en el árbol de trabajo. Sin commit.

Siguiente paso: coordinación audita el acumulado de las cuatro rutas contra HEAD y decide la integración.
