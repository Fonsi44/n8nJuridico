# T57 en PostgreSQL con pgvector · 14 de diciembre de 2026

**El índice HNSW de 528.210 vectores se pudo construir en este Mac** en una
instancia desechable y sin red. Tabla e índice ocuparon **8,147 GiB en disco**.
El mínimo observado de memoria libre del Mac superó el 15 %. El contenedor
alcanzó su límite. Esta prueba de capacidad no puntúa la recuperación jurídica.

Se usó la [imagen verificada](2026-12-14-pgvector.md) en un contenedor separado
con un volumen anónimo en disco. El perfil de Compose usa tmpfs para las pruebas
pequeñas. El volumen de datos de la aplicación permaneció ajeno a la carga.
No se enviaron preguntas ni textos a proveedores. Gasto de API de este ensayo, 0 €.

## Medición completa

El 14/12/2026, de 11:50:28 a 11:53:34 UTC. Un arranque. PostgreSQL 17.12
y pgvector 1.0.0, Colima arm64, cuatro CPU como máximo, sin puertos ni escucha
TCP. Tabla `UNLOGGED` con un ordinal, huella de 32 bytes y `halfvec(3072)`.
El HNSW usó distancia del coseno, `m = 16`, `ef_construction = 64`,
160 MiB de buffers compartidos, 4 GiB de memoria de mantenimiento y hasta dos
trabajadores de mantenimiento paralelos. La carga acabó a las 11:50:45 UTC.
La construcción del índice duró 153,820 s. El proceso completo tardó 186 s
entre las dos marcas, incluidos controles y cierre.

| Medida | Bytes | GiB |
| --- | ---: | ---: |
| Tabla antes de construir | 4.420.714.496 | 4,117 |
| Tabla al terminar | 4.420.804.608 | 4,117 |
| HNSW completo | 4.327.120.896 | 4,030 |
| Total de la relación | 8.747.925.504 | 8,147 |

Los 3.072 componentes de dos bytes por fila suman 3.245.322.240 B. La columna
midió 6.148 B por fila en PostgreSQL. El índice incluye su propia representación
de los vectores y la estructura HNSW. Su fichero principal ocupa 4.327.104.512 B
y el de inicialización 16.384 B. El total de la relación excluye los ficheros de
T57, los otros datos del clúster y el espacio transitorio. La instancia se retiró.

## Memoria y reserva

- Mac de 24.576 MiB. Reserva mínima del 15 % equivalente a 3.686,4 MiB.
  Se tomaron [62 muestras](2026-12-14-pgvector-carga.tsv) con `memory_pressure -Q`.
  La lectura varió del 72 % al 81 % libre. Intervalo máximo de cuatro segundos
  entre muestras y al incluir el arranque y el cierre. La comprobación se limita
  a esas observaciones. El equipo no compartía la cola con otro trabajo pesado.
- Máquina virtual de 8.306.143.232 B. Mínimo observado de `MemAvailable`
  2.746.532 KiB (2,619 GiB) y de espacio en disco 37.414.584 KiB (35,681 GiB).
- Límite del contenedor 5.120 MiB y sin ampliar el límite con intercambio.
  `memory.peak` fue 5.368.713.216 B, 4.096 B por encima del límite nominal.
  En `memory.events` hubo 56.907 eventos `max`, sin `oom`, `oom_kill`
  ni `oom_group_kill`. Hay presión de memoria en el contenedor. El pico
  incluye memoria compartida y caché de ficheros. No aísla la RAM del grafo.
  La conversión de Node se hizo en el host, con 250.624 KiB de RSS máximo
  registrado por el cliente.

La prueba acota una construcción aislada en disco. No demuestra que la tabla
y el índice quepan juntos en RAM, que se mantenga la reserva entre muestras,
ni que se pueda añadir la carga al Postgres en servicio mientras se verifica
o se atienden preguntas. El índice ocupa más que sus componentes de media precisión.

## Identidad de datos y prueba de orden

La [comprobación de las salidas T57](2026-12-14-palancas-costes.md) precede a la
conversión. El [emisor](2026-12-14-pgvector-carga.mjs) verificó el orden de las
huellas de los once lotes y el contenido de los ficheros float32. Convirtió a
media precisión en bloques de hasta 128 filas y usó COPY binario. En la tabla
hay 528.210 ordinales y otras tantas huellas distintas, con 3.072 dimensiones
en todas las filas. Todas las longitudes de los vectores fueron finitas y mayores que cero. Para los
ordinales 1, 264.105 y 528.210 coincidieron los hashes de la clave y del campo
binario entre cliente y servidor. El muestreo de vuelta se limita a esas filas.
El flujo completo de 3.273.845.601 bytes dio el SHA-256
`33ae4523e325017f85bd42c7fb8f91dbff61327e3be32f697bd4797db6a5a5b3`.

