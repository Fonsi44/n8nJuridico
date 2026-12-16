# F4-DIAGNOSTICOC · #0009 · reparación 210019

## Skills usadas

- superpowers:test-driven-development para observar los tres fallos con el acumulado B y pasar al cambio mínimo.
- superpowers:verification-before-completion para contrastar salidas, archivos publicados, huellas, inventarios y diferencias. Las skills del repositorio de preparación, integración y cierre corresponden al coordinador.

## Bloqueado

Ninguno. El reintento en terminal ordinaria resolvió la denegación de acceso a Docker de context-mode.

## Cambiado

- src/pipeline/verificador.ts — acumulado B intacto. Clasifica en la primera validación.
- tests/pipeline/verificador.test.ts — suite de B intacta.
- eval/run.ts — sobre B, materializa el comienzo del detalle antes de leer la causa y descarta null y undefined antes de sitio e in en el filtro de peticiones grandes.
- tests/eval/run.test.ts — sobre B, 15 casos nuevos sobre orden de lectura, valor observado, respuesta normal, ausencia y proyección de causas en ambas etapas y cortes de entrada.
- tmp_codex/RESULTADO.md — recibo y evidencias. Temporales en tmp_codex/salidas.

## Encontrado

La base local 0f2f0ac15aa75a0ba963ae1a2e973aada72ad1ad ya tiene los cuatro blobs de partida de B (f373319c, 92bc0f0f, c3bd859b, 3ef507af). git apply --check pasó. El SHA-256 de codex.diff coincide con el de git diff inmediatamente después de aplicar solo las cuatro rutas, 7ae03bd657c351acf32820cc102cab3f043abfd72ba75e1c2833da8a9e9cae7d. Se usaron los insumos locales y los casos sintéticos sellados. Sin relanzar el encargo B ni realizar mediciones.

| Archivo | Líneas C | SHA-256 de C |
|---|---:|---|
| eval/run.ts | 876 | 176f2eb371f108be9f47afafe7f237810df23cc26aaba6142d1aba5ab8150dde |
| tests/eval/run.test.ts | 2374 | b10aa7824b45ec8c163065c330fe829fdf073663322d29efc5289563d816c900 |
| src/pipeline/verificador.ts | 79 | 348e7cb4751399d4917e5634282025196c27bacdb801ea4d58dbb224ef269e0c |
| tests/pipeline/verificador.test.ts | 265 | cd63f2127fc2aa750d51289fd63a88f72d4c19d87d999373d449afbd3a56e497 |

Antes de C, eval/run.ts tenía SHA-256 9a095b590d2f5ab2d160f30d013f9d4e085d629a01e5865cb63f7989a1d52438 y su suite 8ee2eec038a08137c843b77b570145a8b40ea0cad0827d1f34ac851d81073d57. Analizador y suite conservan las huellas de B.

**Rojo y verde.** El intento desde context-mode no pudo acceder al socket de Docker. En terminal ordinaria, rojo2 dio 3 fallos esperados, 15 aciertos y 105 omitidos por filtro. B leyó la causa antes del segundo kind, publicó «nuevo» en vez de «original» y lanzó TypeError al leer sitio de null en búsqueda. El focal de C pasó 303/303 en 3 archivos. El caso de auditoría conserva «original» con una lectura. La secuencia directa es kind, kind, reason, message, causaTecnica, tried, candidates. La respuesta normal no consulta la causa.

**Compatibilidad.** La consulta independiente de fuente ya usa acceso opcional. Se conservan veredicto, juez, resumen previo a proyectar, proyección única, publicación y límites de archivo. El archivo reabierto distingue omisión de null directo y proyectado. Cada forma sin pareja deja el diagnóstico a cero, técnicas y errores técnicos a uno con llm_no_disponible, sin reintentos, con el juicio histórico en ejecución ordinaria y sin juicio en búsqueda. El corte etapa_busqueda de 95 000 y 95 001 da respectivamente 0 y 1 rechazos con cero técnicas. La pareja publicada por toJSON con estadoHttp null cuenta una vez como indeterminada.

**Conciliación por réplica.** La suma de json_ilegible, esquema_invalido e indeterminado coincide con las parejas propias publicadas de sitio verificador_invalido y clase salida_invalida. En el lote sintético de 100 casos por réplica, R1 pendiente y definitiva (0,0,0), R2 (0,1,0), códigos 0 y 2, sin R3. Siguen los controles de intentos concurrentes, aislamiento, referencia independiente, lectura única de then y errores de archivo. Estos contadores no prueban truncamiento, la causa histórica del fallo en R1 ni impacto en calidad. Sin red, proveedor real, credenciales, gasto ni cambios de generación o recepción.

## Órdenes ejecutadas

Cada shell exportó COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Guardas test ! -e y ! -L de .env.local y web/.env.local rc 0 antes de pruebas. Dependencias presentes, sin instalación. Verificador de producto con Postgres temporal y cola compartida sin alterar variables ni permisos. Salidas de órdenes pesadas en tmp_codex/salidas/<nombre>.txt, tiempos de pared en segundos.

