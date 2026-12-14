# F4-FECHASE · Fecha de consulta antes de buscar

## Skills usadas

- `encargo-codex` para comprobar los límites y el reparto de responsabilidades de D7. La integración corresponde a coordinación.
- `superpowers:systematic-debugging` para reproducir los dos contrastes y rastrear la decisión desde `runQuestion` hasta la clasificación nominal.
- `superpowers:test-driven-development` para los rojos de función, orden, núcleo y selección de versión antes de cada cambio.
- `superpowers:verification-before-completion` para contrastar salidas, recuentos, omisiones, huellas y alcance.

## Bloqueado

Ninguna comprobación de aceptación pendiente. La verificación general terminó con cuatro omisiones de plataforma ajenas al pipeline, identificadas abajo. La orden única de mutación se cortó. La comprobación de la fuente completa se cerró con tres informes nuevos de tramos disjuntos.

## Cambiado

- `src/pipeline/plan.ts` clasifica el objeto por función y número antes de resolver el sujeto. También valida el argumento de la rúbrica y aplica el control a preguntas directas sin año incidental.
- `tests/pipeline/plan.test.ts` añade pares de objeto, complemento y deíctico, los dos órdenes, propuestas e historial y separa el límite Unicode del juicio sobre nombres.
- `tests/pipeline/run.test.ts` incorpora once preguntas a la matriz sintética de tres versiones y conector vacío.
- `tests/eval/bateria.test.ts` conserva íntegra la regresión automática del acumulado D, sin edición de E.
- `tmp_codex/RESULTADO.md` recoge el diagnóstico y la verificación.

## Encontrado

### Diagnóstico y decisiones

El árbol de partida era `c807b5d`. El índice contenía las cuatro rutas de D, con SHA-256 del diff `9c38507731184733ae3f3059c5b21792b52e6f217c5771127744dbf388b4e388` y de plan.ts `e16378ad3c3b6bd2c14689f5714f2bd49f34a764a2ebcecf85f17a2983f4cc33`. El índice se conserva. Los cambios de E están en el árbol de trabajo. Sin commit ni cambios de rama.

En D, `plan.ts:92-168` aceptaba una terminación o un plural aparente. El sujeto corto se resolvía antes de descartar magnitudes. El largo pedía que el objeto completo fuese una sola palabra plural. En `run.ts:84-98` el día así aceptado llegaba a la búsqueda. Reproduje 136 búsquedas indebidas y 16 omisiones de 512, con cero errores en el contraste independiente de 112.

- #0101 y #0102. El objeto directo debe ser contenido normativo o documental, o una especificación con núcleo acreditado. Para el artículo largo se requiere además un objeto plural, un verbo de enumeración o exigencia y una acción y argumento de procedimiento reconocidos. Las clases de argumentos admiten instrumentos, participantes, bienes genéricos y unidades plurales sin ancla. Un calendario concreto, un deíctico, un estado o una magnitud sin esa función no acreditan el corte. Las sustituciones cruzan acciones y argumentos sin asociar parejas. La clasificación no usa la fecha propuesta, el reloj ni la repetición del día.
- #0107. El número procede de tipo o plazo aunque cambie el número de su complemento. El léxico positivo es acotado y puede pedir precisión para un nombre válido desconocido. La sintaxis por sí sola admitía adverbios. Cambio autorizado por coordinación a las 16:57:01 en `mesa/registro.md` del principal. El plazo de 48 aes y el de 49 dan ambos precisión. Se mantiene «ñu» y se comprueba por separado la cota 48/49 con letras Unicode fuera del plano básico en la posición de nombre de un registro.
- Sin año incidental se comprueba también la pregunta directa «qué …» con sujeto simple y corte explícito. Fuera de ese marco se conserva T39. El control de prefijo de 50.000 letras detectó que un primer intento abarcaba sujetos ajenos a ese marco. Se corrigió sin cambiar su expectativa. Se mantiene una normalización NFC por mensaje, detector único, tramos disjuntos, número constante de recorridos y patrones nominales acotados de 2 a 48 letras. Tiempo y espacio lineales en la longitud total.
- El conector de `runQuestion` usa textos distintos para serie-0 (2010-01-01), serie-1 (2028-07-14) y serie-2 (2028-07-15). Para cada una de 18 preguntas se cruzan cinco historiales, dos propuestas, dos relojes y dos conectores (720 recorridos). Con la referencia válida y evidencia hay una búsqueda, evento para serie-1 con fecha de referencia 2028-07-14 y solo ese texto en el mensaje al redactor. Sin evidencia se obtiene `sin_evidencia`. Ante lectura competidora o núcleo ausente, `fecha_por_precisar`, cero búsquedas, sin lecturas del conector, eventos de versión ni llamadas posteriores al planificador. La búsqueda recibe la consulta y el límite. La fecha se verifica en la resolución de vigencia y el pasaje.
- Solo simulación local. No se abrieron manualmente baterías ni se ejecutaron los guiones históricos `contraste-105`, `neutral`, `sonda-fechas`. Sin web, instalaciones, servicios de modelos ni gasto. Los contrastes no miden calidad jurídica general. Projectmem confirmó #0089 y avisó de 20 cambios en 30 días en run.test.ts.

