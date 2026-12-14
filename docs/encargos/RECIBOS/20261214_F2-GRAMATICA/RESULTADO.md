# F2-GRAMATICA

Árbol `codex/gramatica-citas`, base comprobada `247f225b2aaf220f8ef635d4a66d6b72752356b3`. Sin commit.

## Skills usadas

- `superpowers:test-driven-development` para el rojo del normalizador, la batería de gramática y los casos adicionales de fronteras.
- `superpowers:systematic-debugging` para aislar las causas del rojo, comprobar recortes en el original y resolver los fallos de tipado y complejidad.
- `superpowers:verification-before-completion` para repetir las comprobaciones y cotejar los informes con los archivos entregados.
- Revisé la aplicabilidad de las tres skills del repositorio. Reservan el encargo y la integración al coordinador y remiten el cierre de Codex a este recibo.

## Bloqueado

Sin bloqueo de entrega. Una repetición de Stryker se interrumpió a los 280 s y se completó después en dos tramos. Tres mutantes del bucle previo de sinEtiquetas volvieron a agotar el tiempo y quedan excluidos del cálculo.

## Cambiado

- `src/comprobador/gramatica.ts` comparte la lectura del número, ordinal y sufijo, valida con Zod y devuelve posiciones UTF-16 de artículos, intervalos y miembros no reconocidos.
- `src/core/normalize.ts` importa el adaptador y delega únicamente el cuerpo de `normalizeArticleNumber`.
- `tests/comprobador/gramatica.test.ts` prueba esquemas, combinaciones y cortes, propiedades con semilla 20261211 y las rúbricas del XML de la LAU.
- `tests/core/normalize.test.ts` añade regresiones del adaptador, conservando las expectativas anteriores.
- `tmp_codex/RESULTADO.md` reúne decisiones y evidencia. Los registros de ejecución están en `tmp_codex/salidas/`.

## Encontrado

El normalizador previo utilizaba una expresión sin ordinales y con un conjunto parcial de sufijos. En el rojo devolvió null para «9.º bis», «9 nonies» y «9 quáter» en NFD. Conservar los números como cadenas permite quitar solo ceros del artículo y mantener, por ejemplo, el apartado «002». El selector del chat conserva su propio buscador, incluido el caso de números escritos con letras.

Las diecinueve grafías proceden de la especificación. Solo la API de compatibilidad reconoce también «quater» y «novies», conservando las claves distintas `9-quater` y `9-novies`. La gramática se abstiene en esas rúbricas y designaciones, aun cuando coordinación observó ambas grafías en la copia estatal. Es una limitación de cobertura. El vínculo de «Artículo 15 ter» con `a1-2` también lo comunicó coordinación. Probé la clave `15-ter` exclusivamente desde el título. No consulté la base de trabajo.

El campo de cita se entrega delimitado, sin espacios exteriores. Se conservan las repeticiones y los miembros fallidos inequívocos. Los separadores repetidos o un «y» no final invalidan la lectura. Los cortes se comprueban en el original, incluso ante un sufijo, apartado o letra separados y frente a una barra con espacios. Las palabras se comparan por token en NFC. Solo se reconstruye el guion ASCII con LF o CRLF dentro de una palabra fija. La rúbrica y la API simple admiten recorte exterior. El detector delimitará X y la norma. No se resuelven existencia, vigencia, apartados, disposiciones ni identificación por bloque.

### Crecimiento de la gramática

Medición local sintética con Node 24.22.2 y `performance.now()`. Dos calentamientos y nueve repeticiones por tamaño y patrón, con datos preparados fuera del cronómetro. Unidades UTF-16. Las medianas incluyen las comprobaciones y los tiempos individuales quedan en `salidas/crecimiento.txt`.

| Páginas | Unidades | Llamadas a campos | Campos ms | Unidades lista | Miembros | Lista ms | Unidades fallido | Fallido ms |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 20000 | 200 | 0,953 | 19998 | 2856 | 3,244 | 19998 | 0,126 |
| 25 | 50000 | 500 | 2,193 | 50000 | 7142 | 8,292 | 49998 | 0,265 |
| 50 | 100000 | 1000 | 4,418 | 99994 | 14284 | 15,103 | 99998 | 0,529 |
| 75 | 150000 | 1500 | 6,995 | 149995 | 21427 | 22,662 | 149998 | 0,810 |
| 100 | 200000 | 2000 | 9,111 | 199996 | 28570 | 27,235 | 199998 | 1,031 |