- ctx_resume rc 0. pwd, git status --short --branch, which node pnpm timeout, wc, git rev-parse HEAD, git ls-files -s, node -v y pnpm -v rc 0. ls de web/node_modules rc 1, no se usa en producto. Filtros de entorno y de patrones sin coincidencias rc 1.
- Lecturas locales por context-mode con cat, head, tail, grep, rg, sed, awk y find de AGENTS.md, docs/README.md, D3 y D32–34, trampas-encargos, metodo-evaluacion, T38, revisiones VERIFICADOR A–C, revisión, D32, oráculos y recibo de B, guía Vitest de Next, skills, fuentes, pruebas y configuración Stryker rc 0. grep de != null en la versión B de eval/run.ts rc 1 por ausencia.
- mkdir -p tmp_codex/salidas, shasum -a 256, git apply --stat, git apply --check, git apply con --include para las cuatro rutas, git diff | shasum -a 256 y wc -l rc 0. Ediciones con apply_patch rc 0.
- R = timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'describirRespuesta|auditoría publica|causa .* en evaluación|búsqueda resume el corte'
- rojo R rc 1 en 0 s por permisos de Docker en context-mode. rojo2 R rc 1 en 4 s por las tres regresiones en la terminal ordinaria autorizada.
- focal timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts rc 0 en 12 s.
- general timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes rc 0 en 49 s. Typecheck, lint, cobertura y duplicados verdes. 92 archivos, 3327 pasadas y 4 omitidas, 99,92 % de líneas globales. En coverage/coverage-final.json, eval/run.ts cubre 496/500 sentencias, 360/371 ramas, 102/102 funciones y 424/425 líneas. src/pipeline/verificador.ts cubre 27/27, 14/14, 6/6 y 22/22 respectivamente. Lectura con node por stdin rc 0.
- node --input-type=module por stdin con Instrumenter local sobre las dos fuentes y python3 por stdin para multiconjuntos, huellas y cortes rc 0. Se comparan fuente exacta y posición de inicio y fin con columnas, operador, reemplazo y multiplicidad, normalizando las coordenadas del inventario de base 0 a base 1.
- M = timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate

- git diff --check rc 0 en 0 s. git diff --cached --check rc 0 en 0 s. git diff --stat, git status --short y shasum -a 256 finales rc 0, solo las cuatro rutas previstas y huellas estables.

### Mutación

Verificador 1–79. Se reutiliza mutVer3.json aportado con B, SHA-256 4e4aa9ddff1fc3dcde93e1a9cbc883e3a72092bafb6eb46c1f9f65fad64de1ef. Fuente incrustada exacta, suite idéntica e inventario regenerado feeca08a2e7b29298283560a57afee3421ca77b7c96b2eff88e5f1d59526c6aa idéntico al de B. Cotejo 72/72, 40 CompileError, 31 Killed, 1 Survived, cero agotados. Neto 31/32 = 96,88 %. El JSON heredado no acredita rc ni tiempo de la ejecución original.

Eval 1–876. Inventario bd1c8b9db32d0e067cfc4384ab90dcad430c0a34c11bc36bc5906d712c1e1c30, 1173 mutantes. Cortes sin cruces 1–245, 246–442, 443–632 y 633–876. El denominador excluye errores de compilación y conserva agotados. El numerador descuenta los Killed debidos solo a tiempo de Vitest.

| Tramo M | rc | s | Cotejados | CompileError | Killed | Vivos | Sin cobertura | Timeout | Killed por tiempo | Neto |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| eval/run.ts:1-245 | 0 | 168 | 265 | 90 | 164 | 9 | 2 | 0 | 0 | 164/175 |
| eval/run.ts:246-442 | 0 | 115 | 280 | 103 | 151 | 15 | 2 | 9 | 5 | 146/177 |
| eval/run.ts:443-632 | 0 | 146 | 277 | 116 | 143 | 5 | 0 | 13 | 0 | 143/161 |
| eval/run.ts:633-876 | 0 | 182 | 351 | 121 | 201 | 14 | 0 | 15 | 0 | 201/230 |

SHA-256 de los informes copiados desde reports/mutation/mutation.json a tmp_codex/salidas (cp y cotejo python3 rc 0 por tramo).

- m1.json 02cd321f192ebca542f5f0168cde8885658bac00745ee665fd9b72fece302eca
- m2.json e248ce73f5c18dc818393bdda2d2f65d9c7d09e9b79bc3e6014d8a80df2b2b7f
- m3.json ddfb0cf472a9e04ec8d5cc8a47229e8eb3d9619245704832bbdb7151511f0631
- m4.json 246ec3183727907b6b662e5d3b4d5f477c06162ad600e446ddf88f98a5752d7d

**Neto de eval/run.ts, 654/743 = 88,02 %.** Cotejo conjunto con python3 por stdin rc 0, coinciden 1173/1173 sin omisiones ni extras. De los 1173 se excluyen 430 CompileError. Quedan 659 Killed, 43 vivos, 4 sin cobertura y 37 Timeout. Se comprobaron los motivos de los 659 Killed y se restaron 5 de m2 por «Test timed out in 5000ms». Los 42 agotados siguen en el denominador. El tramo m2 por separado da 146/177 (82,49 %). El umbral del 85 % se cumple en ambas fuentes completas.


Siguiente paso: Auditar el acumulado C y los informes locales antes de integrar.