### Verificación

- Los nuevos controles dieron rojo por los motivos previstos. Entre ellos, «qué tipos de permisos exige el artículo de inscripción de licencias» devolvía null y el conector se invocaba una vez donde se esperaban cero. Tras el cambio, 545/545 pruebas focales en 3 archivos y 944/944 de pipeline y evaluación en 21 archivos, con Git inaccesible para las pruebas. Ambas tandas se repitieron tras extraer el auxiliar para ESLint.
- Contrastes de D y E, 112/112 y 512/512, cero fechas erróneas y cero omisiones. También pasaron los 13 guiones sintéticos anteriores, los bloques de 48 y 64 y la neutralidad de 1.440 cruces. Sin repaso manual de los tres guiones con baterías.
- Verificación general sin mutantes, rc 0. Tipos y ESLint correctos. 86 archivos con 2.326 pruebas superadas y 4 omitidas de 2.330. En plan.ts quedaron cubiertas 164/164 sentencias, 113/113 ramas y 16/16 funciones. jscpd informó dos duplicaciones fuera de las rutas, entre cache/migrate e indice/cargar y entre salida/autorizaciones y salida/conciliacion.
- En la repetición detallada de los dos archivos con omisiones, 43 pruebas superadas y 4 omitidas. En trabajador-aislado se excluyeron una prueba para sistemas distintos de Darwin y dos sujetas a la disponibilidad del sandbox real. En llavero, `security create-keychain` devolvió rc 50. No se acredita la ejecución de esas cuatro pruebas.
- Docker local `n8njuridico-db-1` en 127.0.0.1:5433 mediante la guarda de `entornoPostgres`. Solo temporales propias. Verifiqué la desaparición de las observadas para la general, los tramos (prefijos verif_15905, verif_23339, verif_46780), la última tanda P (verif_70721) y la de omisiones (verif_71711). El corte de M dejó `verif_4715_1797264581478d4a99542f14eb18e`, única base añadida al comenzar esa orden y creada en el mismo segundo que su registro. Comprobé que estaba inactiva y la retiré por nombre exacto sin forzar conexiones. No actué sobre otras bases. El directorio temporal de Stryker de esa ejecución se trasladó a `tmp_codex/sandbox-nOONLG` tras cotejar su hora de creación con la del proceso, mediante `python3 -` con rc 0.

### Mutación de la fuente completa

La orden sobre todo el archivo agotó los 285 s. El último progreso fue 356/519 y no produjo informe. La descarté y ejecuté por separado los tres tramos siguientes. Cada uno usó la orden M con el sufijo indicado, sin ignorar estáticos y con `incremental: false`. Ningún mutante cruza los cortes de 134 y 216. Comprobé antes y después la identidad, fecha y tamaño del informe mediante `stat -f "%i %m %z" reports/mutation/mutation.json`. Tras cada éxito copié el informe a `$s/E-tramoN.json` y calculé su SHA-256.

| Líneas | Claves | Multilínea | Detectados | Agotados | Supervivientes | Error de compilación | Puntuación |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–134 | 172 | 17 | 96 | 22 | 8 | 46 | 93,65 % |
| 135–216 | 131 | 8 | 84 | 7 | 5 | 35 | 94,79 % |
| 217–305 | 216 | 11 | 172 | 0 | 11 | 33 | 93,99 % |
| Total | 519 | 36 | 352 | 29 | 24 | 114 | 94,07 % |