Una página contiene 20 bloques de 100 unidades completados con espacios. Una llamada por campo, siempre sobre el documento entero. Para lista y sufijo fallido se hizo una llamada por patrón y repetición. Se comprobó el intervalo, las posiciones, la clave del último sufijo válido, cada artículo de la lista, el rechazo íntegro final y el null aislado. La evolución observada es compatible con trabajo lineal en los tamaños ensayados. No mide la detección de citas ni fija una garantía de latencia.

<details>
<summary>Orden reproducible de crecimiento (rc 0)</summary>

```sh
GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx - <<'JS'
const {leerDesignaciones:leer}=require('./src/comprobador/gramatica.ts')
const {performance:p}=require('node:perf_hooks')
const pre='📜 «Arti\u0301culos ', x='09.º\u00a0bis.2 a), 10 a 12 y 15 ter'
const bloque=(pre+x+' de la LEC»').padEnd(100)
function preparar(n){
 const unidades=2000*n, texto=bloque.repeat(20*n)
 const final='10 terdeciesX', m=Math.floor((unidades-final.length)/7)
 const lista='9 bis, '.repeat(m)+final
 const malo='9 '+'ter-\n'.repeat(Math.floor((unidades-3)/5))+'X'
 function campos(){
   for(let j=pre.length;j<texto.length;j+=100){
     const l=leer(texto,j,j+x.length)
     if(l?.length!==3||l[0].articulo.inicio!==j||l[1].tipo!=='intervalo'||l[2].articulo.fin!==j+x.length||l[2].articulo.sufijo!=='ter')throw Error('campo')
   }
 }
 function larga(){
   const l=leer(lista,0)
   if(l?.length!==m+1||l.at(-1).tipo!=='no_reconocida'||l.at(-1).inicio!==m*7||l.at(-1).fin!==lista.length||l.slice(0,-1).some((e,i)=>e.articulo?.inicio!==i*7||e.articulo.fin!==i*7+5||e.articulo.sufijo!=='bis'))throw Error('lista')
 }
 function fallido(){if(leer(malo,0)!==null)throw Error('sufijo')}
 return {n,texto:texto.length, llamadas:n*20,lista:lista.length,miembros:m+1,malo:malo.length,funciones:[campos,larga,fallido]}
}
const series=[10,25,50,75,100].map(preparar)
for (const {funciones} of series) for(const f of funciones)for(let k=0;k<2;k++)f()
for(const {funciones,...s} of series){
 console.log(s.n,s.texto,s.llamadas,s.lista,s.miembros,s.malo)
 for(const f of funciones){
  const ms=Array.from({length:9},()=>{const t=p.now();f();return p.now()-t})
  console.log(f.name,...ms.map(x=>x.toFixed(3)),'mediana',ms.sort((a,b)=>a-b)[4].toFixed(3))
 }
}
JS
```
</details>

### Verificaciones

- Las dos sondas del encargo dieron rc 0. En la primera faltan 0 de 19 sufijos, `9.º bis` da `9-bis`, NFD da `9-quáter`, `000` da `0`, se conserva `9007199254740993-decies` y los cuatro controles simples dan null. La posición fue [14,27). La segunda dio 90 bloques, 53 rótulos y 53 aceptaciones. La batería contrasta las claves contra la secuencia 1 a 51, intercalando 9 bis y 21 bis.
- La focal final pasó 261 pruebas en 4 archivos (Vitest 222 ms), incluida la regresión del selector y las propiedades del núcleo sin editar. El normalizador por separado pasó 54 en 83 ms. La última verificación sin mutantes pasó tipado, lint, cobertura y duplicados, con 84 archivos, 2039 pruebas superadas y 4 omitidas (Vitest 7,58 s). No se ejecutó la batería en vivo.
- `coverage/coverage-final.json` dio 133/133 sentencias, 123/123 ramas y 25/25 funciones para la gramática, y 8/8, 2/2 y 3/3 para el normalizador.
- Primer informe completo de gramática, antes del refuerzo de las pruebas, 420 mutantes, 300 eliminados, 24 supervivientes, 3 agotados y 93 errores de compilación. Excluidos los agotados, 300/324 = 92,59 %. La repetición completa con un único proceso de pruebas quedó en 281/420 por el límite externo. No produjo JSON nuevo. `cmp` confirmó que seguía el del primer intento. No usé ese parcial para puntuar.
- Tras reforzar prefijos, posiciones, espacios y límites, repetí por funciones completas. Líneas 1–44, desde el comienzo hasta el tipo inferido de lectura. Líneas 45–201, desde `clave` hasta el final de `leerDesignaciones`. El cotejo en `agregacion.txt` comprobó bytes íntegros contra ambas copias, límites inclusivos 1 a 201, continuidad y pertenencia de cada mutante al tramo. La unión reproduce exactamente el conjunto del primer informe completo por ruta, posición inicial y final (línea y columna), mutador y sustitución, con 420 claves únicas, cero huecos y cero duplicados. Los agotados 21, 27 y 28 (líneas 12 y 16) resultaron eliminados, al igual que 13 supervivientes iniciales.
- Puntuación calculada sumando eliminados y dividiendo por eliminados más supervivientes más mutantes sin cobertura. Se excluyen errores y tiempos agotados. En los informes finales hay cero omitidos y cero errores de ejecución. La gramática quedó sin agotados. Las ubicaciones y sustituciones de los supervivientes están en `salidas/cotejo-*.txt`. En gramática incluyen guardas de índices, prefijo y frontera, la bandera de compatibilidad y el separador final. No presupongo que sean equivalentes.