El [contraste SQL](2026-12-14-pgvector-carga.sql) utilizó cinco vectores del propio
índice, en los ordinales 1, 132.053, 264.105, 396.157 y 528.210. Para el control
se ordenó toda la tabla por distancia de coseno entre valores `halfvec` y ordinal.
Para HNSW se pidió `strict_order` y se desaconsejó el recorrido secuencial. El
plan mostrado corresponde al primer origen con `ef_search = 40`, con
`Index Scan using vecinos`. La duración de ese EXPLAIN no es una latencia del chat.

| ef_search y límite | Filas de las cinco consultas | Descensos al recalcular la distancia | Diez primeros en el mismo orden que el control | Tras reordenar |
| --- | ---: | ---: | ---: | ---: |
| 40 | 200 | 2 | 5/5 | 5/5 |
| 100 | 500 | 30 | 5/5 | 5/5 |

Un descenso indica que la distancia recalculada de un candidato fue menor que
la del anterior en el orden observado. Se contó con `LAG` sobre la posición
devuelta, una vez materializados los candidatos. El primer resultado fue el
propio vector en las diez listas. La coincidencia en los diez primeros se limita
a estas autoconsultas. En el piloto de 50.000 vectores hubo un cambio de orden
entre los diez primeros para el origen 37.500 en ambos límites. Antes de usar una
lista hay que contrastar su orden y sus ausencias. Ordenar otra vez los
candidatos recuperados no recupera los ausentes.

Quedan sin medir el efecto de la conversión frente a float32, las consultas
externas al índice, la recuperación a fecha de los artículos y la utilidad
para el chat. La pertenencia de una huella a T57 tampoco acredita su vigencia
ni la cobertura de la copia actual del BOE.

## Reproducción local

Requiere Node 24 con `Float16Array`, macOS, Colima arm64, el servicio local
habitual ya iniciado, la imagen fijada por digest disponible localmente y para
la carga completa los once lotes T57 ya comprobados. El [guion](2026-12-14-pgvector-carga.sh)
comprueba los límites y el espacio. Crea el contenedor sin red, sin descargas
y con identificación propia. Interrumpe si el Mac baja del 15 % observado,
la máquina virtual baja de 1 GiB disponible o quedan menos de 8 GiB de disco.
En cada ejecución se elige un directorio de resultados nuevo.

```sh
set -eu
mkdir -p tmp_codex/salidas
directorio=$(mktemp -d "$PWD/tmp_codex/salidas/pgvector.XXXXXXXX")
guion=docs/evidencia/2026-12-14-pgvector-carga.sh
for modo in prueba piloto completo; do
  node herramientas/pesado.mjs ejecutar --exclusivo -- /bin/bash "$guion" "$modo" "$directorio/$modo" > "$directorio/$modo.log" 2>&1
  cmp "$directorio/$modo/muestra-cliente" "$directorio/$modo/muestra-servidor"
  cmp "$directorio/$modo/antes.vol" "$directorio/$modo/despues.vol"
done
```

La primera prueba de tres filas devolvió 1. El control de tamaño comparaba
el fichero principal con todos los ficheros del índice. Se corrigió para sumar
los de datos, espacio libre, visibilidad e inicialización. La repetición dio 0
y el piloto de 50.000 filas también. La revisión independiente de Codex
`d32_pgcapacidad` detectó dos errores posibles al comprobar la escritura de
muestras y el inventario de volúmenes. Tras corregirlos, comprobar la respuesta
ante errores de E/S y limitar los huecos de muestreo, se repitió la prueba
sintética y se hizo la carga completa. Ambas dieron 0. La revisión final
confirmó las cifras y los límites de esta ejecución.

La [salida completa](2026-12-14-pgvector-carga.txt) conserva medidas, plan y
cierre. Coincidieron los inventarios de 23 volúmenes antes y después, así como
la identidad, arranque, estado y montaje de la base principal. El contenedor
de ensayo y su volumen ya no existían al terminar. Son reproducibles las
comprobaciones. Duraciones, orden aproximado y consumo pueden variar.