Usé el instrumentador local de Stryker 10.1.1 en los mismos bytes de plan.ts antes de los tramos. En cada informe comprobé el único nombre de archivo, el contenido literal y el multiconjunto de claves de su intervalo. La clave combina mutador, línea y columna de inicio y fin, y reemplazo. Sumé uno a las coordenadas del inventario de base cero. La unión coincide con las 519 claves instrumentadas, incluidas las 36 multilínea. Faltan 0 y sobran 0. No hay mutantes sin cobertura, ignorados ni con error de ejecución.

El cálculo conjunto de Stryker da (352 + 29) / 405 = 94,07 %. Sin contar agotados ni en numerador ni en denominador, 352/376 = 93,62 %. Incluso cargándolos solo al denominador, 352/405 = 86,91 %. Los 24 supervivientes afectan a la cerca JSON y retornos tempranos (41, 43), valores de capturas (63, 64), patrones de sujeto, regla y estado (162, 164, 184, 197, 212), delimitación de consulta directa (221, 223, 231) y reconocimiento de contexto (253, 262). El umbral se supera aunque esos cambios no quedaron distinguidos por las pruebas.

```text
bca56fe048a69686174734d28211b2e3a1852e11586cc6a301fc234540c1cdf5  E-tramo1.json
37b28c89548249221e98df05e1cf3b6fdd818148b3ad5b7cdc194dc42e6d799a  E-tramo2.json
bafb1d3a87fc73a6aeafa14e79388341791778fff5e532e279988f3ebe429d0f  E-tramo3.json
```

## Órdenes ejecutadas

Desde la raíz, `export TMPDIR="$PWD/tmp_codex"`, `s=tmp_codex/salidas`, `p=/Users/fonsi/Documents/n8nJuridico`, `d=$p/tmp_codex/salidas/coord-relevo/fechas`, `r=$p/docs/encargos/RECIBOS/20261214_F4-FECHASD`. Salidas largas a `$s`, análisis mediante context-mode. El intento directo de pnpm en ctx_execute dio EPERM en la cola compartida de pesado. Conservé esa cola ejecutando por CLI con redirección total y leyendo solo conclusiones en ctx_execute. Para las órdenes de producto usé `timeout -k 5s 285s /bin/zsh -c`. Las duraciones de las tandas se redondean a segundos.

1. Reconocimiento y lectura, rc 0. `ctx_resume`, `pwd`, `git status --short`, `git rev-parse --short HEAD`, `mkdir -p tmp_codex/salidas`, `cmp`, `ls`, `wc`, `rg`, `grep`, `head`, `tail`, `sed`, `find`, `shasum -a 256`, `git diff --cached | shasum -a 256` sobre reglas, mapa, conocimiento, plan, guía Vitest, skills, recibo D, registro y guiones sintéticos, rutas de producto, herramientas y configuración. Una consulta auxiliar con sustitución de proceso en sh dio rc 2, repetida con tubería rc 0. La búsqueda inicial con rg de F4-FECHA, fechas-consulta y validarFechaDelPlan en el registro general dio rc 1 sin resultados. En el principal, `pjm search "F4-FECHAS"` y `pjm precheck` de cada ruta editada del pipeline, rc 0. `pjm brief` llegó por el gancho. Ediciones con `apply_patch` y `python3 -`, rc 0.
2. Contrastes. Antes, `/bin/zsh -e "$d/contraste-d-independiente.sh"` rc 0 en 1 s y `/bin/zsh -e "$d/contraste-relevo-d.sh"` rc 1 en menos de 1 s. Tras el primer cambio los 15 guiones y los dos bloques dieron rc 0, de 0 a 1 s por orden. Repetición final de cada `/bin/zsh -e "$d/<nombre>.sh"` y de `sed -n '76,129p'` y `sed -n '137,155p'` sobre `$r/ENCARGO.md` por entrada estándar de `/bin/zsh -e`, con Python para cronometraje y huellas. Todos sin discrepancias ni omisiones. Los SHA-256 de los 13 históricos sintéticos coinciden con D. Los de los dos de E coinciden con el encargo.

