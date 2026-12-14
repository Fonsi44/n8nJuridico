# F4-OBSERVADOR · P1 #0146 · 14/12/2026

## Skills usadas

- superpowers:using-superpowers para seleccionar las instrucciones aplicables.
- superpowers:test-driven-development para escribir las pruebas y observar el fallo antes de modificar el diagnóstico.
- superpowers:verification-before-completion para contrastar resultados, códigos y huellas.
- cierre-de-sesion del repositorio para el recibo de Codex. Preparación, integración, memoria y commits corresponden al coordinador.

## Bloqueado

Pendiente acreditar el umbral del 85 % en eval/diagnostico-hechos.ts y src/pipeline/run.ts. Ambas órdenes de Stryker agotaron los 280 s (rc 124). Los últimos recuentos parciales se detallan abajo. No se computan los tiempos agotados como detecciones. Los registros de texto separados son los informes disponibles para estas dos fuentes. Quedaron dos directorios de trabajo ignorados en .stryker-tmp/ tras los cortes.

El primer intento focal terminó antes de Vitest por EPERM al crear el ticket en la caché del usuario. Se resolvió con la opción documentada N8N_PESADO_DIR dentro de TMPDIR. Las pruebas focales y generales terminaron sin fallos.

## Cambiado

- eval/diagnostico-hechos.ts recoge standaloneQuestion de la salida de P, valida el XML efectivo de V contra el caso y conserva el cotejo completo y la auditoría de la salida efectiva de R.
- tests/eval/diagnostico-hechos.test.ts separa las entradas por canal y etapa, compara los ocho pares y prueba una devolución distinta de P y tres alteraciones válidas de XML en V.
- tmp_codex/RESULTADO.md recoge la ejecución y sus límites. Registros locales separados bajo tmp_codex/salidas/.

## Encontrado

El observador anterior intentaba extraer el identificador de R en el XML de V. El rojo con las pruebas nuevas reproduce «Ensayo sintético incompleto» en las diez pruebas anteriores y la nueva prueba positiva de P. Los negativos se interpretan junto con el recorrido íntegro verde.

El diagnóstico compara la pregunta original, la lista ordenada de turnos de usuario y todos los pasajes con su referencia, norma, artículo, fecha, URL y texto. El oráculo se construye con los datos del ensayo, sin invocar el constructor productivo de V. En los 136 casos el historial exigido es vacío. Un turno insertado, una referencia distinta o un prefijo añadido al texto provocan rechazo, con 128 intervenciones por variante. El historial no vacío y la ventana se ejercitan en las pruebas acumuladas de run. Se conserva sin_verificador en las ocho filas sin V y se mantiene la distinción de los limitadores ante V inválida.

Los ocho pares aporta/inventa coinciden en la salida de P y los pasajes de V, difieren en la pregunta original y tienen expectativas opuestas. Los dobles originales y el juez permanecen intactos. Las pruebas mantienen R, I, cierre SSE, aislamiento y orden inverso. Dos ejecuciones simultáneas de la sonda coinciden entre sí y con los 136 oráculos, 68 chat y 68 eval, cero llamadas a fetch. Trazas PEVRA 72, PEV 40, PEVRAI 16 y P 8. Solo se acredita simulación determinista.

Huellas SHA-256

- Bloque de perfiles y expectativas desde const perfiles hasta beforeEach incluido, idéntico al índice, 40231a4d4f0a4b975c291e32548b48033302323c0b1a84e6aa7c9ab642e6ccf4.
- JSON de las filas observadas febb0e843ddd7f87d2c9e914c0123872f3a05c1cc77db528160aa6c59ad0ad43.
- eval/diagnostico-hechos.ts abdd3e68c740c4577e78e683a537a8e48652dca3f256c7f347a555b719bc5377.
- tests/eval/diagnostico-hechos.test.ts 29a3c94e6202920952d3b8e52185d8679d7fd36d6a15aaf4b4d1c328ca19fd68.

## Órdenes ejecutadas