| Informe | Total | Eliminados | Supervivientes | Sin cobertura | Agotados | Error compilación | Puntuación |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `gramatica-1-44-i1.json` | 87 | 46 | 0 | 0 | 0 | 41 | 100 % |
| `gramatica-45-201-i1.json` | 333 | 270 | 11 | 0 | 0 | 52 | 96,09 % |
| Gramática agregada | 420 | 316 | 11 | 0 | 0 | 93 | 96,64 % |
| `normalize1.json` | 29 | 22 | 0 | 0 | 3 | 4 | 100 % |
| `normalize2.json` | 29 | 22 | 0 | 0 | 3 | 4 | 100 % |

El normalizador se repitió completo, sin sumar ambos intentos. Los mismos tres mutantes de `sinEtiquetas` agotaron el tiempo las dos veces. El 2 vacía el bucle (6:28–10:4), el 14 fuerza falsa la condición de salida y el 15 la invierte (8:9–8:29). Las sustituciones pueden impedir la terminación. Se excluyeron los tres de numerador y denominador, con 22/22 puntuables. Incluso dejando los tres como pendientes en el denominador se obtendría 22/25 = 88 %. El bucle preexistente queda intacto. Identidades cotejadas en `repeticion-normalize.txt`.

Huella de los bytes comprobados con `shasum -a 256` (rc 0) y con las fuentes completas de los JSON.

- `src/comprobador/gramatica.ts`, 201 líneas, 8482 bytes, `918f7c0f622a48c10402c4d475ae48452e459ed1b1634ed0420a86fb33ef53a0`.
- `src/core/normalize.ts`, 24 líneas, 876 bytes, `7ed6e87af472374c445005e13f42cbf02ddb553665d07e2e870f564eeb9bca55`.

### Postgres y limpieza

Producto y mutaciones usaron el envoltorio `producto` y la base propia `verif_*` del Docker local. Inventario inicial vacío en `bases-antes.txt`. En el corte de 280 s el inventario dejó una base sin conexiones. Verifiqué la coincidencia del único nombre durante y después del intento, el prefijo, el PID 46984 y la marca de creación a 37 ms del inicio. Eliminé exclusivamente esa base sin forzar desconexiones. `bases-limpia-gramatica2.txt` quedó vacío. En la verificación final, los dos tramos y ambas ejecuciones del normalizador, las instantáneas de catálogo pasaron de una base temporal durante cada orden a cero tras ella. El cotejo inicial y final devuelve igualdad. No se imprimieron cadenas de conexión.

## Órdenes ejecutadas

Desde la raíz, `TMPDIR="$PWD/tmp_codex"` y `TSX_DISABLE_CACHE=1`. Salidas largas redirigidas a `tmp_codex/salidas/`. Límite externo de las pruebas de 280 s con margen de terminación de 6 s. Las duraciones de pared de `ordenes.txt` se redondean a segundos por diferencia de marcas.

