# Preparación de F4-PALANCAS · 14 de diciembre de 2026

El [embudo después de T66](2026-12-14-embudo-t66.md) ordena los ensayos. Este contraste
local prepara el presupuesto y comprueba qué parte de la copia puede utilizar T57.
No se enviaron preguntas ni se lanzaron ensayos de pago. La mitad ciega sigue cerrada.
Se conservan D3, D9, D12 y la [regla de evaluación](../conocimiento/paginas/metodo-evaluacion.md).
Faltan el sello de cada regla y su auditoría D33 antes de ejecutar. Toda medición de v1.1
tendrá el sesgo de haber diseñado cambios sobre errores de la propia batería.

## Precios comprobados el 14/12

Tarifas públicas directas en dólares por millón de tokens. Se consultaron las páginas
originales con Firecrawl local y se contrastaron los identificadores con la
[lista de modelos de Anthropic](https://platform.claude.com/docs/en/models/overview).
La [tabla de precios](https://platform.claude.com/docs/en/about-claude/pricing)
da las siguientes cifras para la caché efímera de cinco minutos del evaluador.

| Modelo | Entrada | Escritura 5 min | Lectura | Salida |
| --- | ---: | ---: | ---: | ---: |
| `claude-haiku-5-5` hasta 100.000 tokens de entrada | 0,10 | 0,125 | 0,01 | 0,50 |
| El mismo por encima de 100.000 | 0,50 | 0,625 | 0,05 | 2,50 |
| `claude-sonnet-5-5` | 2 | 2,50 | 0,10 | 10 |

La entrada incluye la caché. Los valores con escritura de una hora serían 0,20, 1 y 4.
La lectura de Sonnet es el 5 % de la entrada. El [proveedor](../../src/llm/provider.ts#L86-L96)
aplica esa proporción por defecto para el redactor. Verificar los precios efectivos.
Se usa la convención presupuestaria de [la plataforma](../conocimiento/paginas/plataforma-claude.md)
de un euro por dólar. Antes de ejecutar se comprueban tarifas efectivas, cambio, impuestos,
saldo y reservas. Este cálculo carece de acceso a la configuración privada de las cuentas.

## Costes de los pares con tres réplicas

Referencia de código `0c8baa1`, 105 preguntas por réplica, incluidos cinco canarios.
El [evaluador](../../eval/run.ts#L466-L509) estima por caso seis planes como máximo,
dos por intento y hasta tres intentos de fuente. La etapa de búsqueda termina ahí.
El sistema añade un verificador Haiku y un redactor, sin implicación ni advisor.
Las salidas máximas son 2.000, 1.000 y 4.000 tokens, respectivamente. Se redondea cada
llamada hacia arriba al microeuro. El plan ocupa de 3.165 a 3.510 unidades de entrada
estimada. Para el verificador y el redactor se usan 95.000 y la tarifa de entrada más
cara del tramo, incluida la escritura de caché.

| Presupuesto previo | Euros |
| --- | ---: |
| Tres réplicas de etapa, un brazo Haiku | 2,660130 |
| Verificación, tres réplicas | 3,898125 |
| Redacción Haiku, tres réplicas | 4,370625 |
| Redacción Sonnet, tres réplicas | 87,412500 |
| Sistema Haiku completo, tres réplicas | 10,928880 |
| Sistema con redacción Sonnet, tres réplicas | 93,970755 |
| Artículo con dos cribados y dos lotes completos Haiku | **27,178020** |
| Redactor con dos lotes completos, control y variante | **104,899635** |

La decisión del propietario del 14/12 reemplaza los 35 € de la [estimación histórica
del embudo](2026-12-14-embudo-t66.md#L141-L142). **Toda F4-PALANCAS dispone como
máximo de 200 USD, contabilizados como 170 €**, incluidas repeticiones. También rigen
D3, los controles de gasto por proveedor y los tres límites siguientes. Cualquier
previsión de exceso obliga a parar antes del gasto y consultar al propietario.

| Palanca | Máximo real | Estimación previa de un par de 105 por brazo | Proyección histórica sin compartir controles |
| --- | ---: | ---: | ---: |
| Artículo | 10 € | 7,285920 € de sistema | 1,293778 € por dos cribados y dos lotes |
| Redactor, incluido su control | 60 € | 34,966545 € de sistema | 3,46264625 € por dos lotes |
| Híbrida | 15 € | 7,285920 € de sistema más consultas | 1,293778 € por dos cribados y dos lotes más consultas |

El cribado Haiku de búsqueda de 105 cuesta como máximo estimado 0,886710 € por
brazo, además del sistema. Con el supuesto de una solicitud de vector por pregunta
y por pasada se añaden 0,010518 € de reserva propuesta para las seis pasadas
híbridas completas. La suma histórica proyectada de estos tres diseños, sin
compartir controles, es 6,06072025 € incluida esa estimación de consultas.
No incluye repeticiones ni cambios de volumen de tokens o frecuencia de llamadas.
Puede variar también si los cribados son gratuitos, se reutilizan controles o se
interrumpe antes del final. El margen del presupuesto total queda reservado a
repeticiones justificadas. Cada sublímite continúa siendo vinculante.

## Reconstrucción del gasto del redactor

El [programa de contraste](2026-12-14-palancas-gasto.mjs) coteja los doce informes
posteriores a T66, cuatro niveles de concurrencia por tres réplicas, con los cargos
consecutivos 8.281 a 11.446 de `llm_spend`. La conexión es repetible y de solo lectura.
Exige las huellas de los informes y coteja proveedor, modelo, tarifas, horas de cada
lote, orden, número de llamadas y suma exacta en microeuros por réplica. Todos los
cargos fueron positivos. La primera suma que alcanza cada importe fija el corte en
el orden de id. Los informes indican cero reintentos y no hay etapa de implicación.
Cada réplica contiene **105 casos** y cada lote **315**. El gasto medio por lote
fue 0,580809 €. Multiplicar ese importe por tres daría 945 casos. El cociente entre
10,928880 € y el promedio observado por 315 es 18,81665.

El libro guarda modelo, entrada, salida e importe. Faltan la etiqueta de etapa y los
contadores de caché. Los importes de redacción de la tabla son **inferencias**.
El [cálculo del cargo](../../src/llm/anthropic.ts#L104-L114) suma la caché aparte de
los dos conteos registrados. A precios de Haiku en el tramo corto, el residuo en
décimas de microeuro es `10 × importe_en_microeuros − entrada − 5 × salida`.
Se observan grupos disjuntos. El de 0 a 9 es compatible con mero redondeo hacia
arriba, el de 107 a 116 con el plan, y los de 82 a 91 o 1.019 a 1.026 con la
verificación. Las bandas se eligieron al inspeccionar estos datos. No constituyen
una regla para clasificar cargos futuros ni prueban cuántos tokens leyó la caché.

En cada réplica cuadran por separado los tres tamaños con 105 planes, una
verificación por caso con bloques previos y una redacción por respuesta o por
retirada en auditoría. Los 755 cargos del primer grupo suman 1.400.935 tokens de
entrada y 687.981 de salida. Incluso el emparejamiento por suma y recuento no
identifica cada petición individual. No se asignaron cargos a preguntas concretas.

| Concurrencia | Cargos | Plan | Verificación | Redacción | Total T en € | Redacción H estimada en € | Par con Sonnet en € |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 797 | 315 | 288 | 194 | 0,604391 | 0,124495 | 3,574187 |
| 25 | 786 | 315 | 284 | 187 | 0,557856 | 0,114340 | 3,288172 |
| 50 | 793 | 315 | 290 | 188 | 0,579200 | 0,117383 | 3,388677 |
| 100 | 790 | 315 | 289 | 186 | 0,581789 | 0,128209 | 3,599549 |
| Total | 3.166 | 1.260 | 1.151 | 755 | 2,323236 | 0,484427 | 13,850585 |

Con el mismo consumo y las mismas etapas, la entrada y la salida ordinarias del
redactor cuestan 20 veces más en Sonnet. Uso el múltiplo de los cargos ya redondeados
de Haiku. Es una proyección conservadora a volumen fijo, también para lecturas de
caché cuyo multiplicador es 10. Solo la redacción Sonnet da 2,422135 € de media por
315 casos. Para un control y una variante de 315 cada uno, `2 × T + 19 × H` da
3,46264625 € de media. La diferencia respecto a la aproximación de 16 € procede
del tamaño del lote y del reparto de gasto observado.

Como sensibilidad a la falta de etiquetas, al tomar por réplica tantos cargos como
redacciones, eligiendo siempre los más baratos o los más caros, su suma entre las
doce réplicas va de 0,117657 a 1,360408 €. En el extremo caro la media del par
a volumen fijo da 7,623556 €. Incluso asignando todo el lote más caro a redacción,
`21 × 0,604391 = 12,692211 €`. Ninguno de estos cálculos sobre datos históricos
alcanza el umbral de aviso de 30 €. Un cambio en las salidas o el número de llamadas
invalida la hipótesis de volumen fijo.

## Cómo controlar las mediciones

1. Sellar en `eval/PRERREGISTRO.md` y auditar en D33 antes de gastar. Declarar el
   sesgo de v1.1, la pérdida que debe alcanzar el cribado, el corte, la configuración
   y las condiciones de descarte. Cribar primero los 105 casos con cálculo local o
   con Haiku. El modo `--etapa busqueda` incluye el plan y puede generar cargos.
   Si la variante no alcanza ninguna pérdida, no ejecutar sistema.
2. Una réplica por vez. La [orden ordinaria con tres](../../eval/run.ts#L734-L742)
   sigue tras código 1. Hace falta validar cada resultado antes de la siguiente.
   Si la primera falla la regla, descartar. Para declarar cumplimiento contar la
   peor de tres. Compartir el control entre artículo y redactor solo con el mismo
   commit, modelo y configuración congelada, incluido el corte. Identificar los tres
   informes de control, computar una vez su coste real y mostrarlo en cada
   comparación. Ambos brazos deben incluir el mismo arreglo de #0089.
3. Sonnet exclusivamente en `llmRedactor`, Haiku para el resto del flujo de modelo,
   sin Batch. Marcar solo el prefijo fijo. La [documentación de caché](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
   fija para ambos un mínimo de 512 tokens. Por debajo, la solicitud puede
   completarse sin crear ni leer caché. No deducir tokens de la longitud en bytes
   ni añadir relleno. Contabilizar por separado en cada etapa entrada ordinaria,
   escritura y lectura. **Si la primera réplica Sonnet no acredita
   `cache_read_input_tokens > 0` en la redacción, parar y avisar.** Distinguir
   uso desconocido y cero medido.
4. Antes de empezar cada palanca, anotar acumulado, reservas y tope absoluto.
   Fijar `ANTHROPIC_BUDGET_EUR` solo en el entorno de la orden, por el acumulado
   inicial de `llm_spend` más el máximo de la palanca. Conservar exactamente ese
   tope entre réplicas, brazos y reanudaciones. A las 10:15:53 UTC del 14/12 se
   observaron 11.446 cargos, 7,450247 € y cero reservas. Frente a los 50 € de D3
   quedaban 42,549753 € en ese instante. Si ese fuera el inicio del artículo, el
   valor sería 17,450247 €. Para Sonnet ese mismo ejemplo daría 67,450247 €,
   por encima de los 50 € de D3. Antes de usar un valor superior debe constar la
   autorización expresa del propietario para ese máximo y esa medición. La
   ampliación de [D9](../DECISIONES.md#L15) rige solo para F4-PALANCAS.
   Conservar su alcance y los importes de partida en el recibo. Si el exceso no
   está cubierto, detenerse antes de la primera llamada. Volver a consultar el
   libro al arrancar.
5. Conservar tanto la [comprobación previa](../../eval/run.ts#L487-L509) del lote
   como las [reservas concurrentes](../../src/llm/budget.ts#L51-L76). El saldo
   se descuenta por gasto acumulado y las reservas activas ocupan crédito. La
   [reserva por llamada](../../src/llm/anthropic.ts#L119-L134) usa bytes, margen y
   el máximo entre tramos. Puede superar la estimación de una llamada incluso tras
   el conteo de tokens. Si una comprobación falla, detener el ensayo. No elevar el
   valor para repetir. Incluir también los cargos de consulta de OpenAI en la
   palanca híbrida y comprobar su propio tope antes de emitir solicitudes.
6. Publicar por palanca y réplica previsión, acumulados, reservas, importe real,
   cargos, tokens, coste por pregunta y por respuesta. Contar cobertura, citas,
   abstenciones indebidas y errores técnicos. La adopción queda para el propietario
   después de la auditoría de Claude del informe.

## Consulta híbrida y límite de datos

El propietario autorizó el 14/12 medir por `https://api.openai.com/v1/embeddings`
exclusivamente con las preguntas públicas de desarrollo de la batería. No existe aún
un proyecto europeo acreditado. Dominio configurable con destinos cerrados, sin
redirecciones. En el dominio global exigir coincidencia exacta del id y de la pregunta
con la batería sellada antes de cualquier envío. Admitir exclusivamente datos leídos
por el evaluador de desarrollo desde ese archivo. Una pregunta real idéntica sigue
excluida aunque incluya un id válido. Se excluyen historial, reformulación,
respuestas, datos de visita, documentos y consultas reales. Enviar solo la pregunta,
el modelo y los parámetros técnicos. Las pruebas deben rechazar una entrada alterada
aunque conserve el id y demostrar cero envíos en ese caso.

Según la [ficha del modelo](https://developers.openai.com/api/docs/models/text-embedding-3-large)
y la [guía de embeddings](https://developers.openai.com/api/docs/guides/embeddings),
`text-embedding-3-large` admite las 3.072 dimensiones de T57. Exigirlas en la respuesta
y validar el vector antes de buscar. En línea se presupuestan **0,13 USD por millón**
de tokens de entrada. Una consulta de 100 tokens cuesta 0,000013 USD. El precio de
65 nanodólares por token de [la carga por lotes de T57](../../src/indice/embeber.ts#L13)
corresponde a otra modalidad. [OpenAI publicó el modelo el 25/01/2024](https://openai.com/index/new-embedding-models-and-api-updates/)
a 0,00013 USD por millar. El [recargo regional](https://developers.openai.com/api/docs/pricing)
para modelos lanzados a partir del 05/03/2026 no corresponde a esa fecha de lanzamiento.

En v1.1 las preguntas miden de 60 a 195 bytes UTF-8 y suman 13.083. Con la hipótesis
conservadora de un token por byte, una solicitud por pregunta y redondeo hacia arriba
por solicitud, se presupuestan 1.753 microeuros por réplica, 5.259 por tres y 10.518
por seis del brazo híbrido (etapa y sistema). Para el control se prevén cero envíos.
Si se propone precalcular y reutilizar el vector, la regla tendrá que distinguir coste
facturado, coste por consulta sin reutilización, fallos y latencia. Incluir reservas
y cargos en el libro, el tope de OpenAI y la disponibilidad real. No se suponen
reintentos gratuitos ni un saldo conocido de OpenAI.

Antes de la fase G, [E5-DESPLIEGUE](../superpowers/plans/2026-12-12-motor-expedientes.md)
pide al propietario crear el proyecto europeo y a Claude acreditar su configuración y
la clave del proyecto sin exponerla. La [documentación de residencia de datos](https://developers.openai.com/api/docs/guides/data-residency)
distingue almacenamiento y procesamiento regionales, incluye `/v1/embeddings` y exige
`eu.api.openai.com` para Europa. Cambiar solo el dominio no acredita la región. Las
preguntas reales siguen excluidas del dominio global.

## Correspondencia de T56 y T57 con el BOE

El [contraste reproducible](2026-12-14-palancas-t57.mjs) lee la exportación original,
su manifiesto y los once lotes terminados de un solo intento. Comprueba SHA-256 de
cada texto, cuerpo de petición, modelo, dimensiones, unicidad y conjunto de huellas
de entrada y salida. Verifica longitud, valores finitos y norma positiva de cada
vector binario. Fija el orden conservado de las huellas y los bytes de los once
binarios a partir de lo observado hoy. Esta verificación no permite detectar una
permutación previa de vectores dentro del archivo original respecto de sus etiquetas.

A las 10:30:15 y a las 10:40:06 UTC la marca del índice era 01:22:22 UTC del mismo día. Las 12.504
fichas del BOE tenían la misma fecha de actualización de origen y copia. Una transacción
de solo lectura y aislamiento repetible recalculó la huella y comprobó el identificador
de cada fragmento en los dos índices, sin desfases respecto de su ficha.

| Selección | Filas | Con vector por contenido | Huellas distintas | Distintas sin vector |
| --- | ---: | ---: | ---: | ---: |
| Índice del chat | 528.303 | 528.303 | 528.210 | 0 |
| Histórico en el corte T56 del 12/12 | 528.303 | 528.303 | 528.210 | 0 |
| Histórico completo | 673.221 | 540.455 | 653.265 | 125.055 |
| Intervalos no vacíos del histórico | 672.782 | 540.443 | 652.894 | 124.684 |
| Intervalos vacíos del histórico | 439 | 12 | 439 | 427 |

Las 528.303 procedencias de T56 coinciden por norma, bloque, parte y huella en el
chat. En el corte histórico coinciden además fecha inicial y estado de derogación.
Hay 77 huellas compartidas por 170 filas. Una huella identifica el texto. La norma,
el bloque, la versión, el intervalo y la condición de derogación deben resolverse sobre
la copia. Al reutilizar un vector se conservan todas las procedencias admisibles para
la fecha de consulta. Las huellas que faltan en fechas antiguas siguen necesitando
búsqueda léxica y un recuento separado de cobertura.

Los [empates de fecha](../../src/indice/trozos.ts#L131-L174) pueden producir intervalos
`[d,d)` que el [proveedor](../../src/indice/proveedor.ts#L25-L28) excluye. Una primera
sonda rechazaba toda igualdad de extremos y falló. Tras separar los 439 intervalos
vacíos, se sigue rechazando cualquier inversión. Nueve filas vacías comparten incluso
texto, procedencia, fecha de inicio y estado con el corte. No se suman al corte.
Los recuentos de huellas entre grupos pueden solaparse.

## Después de la recarga ordinaria

La [ejecución de las 12:00 de Madrid](2026-12-14-boe-recarga.md) cambió el contenido
local. Se repitió el cotejo completo a las 11:06:19 y 11:07:31 UTC, con la marca
11:00:04,705 UTC y las 12.505 fichas al día. Ambas lecturas dieron los mismos
recuentos y las mismas huellas de conjunto. Se volvieron a validar las entradas
y los once binarios originales de T57. No se generaron vectores nuevos.

| Selección | Filas | Con vector por contenido | Huellas distintas | Distintas sin vector |
| --- | ---: | ---: | ---: | ---: |
| Índice del chat | 528.315 | 528.301 | 528.222 | **14** |
| Histórico en el corte T56 del 12/12 | 528.303 | 528.302 | 528.210 | **1** |
| Histórico completo | 673.234 | 540.454 | 653.278 | 125.069 |
| Intervalos no vacíos del histórico | 672.795 | 540.442 | 652.907 | 124.698 |
| Intervalos vacíos del histórico | 439 | 12 | 439 | 427 |

Las 14 ausencias del índice del chat son doce altas de BOE-A-2026-26113
(`a1` a `a7`, `da`, `da-2`, `df`, `fi` y `pr`) y dos cambios de
BOE-A-1989-28112. En este último, `numero4` conserva la huella anterior hasta el
13/12 excluido. En `art2`, la huella pasó de `8e0d276b87` a `aba42b97bc`
(prefijos SHA-256). La copia local ahora indica para ese bloque el mismo inicio
del 29/11/1989 y la huella nueva incluso al resolver el 12/12. Eso explica la
única diferencia en aquel corte. El contraste detecta la diferencia de contenido
sin atribuirle efecto jurídico. Se conserva la exportación original.

Para formar el par hay que congelar la copia además de la fecha y verificar
todas las huellas justo antes y después. Una cobertura del 100 % del índice del
chat solo se observó antes de esta recarga. Excluir de la vía vectorial las
huellas no disponibles, mantener toda la vía léxica y publicar la cobertura de
ambas. Ninguna ausencia permite reutilizar por id el vector de otro texto, retirar
una pregunta del denominador o reenviar fragmentos a OpenAI.

## Memoria y entorno de ensayo

Se comprobó la [etiqueta oficial](https://hub.docker.com/r/pgvector/pgvector/tags?name=1.0.0-pg17-trixie)
`pgvector/pgvector:1.0.0-pg17-trixie` y la [variante arm64](https://hub.docker.com/layers/pgvector/pgvector/1.0.0-pg17-trixie/images/sha256-2594b17e7968e52a205d0a733836d10046cc217128a36a78e66ac38584cc1f32).
El índice multiarquitectura publicado era
`sha256:5b07d56d9dff59b4dcfa6bb385f1870c9c4a2f30389bab4444e8d361e0739061`.
El [ensayo de imagen](2026-12-14-pgvector.md) comprobó PostgreSQL 17.12 en Debian
trixie y pgvector 1.0.0 en tres proyectos desechables sin cambiar el volumen existente.

El [README de pgvector](https://github.com/pgvector/pgvector/blob/master/README.md)
(blob `b15ab2200a6c7a31e8de168b103eda3d3854904f` al consultar)
admite para HNSW e IVFFlat hasta 2.000 dimensiones de `vector` y 4.000 de `halfvec`.
Una fila `halfvec(3072)` ocupa 6.152 bytes de dato. En 528.210 huellas son
3.249.547.920 bytes, 3,026 GiB. Las fuentes float32 suman 6.490.644.480 bytes.
El cálculo excluye tabla, grafo, páginas, copias temporales y otros procesos.
El Mac tiene 24.576 MiB y el margen del 15 % equivale a 3.686,4 MiB. El motor de
Docker comunicó 8.306.143.232 bytes, unos 7.921 MiB. Es un límite adicional.
La [medición posterior en disco](2026-12-14-pgvector-carga.md) completó la tabla
y el índice de las 528.210 huellas en una instancia desechable. Ocuparon 8,147 GiB.
Las 62 muestras del Mac superaron la reserva del 15 %. El contenedor alcanzó el
límite de 5 GiB y registró presión de memoria. El contraste de orden se limita a
cinco autoconsultas. Queda por medir el brazo de búsqueda híbrida.

## Reproducción local

Desde la raíz, con Node 24 y las dependencias instaladas, el servicio local de la copia
pública y los archivos originales conservados. El programa y este documento se publican
juntos sobre el código del commit indicado.

```sh
env -i HOME="$HOME" PATH="$PATH" nice -n 10 node docs/evidencia/2026-12-14-palancas-t57.mjs --diferencias
env -i HOME="$HOME" PATH="$PATH" node docs/evidencia/2026-12-14-palancas-gasto.mjs
```

La primera orden toma la copia disponible al ejecutarla. Muestra, por selección,
hasta 25 diferencias de identidad y 25 procedencias de T56 no conservadas, sin
texto. Una recarga posterior puede cambiar el resultado. La segunda usa el libro
local del ensayo del 12/12 y las huellas fijas de las doce réplicas.

Para el estimador se fijan las huellas del código y de la batería. Si cambia un
archivo hay que examinar el cambio y volver a estimar antes del ensayo.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {PLAN_JSON_SCHEMA} from './src/pipeline/plan.ts'
import {PLANNER_SYSTEM} from './src/pipeline/prompts.ts'
import {eurCost} from './src/llm/budget.ts'
const huella = archivo => createHash('sha256').update(readFileSync(archivo)).digest('hex')
const casos = 'eval/cases/v1.1.jsonl'
assert.equal(huella(casos),'7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f')
assert.equal(huella('eval/run.ts'),'9777fb4afc13450df0c4dc922302d87940105638049f51ae7e0fcc476f9e82af')
assert.equal(huella('src/pipeline/plan.ts'),'eef9826e4a2acc2784f3d09593114598c6e77ba80dd0216367025cbe18d56ef8')
assert.equal(huella('src/pipeline/prompts.ts'),'998e39bc863cf54108d9af3b6a7b879f234ac1a7cec2862e260060792ea5d478')
assert.equal(huella('src/llm/budget.ts'),'fc805a69178b780bd0639f2437130154ec410791abf8161d038843a38533feaf')
const modelo='claude-haiku-5-5'
const entradas = readFileSync(casos,'utf8').trimEnd().split('\n').map(linea=>{
  const c=JSON.parse(linea)
  const messages=(c.historial??[]).slice(-6).map(({role,content})=>({role,content:content.slice(0,2000)}))
  messages.push({role:'user',content:'Hoy es '+c.fecha_referencia+'.\n'+c.pregunta})
  const p={system:PLANNER_SYSTEM,messages,effort:'low',maxTokens:2000,jsonSchema:PLAN_JSON_SCHEMA}
  return Buffer.byteLength(JSON.stringify(p))+Buffer.byteLength(JSON.stringify(modelo))+1024
})
assert.equal(entradas.length,105)
const h=[0.10,0.01,0.125,0.50], s=[2,0.10,2.50,10]
const coste=(inTok,outTok,[i,r,w,o])=>Math.ceil(eurCost(inTok,outTok,Math.max(i,r,w),o)*1e6)
const n=3*entradas.length
const plan=entradas.reduce((sum,t)=>sum+3*6*coste(t,2000,h),0)
const ver=n*coste(95000,1000,h)
const redH=n*coste(95000,4000,h), redS=n*coste(95000,4000,s)
const sistemaH=plan+ver+redH, sistemaS=plan+ver+redS
const articulo=2*(plan+sistemaH), parRedactor=sistemaH+sistemaS
console.log('Unidades de entrada del plan',Math.min(...entradas),Math.max(...entradas))
console.log('Microeuros en tres réplicas',{n,plan,ver,redH,redS,sistemaH,sistemaS,articulo,parRedactor})
console.log('T57 en línea, USD por entrada de 100 tokens',100*0.13/1e6)
const consultas=readFileSync(casos,'utf8').trimEnd().split('\n').map(l=>Buffer.byteLength(JSON.parse(l).pregunta))
assert.equal(consultas.length,105)
const micro=(bytes)=>Math.ceil(bytes*13/100)
const una=consultas.reduce((s,b)=>s+micro(b),0)
console.log('Bytes UTF-8 pregunta', Math.min(...consultas),Math.max(...consultas),consultas.reduce((s,b)=>s+b))
console.log('Cota propuesta microeur por réplica, tres y seis',una,3*una,6*una)
const nvec=528210, half=nvec*(2*3072+8), f32=nvec*4*3072
console.log('Bytes de halfvec, sin grafo ni tabla',half,'f32',f32)
console.log('GiB de halfvec',half/1024**3,'MiB Docker',8306143232/1024**2,'reserva MiB',24576*0.15)
JS
```

La siguiente lectura agregada da el saldo documental de D3 en la fecha de ejecución.
No obtiene claves ni muestra peticiones.

```sh
docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db sh -c 'exec psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d chat' <<'SQL'
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '15s';
SHOW transaction_read_only;
WITH acumulado AS (SELECT count(*) n,coalesce(max(id),0) id,coalesce(sum(eur),0)*1000000 cargos FROM llm_spend), pendientes AS (SELECT count(*) r,coalesce(sum(micros),0) reservas FROM llm_spend_reservations)
SELECT 'utc,cargos,id,gastado_microeur,n_reservas,reservas_microeur,margen_D3_50_microeur',to_char(now() AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"'),n,id,cargos::bigint,r,reservas::bigint,(50000000-cargos-reservas)::bigint FROM acumulado,pendientes;
ROLLBACK;
SQL
```