| Guion o bloque | Cruces | rc | s | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| contraste-b | 80 | 0 | 0.331 | `6870c962dea687634cce0c46bfae2227699ce882d96456be2c39b87b2697f5c0` |
| contraste-c | 856 | 0 | 0.278 | `7ef6d57633829c62421358f5cab3aed6db8794ff7f0d6d2a28e49383cfeffca7` |
| contraste-funcion | 84 | 0 | 0.287 | `4e5a8038ede58b65ca817e175df7f6c53d37f6914c8512f04429787165ca400f` |
| contraste-relevo-c | 80 | 0 | 0.286 | `e50f7375f480abf68f63b613dd379c05b841f3f86f6c794a2ffa8431dd67ba61` |
| cortes | 64 | 0 | 0.279 | `c87d7da18a88612595f42a35264d6b8f5cf3253ba301dd05782d32e4750d6cc4` |
| inicial | 80 | 0 | 0.284 | `a0175d7f8fe23b91d0601f81b24b877148c562566e4e09488a5ed1d5003d296d` |
| matriz-b | 32 | 0 | 0.282 | `c17317b76d14851fa38963d2c49c7f8d2817508ba7c6ca1befbee358f2d5fbc5` |
| matriz-c | 100 | 0 | 0.286 | `349810a9cc180085ddc2e0789a75fd202ede133d487d010db1bd8107969c4af5` |
| periodos | 216 | 0 | 0.287 | `0fe33371b0de81a030f841cce4fe19b896e0d457766e855a56e5b3f09dd2ad54` |
| rangos | 32 | 0 | 0.285 | `f2465892f368e692ac3a64fe6fa1e362dbac494127324c5c7308f4437d452131` |
| sintagmas | 20 | 0 | 0.281 | `b19267b4a1dbea9154727694f43d74455471ad210aa6f39025fb024e835b3e91` |
| sonda-pipeline | 6 | 0 | 0.286 | `174c211c7702fb6acf3981f34fb3832d53292fd1e4ad2314b1397e2754b6aad5` |
| sonda-reglas | 28 | 0 | 0.281 | `9ccd5aa18624b4d8c107b9497e9eea09b92b1c0402b3094df8efee63b2f41867` |
| contraste-d-independiente | 112 | 0 | 0.286 | `c740de8e084f608294d21a669a973eb76224ae7b3a787cbbbb3b8799edfe8ab3` |
| contraste-relevo-d | 512 | 0 | 0.291 | `d07d48fb6e0ff165310bfc313c7ef6683523a2e58bb73ad2091d95f0d049eb56` |
| bloque1 | 48 | 0 | 0.288 | `eaf8b18650a59f103422554be5c3e2e59561d5bd62a7fda43855f035afc1e7ea` |
| bloque2 | 64 | 0 | 0.285 | `7ed8cc6b65f002c84a3332d07081cc1ee3dad39672344e2a3d098752ceb53cdc` |

3. Neutralidad sintética, `env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node --import tsx --input-type=module`, rc 0 en menos de 1 s. 1.440 cruces, cero indebidas y cero omisiones. Código para reproducir con la orden anterior por entrada estándar.

```js
import {validarFechaDelPlan as validar} from './src/pipeline/plan.ts'
let n=0, indebidas=0, omitidas=0
for (const accion of ['publicación','archivo','redacción'])
for (const argumento of ['estatutos','escrituras','justificantes','créditos','beneficios','entonces'])
for (const objeto of ['garantías','tipos de certificados','plazos de revisión','rendimientos','tipo de últimamente'])
for (const corte of ['a','a fecha de'])
for (const fecha of ['2025-03-05','2011-01-01'])
for (const reloj of [fecha,'2031-02-13'])
for (const historia of [[],['5/03/2025']]) {
 const pregunta='Para un ejercicio económico cerrado en 2011, ¿qué '+objeto+' requería el artículo de '+accion+' de '+argumento+' '+corte+' 5 de marzo de 2025?'
 const ok=['estatutos','escrituras','justificantes'].includes(argumento)&&['garantías','tipos de certificados','plazos de revisión'].includes(objeto)&&fecha==='2025-03-05'
 const v=validar(fecha,reloj,[pregunta.normalize('NFD').toUpperCase(),...historia])
 if(v!==(ok?fecha:null)) v?indebidas++:omitidas++
 n++
}
console.log({n,indebidas,omitidas})
if (indebidas+omitidas) process.exitCode=1
```

4. Pruebas. Órdenes en orden de referencia F, P, V y M. En F y P el proceso de pruebas recibe `GIT_DIR=/nonexistent`. V retira variables Git al preparar el entorno del hijo. En M se reinyecta mediante env.

```sh
GITHUB_ACTIONS=false DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
GITHUB_ACTIONS=false N8N_LIVE=0 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline tests/eval
GITHUB_ACTIONS=false N8N_LIVE=0 GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
GITHUB_ACTIONS=false N8N_LIVE=0 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
```

