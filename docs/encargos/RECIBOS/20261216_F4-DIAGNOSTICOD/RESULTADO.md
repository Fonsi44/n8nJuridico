# F4-DIAGNOSTICOD · #0009

## Skills usadas

- superpowers:test-driven-development para reproducir los ocho fallos antes de cambiar la proyección.
- superpowers:verification-before-completion para contrastar archivos, pruebas, huellas y mutación. Las skills del repositorio de preparación, integración y cierre del coordinador remiten al ejecutor a este recibo.

## Bloqueado

Ningún bloqueo pendiente. El acceso a Docker falló en context-mode y funcionó en la terminal ordinaria con la misma cola.

## Cambiado

- src/pipeline/verificador.ts conserva el analizador de C y su primera clasificación, 79 líneas.
- tests/pipeline/verificador.test.ts conserva los 265 renglones de la suite de C.
- eval/run.ts aplica C y sustituye el filtro por kind por una guarda de causaTecnica propia en el detalle, 880 líneas.
- tests/eval/run.test.ts aplica C y añade 30 casos parametrizados con lectura independiente del archivo, 2410 líneas.
- tmp_codex/RESULTADO.md recoge evidencias y decisiones.

## Encontrado

El acumulado de C y el recibo principal tienen SHA-256 7434b554ab1e005b7900fddb41230d5ccb153f2ca00d9d552fc5630373c18048. Compatible con 73dbf40da2dbc3bb9515f57494c6f67259db8f9c. Las cuatro huellas tras aplicarlo coinciden con C (salidas/c.sha256). Solo cambian después los dos archivos de eval. Sin relanzar C ni modificar generación, recepción, juez, promesas, reintentos, capturas, gasto o proveedor.

Con dobles, la tercera lectura de kind puede publicar answer o suprimir kind sin perder la pareja. Se conserva el orden histórico y se proyecta una sola vez la causa del detalle tras juez y resumen con su clave real. Los contadores y la publicación comparten el valor plano. La matriz comprueba kind, ausencia efectiva y valor publicado, recorre las respuestas de cada archivo y exige ambas claves propias literales bajo causaTecnica propia. En cada etapa hay 6 positivos con indeterminado 1 y 9 negativos con tres ceros. Siguen los controles de intentos, réplicas, parada, pendiente y definitivo. Sin mediciones reales. Los contadores no prueban truncamiento, causa histórica de la parada en R1 ni impacto en calidad.

## Órdenes ejecutadas

En cada shell, export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0 y TMPDIR="$PWD/tmp_codex". Guardas test ! -e y ! -L sobre .env.local y web/.env.local rc 0 antes de pruebas. Dependencias presentes, storeDir igual al principal, sin instalar. Se conserva la cola de pesado y el entorno del gestor. Postgres temporal del verificador en 127.0.0.1:5433. Salidas en tmp_codex/salidas, tiempos en segundos de pared. Órdenes con timeout -k 8 280 indicadas por T.

- ctx_resume, git status -sb, git rev-parse HEAD, inspección local de reglas, skills, documentación, decisiones, recibos y sondas con grep, sed, head, tail, awk, wc, ls y du, node -v, pnpm -v, consultas de configuración y dependencias rc 0 por bloque. Sin variables de cola redefinidas.
- shasum -a 256, git apply --stat, git apply --check y git apply restringido mediante --include a las cuatro rutas rc 0. apply_patch de la prueba y después de la guarda rc 0.
- T node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts -t 'concilia la pareja publicada' (rojo.txt) rc 1, 0 s, permiso Docker en context-mode. Misma orden en terminal (rojo2.txt) rc 1, 3 s, 8 fallan de 30, indeterminado 0 frente a 1 en las dos etapas por los dos kind no abstention y las dos formas positivas.
- T node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts rc 0, 8 s, 333/333 en tres archivos incluido el verde de los 30.
- T env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes rc 0, 49 s, 92 archivos, 3357 pasan y 4 omitidas, 99,92 % de líneas globales. coverage-final.json da 497/501 sentencias, 103/103 funciones y 360/371 ramas en eval/run.ts. Verificador 27/27, 6/6 y 14/14 respectivamente.
- GIT_DIR=/nonexistent T node --require tsx/cjs < tmp_codex/antecedente-C/diagRegla.cjs rc 0, 1 s, total 30, fallos 0. Las rutas aportadas ya son locales y efímeras.
- git diff --check y git diff --cached --check rc 0.
- node --input-type=module por stdin con Instrumenter local 10.1.1 rc 1 por falta de excludedMutations en el nivel superior y rc 0 corregido. python3 por stdin rc 0 para cortes sin cruces, cobertura y cotejo de multiconjuntos con inicio y fin, columnas, operador, reemplazo y multiplicidad, pasando las coordenadas del inventario a base uno. Se valida la fuente incrustada byte a byte.
- Verificador 1–79, reutilizado según autorización. mutVer3.json SHA-256 4e4aa9ddff1fc3dcde93e1a9cbc883e3a72092bafb6eb46c1f9f65fad64de1ef sin rc ni duración de origen documentados. Fuente y suite idénticas a C. Inventario regenerado feeca08a2e7b29298283560a57afee3421ca77b7c96b2eff88e5f1d59526c6aa idéntico. 72/72 coinciden, 40 CompileError, 31 Killed, 1 vivo y cero agotados. Neto 31/32 = 96,88 %.
- M = T node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:INICIO-FIN". Inventario D 9045dab0b9c60f3eda9deeb81e6dd81b5aaec2c1fd973224ebeb43e750c99638. 1171 mutantes en 1–245, 246–442, 443–632 y 633–880. Excluir CompileError del denominador y descontar del numerador muertes solo por tiempo, incluso de Vitest.