- rc 0 · ctx_resume y consultas locales agrupadas con ctx_execute, pwd, git status --short, git rev-parse --short HEAD (7833ef1), git diff --stat, git diff --numstat, git diff --cached --numstat, git show, which, wc, find, ls, cat, grep, sed, head, tail, date, node y shasum -a 256. Lectura de AGENTS.md, docs/README.md, RESULTADO y REVISION de HECHOSC, skills, guía Vitest de Next, fuentes, pruebas, configuración, envoltorios e informes. Ediciones con apply_patch y recibo con cat, rc 0.
- rc 0 · mkdir -p tmp_codex/salidas y export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0. Tras el primer intento, export N8N_PESADO_DIR="$TMPDIR/pesado".
- rc 0 · test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local antes de las comprobaciones. Postgres temporal del envoltorio en 127.0.0.1:5433.
- Focal · timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/eval/diagnostico-hechos.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts
  - rojo.txt rc 1 en 0,110 s por EPERM.
  - rojo2.txt rc 1 en 2,716 s con 200 pases y 11 fallos del diagnóstico.
  - verde.txt rc 0 en 2,117 s con 211/211 en tres archivos.
- timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes · verificar.txt rc 0 en 15,647 s con 87 archivos, 2003 pases, 3 omitidas, 0 fallos. Tipos, lint, cobertura y duplicación superados.
- timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 node -r tsx/cjs con sonda en memoria, fetch bloqueado, Promise.all de dos diagnósticos y deepStrictEqual con esperado · sonda.txt rc 0 en 2,103 s.
- Mutaciones por separado · timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 GITHUB_ACTIONS=false pnpm mutar --mutate RUTA
  - src/pipeline/verificador.ts · mut-verificador rc 0 en 156,270 s. 48 generados, 24 errores de compilación, 22 muertos, 2 supervivientes (líneas 27 y 55), 0 agotados. 22/24 = 91,67 %. Informe JSON contrastado con node y copiado con cp, rc 0.

  - eval/diagnostico-hechos.ts · mut-diagnostico.txt rc 124 en 280,131 s. Último avance 199/392, 8 supervivientes y 0 tiempos agotados individuales.
  - src/pipeline/run.ts · mut-run.txt rc 124 en 280,075 s. Último avance 166/464, 9 supervivientes y 2 tiempos agotados individuales.
  - Comprobación de fuente del JSON con node tras cada corte, rc 1 en ambos casos. Se descartó la copia del informe anterior de verificador para evitar atribuirlo a otra fuente.
- git diff --check y git diff --cached --check · rc 0 ambos antes y después de Stryker.
- git diff --exit-code -- src/pipeline/run.ts src/pipeline/verificador.ts tests/pipeline/run.test.ts tests/pipeline/verificador.test.ts · rc 0. Acumulado sin ediciones adicionales.
- git diff --cached | shasum -a 256 · rc 0. Inicial y final 1502b56dd52ced77891032997bc7d83e2f47cbdeeb56bc525ef34f3ed34c965a, coincide con el encargo.
- git diff | shasum -a 256 · rc 0. Solo los dos archivos del observador, 44e73eb982be5be4b7412888fb5547d8078386758592ee1e59ef6b2b4331d861.
- shasum -a 256 de los informes y mv del listado a tmp_codex/salidas/huellas.sha256, python3 para completar el recibo y shasum -a 256 -c del listado · rc 0.

```
0348966ebd74b8d42982f62d5a8adf363b6fed085d91dafb6a204450cfe8c26a  tmp_codex/salidas/mut-diagnostico.txt
d970cfa789599cae72609684e24a4b31296057384cdea7018e8387391b60df2d  tmp_codex/salidas/mut-run.txt
d5709c276ac6584759f1e6e4ad040f30f5f7a0701123f951c5ed59ee2f29d1fb  tmp_codex/salidas/mut-verificador.txt
1e8c57fa62c96df52293db2e3f98e0ee7bd5a1522038c922f1fca1f02570ec1c  tmp_codex/salidas/rojo.txt
d2a9d7c459663f3e257cc88466c6a107adf539a9e9bd5f24ad95cfa329583d02  tmp_codex/salidas/rojo2.txt
1fdd488b7710b5f073e4c027447054391f9c43def82978775f5406483b4a8a13  tmp_codex/salidas/sonda.txt
d1780bbfadc3b620ee680360f7824328b8abccc1d25ff579b5a64e5e4835bfa6  tmp_codex/salidas/verde.txt
c9cfc63c653ae1e134f5ed295e7c4b26d8730b612751e8410c49bca37d6b4c42  tmp_codex/salidas/verificar.txt
12222dd1828188dad1a4cc78f6d59961ed28b671fd7893b3d047a38a59b949b7  tmp_codex/salidas/mut-verificador.json
```

Siguiente paso: coordinación debe auditar el cambio y completar las dos mediciones de mutación pendientes antes de acreditar el umbral por fuente.