| Orden | Registros en orden de ejecución de esa orden, rc y tiempo de pared |
| --- | --- |
| `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/core/normalize.test.ts` | `rojo-normalize` 1 (3 s, 5 rojos, 49 verdes), `normalize-final` 0 (2 s) |
| `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/comprobador/gramatica.test.ts tests/core/normalize.test.ts tests/core/propiedades.test.ts tests/pipeline/select.test.ts` | `rojo-gramatica` 1 (2 s, módulo ausente), `focal1` 0 (2 s), `rojo-fronteras` 1 (2 s, 10 fallos), `focal2` 0 (2 s), `focal3` 0 (1 s) |
| `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/comprobador/gramatica.test.ts -t 'lista sin arrastre\|coordenadas de la sonda\|rúbricas con cortes\|solo el adaptador'` | `rojo-ejecutable` 1 (2 s). Tras el fallo de importación, cinco aserciones rojas con funciones mínimas que devolvían null antes de implementar el lector |
| `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` | `verificar1` 2 (5 s, TS2345, fin opcional de la tabla), `verificar2` 1 (6 s) y `verificar3` 1 (5 s, ambos por complejidad 12 de 10), `verificar4` 0 (13 s), `verificar5` 0 (13 s) |
| `GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e '…'` en las dos sondas literales del encargo | `sonda1` y `sonda2` 0 cada una (0 s en el contador) |
| `GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -` en la prueba de tamaño reproducida arriba | `crecimiento` 0 (1 s) |
| `GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/gramatica.ts` | `gramatica1` 0 (134 s, Stryker 131 s), `gramatica2` 124 (280 s, sin informe nuevo) |
| `GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/gramatica.ts:1-44` | `gramatica-1-44-i1` 0 (57 s, Stryker 54 s) |
| `GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/gramatica.ts:45-201` | `gramatica-45-201-i1` 0 (85 s, Stryker 82 s) |
| `GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/core/normalize.ts` | `normalize1` 0 (47 s, Stryker 44 s), `normalize2` 0 (39 s, Stryker 30 s) |

- Consulta y entorno (rc 0 por orden salvo incidencias indicadas). `pwd`, `git status --short --branch`, `git rev-parse HEAD`, `mkdir -p tmp_codex/salidas`, `which` de ejecutables, `node -v`, `pnpm -v`, `uname -s`, inspección de nombres de variables PG/CI sin imprimir valores y consulta local de disponibilidad de dependencias y procesos. Dos listados con comodines sin coincidencias (1) y `ps` denegado por el entorno durante el diagnóstico de limpieza. La identidad y conexiones se comprobaron por el catálogo de Postgres.
- Lecturas con `rg`, `grep`, `sed`, `head`, `tail`, `cat`, `nl`, `wc` y `awk` (0). AGENTS, mapa, guía Next/Vitest, skills, registro de memoria, spec y planes citados, decisiones, trampas, precedente F4, tarjeta, código, pruebas y configuración del encargo. Incluida `rg -i 'leerDesignaciones|leerRubrica|designación de artículo|claveArticulo|normalizeArticleNumber' docs/`.
- En el repo principal (0 cada una), `pjm brief`, `pjm search "comprobador de citas"`, `pjm search "gramática"`, `pjm search "normalizeArticleNumber"`, `pjm precheck src/core/normalize.ts`. Confirmados el evento evt_d5d10cb0a4c1462c83b5 y el aviso de cuatro cambios. Consulta sin registrar eventos.
- Edición mediante heredoc, parche y `python3 -` (0). Inspecciones con `node -e`, `node -` y `GIT_DIR=/nonexistent node --import tsx -` para índices, XML, recortes y cobertura (0). La sonda adicional `combinaciones` comprobó 324 listas con un intervalo, dos extremos, las 27 letras, cuatro espacios y tres formas de apartado o ausencia (0).
- Consultas mediante `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db` con `psql -XAtq` sobre el catálogo de administración, filtrando nombres `verif_*` y el número de conexiones (0). `cmp` de inventarios y del JSON previo tras el corte (0). Limpieza del único residuo propio con `DROP DATABASE` sin forzar (0).
- `cp reports/mutation/mutation.json tmp_codex/salidas/<intento>.json` para cada informe nuevo (0). `awk 'END { print NR }'` por fuente (0). Cotejo de informes mediante `node -` (1 en el primer intento por un escape de salto de línea en la orden de inspección, corregido con `String.fromCharCode(10)`, 0 en los cotejos efectivos). `git diff --check` y `git status --short` (0).

Siguiente paso: auditar la entrega y los informes antes de integrar la gramática para F2-DETECTOR y F2-DIMENSIONES2.