### SHA-256 de D

```
e1482d61dc8410dcb7555a647786c172437076b8d44f9a493496ce3b671040cf  eval/run.ts
dc7c4eb1f4030e46fa6c8aa5edb53f8a38b3e26f5db1e70afdd046c174de2d97  tests/eval/run.test.ts
348e7cb4751399d4917e5634282025196c27bacdb801ea4d58dbb224ef269e0c  src/pipeline/verificador.ts
cd63f2127fc2aa750d51289fd63a88f72d4c19d87d999373d449afbd3a56e497  tests/pipeline/verificador.test.ts
```

### Tramos de mutación

- M 1–245 (m1 rc=0 s=107). cp y cotejo python3 rc 0. 265/265 acreditados. 90 CompileError, 164 Killed, 9 vivos, 2 sin cobertura, 0 Timeout. Killed por tiempo descontados 0 (ninguno). Neto 164/175. SHA-256 m1.json 8e05ccc5589d811afdf0575a51d67eddabbd8f859fa7cf6c9b4c61ebe3ad73b6.

- M 246–442 (m2 rc=0 s=167). cp y cotejo python3 rc 0. 280/280 acreditados. 103 CompileError, 149 Killed, 13 vivos, 2 sin cobertura, 13 Timeout. Killed por tiempo descontados 5 (144 en L340, 146 en L340, 172 en L363, 174 en L366, 240 en L404). Neto 144/177. SHA-256 m2.json 2f6c9781f493de499adf5b723be66f2ed58c514aa5a6615adb13a298e69d9ede.

- M 443–632 (m3 rc=0 s=143). cp y cotejo python3 rc 0. 277/277 acreditados. 116 CompileError, 144 Killed, 17 vivos, 0 sin cobertura, 0 Timeout. Killed por tiempo descontados 0 (ninguno). Neto 144/161. SHA-256 m3.json 4bca64cd053c680cc328fe2248d223b9bb148cd7b6ed26edd3c92fdf7f9fc305.

- M 633–880 (m4 rc=0 s=220). cp y cotejo python3 rc 0. 349/349 acreditados. 120 CompileError, 182 Killed, 9 vivos, 0 sin cobertura, 38 Timeout. Killed por tiempo descontados 0 (ninguno). Neto 182/229. SHA-256 m4.json c435cfa8d1931f0a520f8d171bd06da6ee0de16e556268d0fcd643ac75908cc9.

### Verificación final

- python3 por entrada estándar sobre los cuatro JSON y el inventario íntegro rc 0. Coinciden 1171/1171 sin faltas ni extras, con la misma fuente D. De 1171 se excluyen 429 CompileError. Quedan 639 Killed, 48 vivos, 4 sin cobertura y 51 Timeout. Revisados los motivos de los 639 Killed, cinco son únicamente «Test timed out in 5000ms.» en m2. Se conservan los 56 agotados en el denominador. **Neto de eval/run.ts 634/742 = 85,44 %**. El umbral es por fuente. En la zona de proyección sobreviven dos vaciados de bloque (686 y 695), y agotan tiempo tres mutantes (675, 680 y 682). No se atribuye muerte a ninguno de ellos.
- python3 por entrada estándar para SHA-256 y segunda lectura de los 30 archivos de diagRegla rc 0. Se confirman los bytes de ambas rutas del analizador y la suite respecto de C. Para cada combinación de etapa y kind publicado (abstention, answer, ausente) resultan 2 parejas y 3 negativos en cinco archivos. En total, 12 archivos con indeterminado 1 y 18 con tres ceros. Cada archivo concilia por separado.
- Las pruebas acumuladas comprueban también la réplica 1 sin fallos y la 2 con esquema_invalido 1 y parada, y en otro lote la primera con indeterminado 1 y las siguientes a cero, cotejando pendiente y definitivo.
- git diff --check, git diff --cached --check, git status --short y git diff --stat finales rc 0. Solo las cuatro rutas autorizadas en el diff, sin cambios en el índice. Redacción y actualización de este recibo con cat, shasum y python3 rc 0.

Siguiente paso: auditoría del coordinador sobre D y sus evidencias locales antes de integrar.