| Registro | Orden y resultado | rc | s |
| --- | --- | ---: | ---: |
| rojo | F · EPERM antes de las pruebas | 1 | 0 |
| rojo2 | F · 33 fallos esperados y 512 aciertos. Magnitudes, calendario, especificaciones y nombres inválidos | 1 | 3 |
| foco1 | F · 11 fallos y 534 aciertos. Sin año incidental y regresión de balances | 1 | 5 |
| rojo3 | F · 22 fallos y 523 aciertos al aislar el día sin año contextual | 1 | 2 |
| foco2 | F · 1 fallo y 544 aciertos. Prefijo largo de 50.000 letras | 1 | 2 |
| foco3 | F · 545/545 | 0 | 2 |
| pipeline | P · 944/944 | 0 | 4 |
| verif | V · ESLint dio complejidad 15 para un máximo de 10. Extraje la consulta directa | 1 | 7 |
| verif2 | V · 2.326 aciertos, 4 omitidas, 86 archivos | 0 | 15 |
| neutral-sintetico | Neutralidad · 1.440/1.440 | 0 | 0 |
| mutacion | M · interrumpida a los 285 s, último avance de 356/519, sin informe. Descartada por completo | 124 | 285 |
| tramo1 | M con sufijo :1-134 | 0 | 174 |
| tramo2 | M con sufijo :135-216 | 0 | 96 |
| tramo3 | M con sufijo :217-305 | 0 | 223 |
| foco-final | F final · 545/545 | 0 | 204 |
| pipeline-final | P final · 944/944 | 0 | 164 |
| omisiones | Revisión de omisiones con reporter verbose | 0 | 151 |

Repetición para identificar las omisiones

```sh
GITHUB_ACTIONS=false N8N_LIVE=0 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/llavero.test.ts tests/expediente/adaptadores/trabajador-aislado.test.ts --reporter=verbose
```

5. Entorno y comprobación documental. `docker ps --format '{{.Names}} {{.Ports}}'` y `docker exec n8njuridico-db-1 psql -U chat -d postgres -XAtc "select datname from pg_stat_database where datname ~ '^verif_' order by 1"`, rc 0. `python3 -` sobre `coverage/coverage-final.json`, rc 0. Inventario con `node --input-type=module` y `Instrumenter` resuelto por `createRequire` desde el core local. Primer intento rc 1 por anidar excludedMutations. Con `{ignorers:[],plugins:null,excludedMutations:[]}`, rc 0. Comparación de claves con `python3 -`, rc 0. En Python 3.9 fue necesario sustituir el cálculo auxiliar Counter.total por sum de sus valores. `node herramientas/pesado.mjs estado` durante las esperas, rc 0. `ps -p` desde CLI fue denegado por el sandbox. `stat -f %B` y comprobación de la base temporal con psql, rc 0. Tras el corte, el primer intento condicional dejó la temporal presente. La orden con `psql -v ON_ERROR_STOP=1` y `\gexec` filtrada a la única base propia inactiva la retiró con rc 0. El recuento final de ese nombre fue 0.
6. `git diff --check HEAD`, `git diff --cached --check`, `git diff --check`, `git diff --stat HEAD`, `git diff --binary HEAD | shasum -a 256`, `shasum -a 256` de las cuatro rutas y `git status --short`, rc 0.

7. Control del recibo con `python3 -` y SHA-256 de las cuatro rutas y los tres informes. El primer recuento de apartados dio rc 1 porque incluyó también los subtítulos. Con la expresión anclada `^## ` dio rc 0 para los cinco apartados y las siete huellas.

SHA-256 del árbol entregado frente a `HEAD` y de las rutas, con `git diff --binary HEAD` para la primera línea.

```text
b49c7a7cc3f19a9d03577f4248abf8c79a0342f8bff298f331a327bd1714e53f  diff
bf6d50290e887773c524549d151d90ee7b94bdbb7f3fa46389b111e23442fe77  src/pipeline/plan.ts
1ea88e1e1f861a80773f96170e1751d1ba4255d5d316450229cd8e01decd16c8  tests/pipeline/plan.test.ts
2a8dfad81040966ecb6c73596623bcfccda1b2fbc6f1bf3454d3cc637ff58836  tests/pipeline/run.test.ts
c2a6c8b1960afb052c1aa149f8a00413a377871ab1bb85b228c6fd140255f5c7  tests/eval/bateria.test.ts
```

Siguiente paso: Coordinación puede auditar el diff acumulado frente a c807b5d y repetir los contrastes de #0101, #0102 y #0107 antes de integrar.
