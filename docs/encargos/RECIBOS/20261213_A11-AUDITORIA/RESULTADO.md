# A11-AUDITORIA · Dictamen independiente D33

**NO CONFORME. Mantener la marca en `cb034e5727a43e1a00bb53c079d1dc72e4861ec7`.** Encontré cinco P2 y tres P3. Ningún P1 nuevo. El primer bloqueo práctico es que la tanda 2 permite iniciar garantías antes de completar la base común. Además, el comprobador rechaza rutas que el plan asigna a sus ejecutores.

Cubro **los 315 commits listados** hasta `01c249df841cb8020fa18767edba484e02b6571a` inclusive. El rango contiene 451 commits. Recalculé los 136 excluidos y comprobé el orden, la identidad y las rutas de los cinco mixtos. El worktree y `main` al inicio apuntaban a `241fca51fcfe76b2f5c2d7e7b75c2ce41d772214`. Después del corte están `66888aa` (encargo) y `241fca5` (correcciones). Consideré estas correcciones para decidir qué sigue abierto. Quedan fuera del avance de marca. El máximo de esta auditoría, si se verifica la corrección en la única reapertura, es `01c249d`.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar el flujo de auditoría. Consulté las tres skills del repositorio. `encargo-codex` e `integrar-encargo` reservan esas operaciones al coordinador. `cierre-de-sesion` remite al ejecutor a este recibo.
- `superpowers:requesting-code-review` para contrastar por separado herramientas, planes e informes históricos. Repetí localmente las pruebas decisivas y diferencié los resultados del autor.
- `superpowers:verification-before-completion` para cotejar la lista D33, repetir las pruebas sin Git y verificar el alcance final. Auditoría de lectura, sin implementación ni ciclo rojo-verde.

## Bloqueado

- Ninguna parte del inventario quedó fuera. No repetí mediciones de pago, consultas a bases reales, integración, push, suite completa, build, Playwright ni Stryker. El encargo limita las escrituras y exige fixtures. Las pruebas de frontera e integración completas incluyen operaciones Git de escritura. Seleccioné pruebas locales compatibles.
- Las 37 filas de T63, el muestreo completo de memoria, los registros originales de reposo y las trazas de las verificaciones largas no están en la evidencia resumida de la tanda. Sus tiempos y las 206 pruebas web son resultados históricos. No certifico costes cobrados, permisos externos, calidad jurídica final ni preparación para producción.

## Cambiado

- `tmp_codex/RESULTADO.md` contiene el dictamen, el alcance, los hallazgos y las órdenes.
- `tmp_codex/salidas/ordenes.txt` conserva la transcripción de las tandas R1–R52 con su retorno.
- `tmp_codex/salidas/rango.py` reproduce la extracción del encargo y cada `git show`.
- `tmp_codex/salidas/matriz.tsv` contiene una fila por commit con ordinal, SHA, retorno, grupo, líneas de diff, SHA-256 de la salida, rutas, asunto y extracto del cuerpo.
- `tmp_codex/salidas/sonda.mjs` prueba asignaciones, directorios, huellas, selección de verificaciones, archivos de test y cupos con fixtures.
- `tmp_codex/salidas/nucleo.mjs` contrasta vigencia y citas con el XML de la LAU.
- `tmp_codex/salidas/cifras.py` recalcula los resultados de 39 informes.
- `tmp_codex/salidas/replicas.py` ejecuta por lote los tres lectores versionados.
- Las demás salidas bajo `tmp_codex/salidas/` son capturas de lectura, inventarios, contrastes de los revisores y registros de ejecución. Sin cambios en archivos versionados, índice, ramas, marca ni datos del proyecto.

## Encontrado

Las líneas corresponden a `241fca5` salvo indicación. Para repetir las consultas desde la raíz en zsh uso estas abreviaturas.

```sh
export TMPDIR="$PWD/tmp_codex"
s=tmp_codex/salidas
R=docs/encargos/RECIBOS
P=docs/superpowers/plans/2026-12-13
X=$P-ejecucion-en-paralelo.md
M=docs/superpowers/plans/2026-12-12-motor-expedientes.md
I=$P-integraciones.md
L=$P-plataforma-y-lanzamiento.md
E=docs/empresa/plan-de-empresa.md
D=docs/evidencia/2026-12-13-tanda-0.md
T=$R/20261212_T63-STRYKER-RAPIDO/REVISION.md
H=$R/20261213_H04-CARRILES
```

### Primero, los siete abiertos de A10

Leí el primer dictamen en `b9df988` y la reapertura en `main` (último cambio del resultado en `0abe01e`). El primero detectó ocho P2 y tres P3. La reapertura conservó dos P2 y cinco P3. Contrasté `0abe01e`, `25056f5`, `68f34d5`, `01c249d` y el arreglo posterior.

| A10 | Estado comprobado | Prueba y resultado |
|---|---|---|
| H1 | Parcial, A11-6 | T:24-27 ya distingue la comparación posterior de la aceptación. T:4 sigue diciendo que falta la tabla. El Plan 8 ya asigna la calibración a H07. |
| H2 | Corregido | X:64-66 y `web/pruebas/almacen.test.ts:9-10,23-24`. R30 cuenta 16 archivos con preparación, 15 con ambos hooks y el caso de almacén con limpieza en `finally`. No presupongo un esquema por caso. |
| H6 | Parcial, A11-1 y 2 | M:59-64, X:97 y `web/lib/documentos/repositorio.ts:13`. C tiene la migración y el repositorio, B el proveedor. Las tres rutas dan `[]`. La secuencia aún se contradice. |
| H7 | H02 corregido, otro residuo en A11-7 | X:95 y `docs/PLANES.md:46` ya dan H02 por integrado. `git merge-base --is-ancestor 8d476af 01c249d` devuelve 0. La web y T63 también son ancestros. |
| H8 | Corregido | `rg -n 'fusión de campos|6/11' "$E" docs/empresa/fuentes/*competencia-nativos.md`. E:161 limita 6/11 a la categoría agrupada. Solo Sudespacho lo acredita explícitamente en la ficha, líneas 87 y 115 del dossier. |
| H9 | Corregido | `rg -n 'Teams 138|132,46|113,46' "$E" "$M" "$L"`. E:27 deja sin verificar desde qué plaza se cobra el extra. E:581, M:129 y L:34 asignan 132,46 € a Núremberg. Los 113,46 € son de Helsinki. No actualicé tarifas externas. |
| H11 | Corregido | R36 recuperó en `8a86846` el plan de proyecto 66-68 con «La lentitud la introduce T67» y la revisión 6-8 con «Causa sin reproducir». La revisión actual de T67:6-12 atribuye bien la frase. D:28-37 respalda el reposo como explicación plausible de los 5.449 s. No permite aislar todas las causas. |

H3, H4, H5 y H10 conservan el cierre documental de A10 para sus ejemplos. Las condiciones de D7 siguen pendientes de implementación. El recuento territorial previo tampoco se volvió a medir.

### A11-1 · P2 · La base común puede terminar después de G

**Prueba** — `git grep -nE 'P2-CUOTAS|saldo mensual por despacho|Garantías|fase G\), A y E|nada empieza' 241fca5 -- "$E" "$X" "$L"` (0). Repetida sobre `01c249d`. E:665,670-675 exige que se cumpla la condición del bloque previo. El saldo mensual está en la base común y Garantías depende de 1. L:79,116 identifica P2-CUOTAS como esa base. X:97,108-110 dice «B (fase G), A y E en paralelo», coloca P2-CUOTAS en E y permite empezar D al integrarse G. X:80-81 limita el arranque a dos carriles, sin fijar qué par respeta la dependencia.

**Efecto** — Una ejecución B+A seguida de D al terminar G puede dejar atrás el saldo mensual de E. Es una secuencia permitida en el texto, sin ejecución observada. Fijar primero las piezas obligatorias de 1 y su aceptación, o acotar expresamente la dependencia en §28. D34 da prioridad al plan de empresa.

### A11-2 · P2 · P1-CONTRATOS sigue teniendo dos momentos incompatibles

**Prueba** — `git grep -nE 'P1-CONTRATOS|no se fija un|Se define en|la tanda 0|F1-PROVEEDOR' 241fca5 -- "$X" "$L" "$E"` (0). En el corte L:47-50 y tras el arreglo L:50-53, la misma tarjeta dice que no se fija el contrato antes del productor y «Se define en la tanda 0». X:95 lo pospone, X:97 conserva «en la tanda 0 solo se define el contrato» y X:109-110 sitúa la definición por A en la 2. `241fca5` corrige la exigencia de turno solitario de 0 y modifica E:670, pero conserva «contratos con pruebas tras F1-PROVEEDOR» como salida de 1. Fuentes depende de 1 (E:671) y contiene al productor (Plan 5:45-48).

**Efecto** — Se puede exigir el contrato de índice antes de que exista su productor, o esperar a la etapa de Fuentes para poder iniciarla. Precisar qué contratos se cierran en cada momento y separar el requisito previo del consumo probado posterior.

### A11-3 · P2 · El reparto de trabajo exige rutas rechazadas por H04

**Prueba** — R30, `node "$s/sonda.mjs"` y con `GIT_DIR=/nonexistent` (0, salidas idénticas). Probé en memoria el formato real de T68 con una ruta por vez. La decisión está en `herramientas/lib/codex.mjs:83-97,138-148` y `herramientas/carriles.json:15,22,36,42`.

| Trabajo según el plan | Salida de comprobarEncargo |
|---|---|
| X:43,97 y M:52 dan G-REGISTROS a B. La traza está en `src/pipeline/run.ts:231`. | `src/pipeline/run.ts: fuera del carril B (A)`. En A devuelve `[]`. |
| X:41, L:36,47-49 y el cuerpo de `a3744f7` sitúan H06 en 0. `web/playwright.config.ts:7,26,30,61` fija 3100 y 3199. | `web/playwright.config.ts: fuera del carril 0 (E)`. En E devuelve `[]`. |
| X:51-56 reserva los compartidos al coordinador pero ordena a cada carril crear `NNN_<carril>_<nombre>.sql` en `db/migrations/`. | `db/migrations/006_A_prueba.sql: fuera del carril A (compartido)`. Igual para 0 y B–E. |

El mapa sí respeta la reserva del encargo H04:25-39. Falta distribuir esos subtrabajos entre los dueños que acepta, incluida la entrega provisional de migraciones. No se lanzó ninguna tarjeta.

### A11-4 · P2 · El comprobador acepta directorios existentes como archivos de E

**Prueba** — Misma sonda R30, rc 0. `herramientas/lib/codex.mjs:83-97,138-148` aplica prefijos con barra y luego el patrón de archivos sueltos. `herramientas/carriles.json:36,39,42` y `docs/conocimiento/paginas/encargos-codex.md:24-30` distinguen compartidos, planos y archivos concretos. Los tres objetos eran directorios según `statSync`.

- `web/migraciones`, `web/lib/redaccion` y `web/pruebas` en E dan `[]` en los tres casos.
- Los controles `web/migraciones/001_cuentas_y_consultas.sql` y `web/lib/redaccion/escrito.ts` dan «fuera del carril E (compartido)» y «fuera del carril E (C)».

`herramientas/codex.mjs:180-187,246-248` usa esta validación para declarar listo el encargo. Puede aceptar una lista sin un archivo concreto que reservar. La reproducción prueba la aceptación incorrecta, sin demostrar una escritura o colisión. Rechazar directorios en la validación del listado y conservar la posibilidad de enumerar archivos nuevos.

Reproducción mínima de A11-3 y A11-4 desde la raíz, también si se archiva únicamente este recibo.

```sh
GIT_DIR=/nonexistent node --input-type=module <<'JS'
import fs from 'node:fs'
import {comprobarEncargo} from './herramientas/lib/codex.mjs'
const t=fs.readFileSync('docs/encargos/RECIBOS/20261213_T68-PLANTILLA-SIN-USO/ENCARGO.md','utf8')
for(const [id,r] of [['B','src/pipeline/run.ts'],['0','web/playwright.config.ts'],
 ['E','web/migraciones'],['E','web/lib/redaccion'],['E','web/pruebas'],
 ['E','web/migraciones/001_cuentas_y_consultas.sql'],['E','web/lib/redaccion/escrito.ts'],
 ...[...'0ABCDE'].map(c=>[c,'db/migrations/006_'+c+'_prueba.sql'])]){
 const f=t.replace('Carril: C','Carril: '+id).replaceAll('web/lib/redaccion/escrito.ts',r)
 console.log(id,r,fs.existsSync(r)&&fs.statSync(r).isDirectory(),comprobarEncargo(f))
}
JS
```

### A11-5 · P2 · La publicación de Word carece de turno tras la autorización remota

**Prueba** — `git grep -nE 'AppSource|I2-WORD|ninguna tarjeta despliega|^\| R ' 241fca5 -- "$E" "$I" "$X"` (0). I:43-44 incluye la publicación en AppSource en I2-WORD. E:172,637 exige publicación y validación. X:75-76,97-101 coloca la tarjeta completa en la tanda local 4, exige integrarla y omite AppSource en R. E:665,675,677-678 exige completar Integraciones antes del ensayo local que precede a la autorización.

**Efecto** — D2 impide publicar para satisfacer esa condición local. Separar la prueba local del complemento de la publicación y validación en R. No observé publicación alguna. La aprobación de diseños en D34 no autoriza gastos ni despliegues.

### A11-6 · P3 · La cabecera de T63 sigue remitiendo la comparación a H04

**Prueba** — `git grep -nE 'PENDIENTES|H04-CARRILES|tabla por archivo|H07-CALIBRAR' 241fca5 -- "$T" "$D" "$X" "$L"` (0). T:4 dice «PENDIENTES» y H04. T:24-27 dice «se comparó después» y H07. D:17-18 atribuye la comparación a 37 filas y D:24 aún asigna la calibración a H04. X:25 repite ambos pendientes en una instantánea rotulada `5566b59` que ya contiene integraciones posteriores. L:39-44 reserva a H07 árbol completo, margen del 25 %, control a cuatro procesos y agotados. En el corte L:39-41 aún lo asignaba a H04.

**Efecto** — Se confunden la comparación histórica declarada y el trabajo que falta. Alinear cabecera y referencias con el alcance real de H07. La sonda sintética de cupos da 5, 4 y 4 procesos con 1.024, 1.046 y 1.094 MiB. No acredita agotamiento real.

### A11-7 · P3 · El mapa aún vuelve a poner en cola P1-INSTRUCCIONES

**Prueba** — `git grep -nE 'P1-INSTRUCCIONES|H07-CALIBRAR' 241fca5 -- docs/PLANES.md "$X" "$L"` (0). `docs/PLANES.md:46` aún dice «quedan H05-STRYKER-WEB, P1-CONTRATOS y P1-INSTRUCCIONES». Las líneas 45 y 94, L:54-60 y X:95 dan las instrucciones por hechas y posponen contratos. X:95 incluye H07. La fila 46 ya estaba en `01c249d`.

**Efecto** — El mapa puede duplicar la tarea completada en `68f34d5` y adelantar contratos. Corregir la fila y aclarar el alcance de X:105-106, que menciona `web/AGENTS.md`. Ese archivo tiene las instrucciones de Next. Los cinco avisos históricos están en los cuatro documentos de `docs/web/` y en `web/PROMPT-INTEGRACIONES-ESCRITORIO.md:3`. El arreglo posterior añade las notas de `web/README.md` y `web/INTEGRACIONES.md`.

### A11-8 · P3 · Un lote web más documentación no fuerza siempre el núcleo

**Prueba** — `git show 01c249d:"$H/REVISION.md" | nl -ba | head -22 | tail -2` y R30 (0). H04:21-22 dice «fuerza la pasada del núcleo». La huella de `herramientas/lib/verificar.mjs:74-80` excluye web y docs del núcleo. `herramientas/verificar.mjs:168-188` contempla la caducidad del sello. `herramientas/codex.mjs:455-458,504-521` acepta la marca del producto y retorna si no hay rutas puntuables.

La simulación de `verificarPuntuaciones` con las dos rutas, sin informe, con marca reutilizable y dobles de Git, disco y proceso devolvió «mismo núcleo true misma web false», una sola invocación `herramientas/verificar.mjs push` y «producto ya verificado». No apareció `--forzar-producto`. Un lote mixto pierde la excepción de solo web, pero puede reutilizar la marca. Corregir el diagnóstico del recibo. No atribuyo a esta simulación una integración real.

### Cobertura de los commits y decisiones que se sostienen

Los ordinales son los del ENCARGO. Inspeccioné cada parche y su motivación mediante extracción de rutas, cambios y cuerpo de `git show`, lectura focal y contraste por riesgo. La profundidad es distinta por tramo. Un inventario completo no equivale a repetir cada ensayo histórico.

| Ordinales de matriz.tsv | Contraste |
|---|---|
| 1–30 | Del plan BOE al esqueleto y las decisiones de documentación, herramientas y CLI. Contrasté la evolución con AGENTS, D22–D26, el lint y la configuración actual. Los pasos MCP históricos quedaron desplazados por D22. |
| 31–83 | T02–T11, cola, propiedades, caché y proveedor. Ejercité vigencia y literalidad en seis versiones de la fixture LAU, y el cupo con memoria sintética. Las llamadas, persistencia y UI reales quedan en sus recibos. |
| 84–126 | Juez, canarios, primeras baterías y cambios T13–T17. La aprobación inicial retirada no acredita la v1.2. `eval/run.ts:317,375-380,551,618` mantiene fecha por caso, control de canarios y versión del instrumento en los brazos. |
| 127–193 | Correcciones T16, verificaciones y reglas A01–A08, T37, T44 y etapa previa. Cotejé los cinco parches mixtos en su alcance, reglas y lectores de los informes. La etapa de búsqueda mide recuperación. |
| 194–270 | Motor, licencias, web, brazos T44 y T44B, T61–T66, búsqueda local y escalones. Recuento de los informes abajo. Los costes son sumas de los JSON. No renové verificaciones externas de licencias o precios. |
| 271–289 | T65, aislamiento T67, A09 y sus correcciones, D2, empresa, planes y barrido previo de la web. `d3f0cec` ya distingue numerador mixto y agregado del coordinador en `docs/evidencia/2026-12-12-brazos.md:150-158`. |
| 290–299 | Ocho commits de la rama web listados, la fusión y su documentación. Remisión al barrido de los 47 commits y D7, comprobada contra los padres de la fusión. |
| 300–304 | `28238f2`, `78af3b7`, `5913e13`, `fc3dc8d`, `e798b2e`. Fusión, T67, atribución de la lentitud, aprobación de diseños y especificación de H02. |
| 305–309 | `b9df988`, `db13901`, `73a4159`, `be9f75b`, `0abe01e`. Dos dictámenes de A10, tablas, reclasificación de pendientes y primera versión de H04. Persisten los puntos indicados. |
| 310–315 | `eade5fb`, `a3744f7`, `19278da`, `25056f5`, `68f34d5`, `01c249d`. Mapa, reparto, verificación web, T68 y contratos. Contrastados también con el arreglo posterior. |

**Mixtos.** En `6597293` revisé solo la skill de integración y su trailer. En `055053c`, solo las dos skills de encargo e integración. En `f8ee5c3` y `68868a3`, solo `docs/conocimiento/paginas/encargos-codex.md` sobre reutilización y reencargos. En `15d7633`, solo `tests/eval/run.test.ts` sobre precio del redactor, huella y saldo. Los cuatro commits de herramientas y prueba real solicitados aparte se contrastaron como apoyo a la revisión de Claude, sin sumarlos a los 315.

**T67, H02, H04 y T68.** `b1b84f0` crea la base local temporal y registra su retirada. La prueba con Docker simulado cubre salidas 0 y 7, huérfanas, colisiones y ruta de CI. La ejecución histórica con 001–005 consta en T67/RESULTADO:22 y REVISION:26. En `8d476af` los tests confirman las huellas separadas, invalidación y reutilización. D:41-49 registra 183, 14, 37, 139 y 32/30 segundos para los cinco escenarios, incluido fallo web repetido. En `3840c3d` conté 1.497 rutas y en `01c249d` 1.511, ambas con cero errores de asignación. El índice del worktree tiene 1.513. Ese control sobre archivos versionados no cubre A11-4. `2620436` elimina una línea. `git grep -n -w Plantilla 2620436^ -- web` encontró la definición y dos etiquetas. T68/PROMPT:18-21 acredita la selección de reglas web. Sus 206/206 con y sin Git constan en RESULTADO:40-41. La integración de 63 s es del coordinador y fue anterior a H05.

**Fusión y D7.** `daf9142^1..daf9142^2` tiene 47 commits, base común `c1acab9`, punta web `f6871cc`, 394 archivos y 51.668 inserciones. `git diff --exit-code daf9142^2 daf9142 -- web` devuelve 0. Fuera de web la fusión cambia solo el workflow, `docs/README.md` y ESLint. El barrido `20261213_A10-AUDITORIA-WEB/RESULTADO.md:3-5` rechazó el estado previo por el lint. La fusión lo excluye en `eslint.config.mjs:27` y añade tipos y lint independientes en `.github/workflows/verificar.yml:74-91`. D7, REVISION:8-28, permite seguir en local. Conserva dos P1 previos contra exposición externa y datos reales. Ni los tests web con Postgres ni Playwright forman parte de ese trabajo de CI. El comentario del workflow aún cita H-CARRILES. Las revisiones de H02:26 y D7:28 remiten históricamente los puertos a H04, hoy H06.

**Planes.** D34:37 y `docs/PLANES.md:26-30` concuerdan con los diseños de los planes 5 a 8. El mapa tiene 29 F y 11 X. D2:9 sigue exigiendo autorización remota. L:45-46 y X:105-106 condicionan la apertura de C, D y E a H05. D27:30 incorpora explícitamente el 85 % web en el arreglo posterior. No hay configuración Stryker en web ni dependencia en su manifiesto en el corte. Es una tarea reconocida, no una prueba superada.

**Informes históricos.** En 13 lotes de tres, el único rechazo de validez fue `823301d9`, réplica 3. El script imprime 3/100 y código 2 del ejecutor. Reconté 3/105 con un canario. Base, T44, T44B y repetición dieron respectivamente 2/315, 2/315, 3/315 y 2/315, o 2, 2, 2 y 1 sobre 300 ordinarios. T44 falla por P0 4/5/7 frente a 3. La repetición de T44B da 1/0/1 y alcance 65/60/62. Sus 102 abstenciones indebidas ordinarias se reparten en 37 de norma, 30 de auditoría, 20 de artículo, 9 de verificador y 6 de fecha. La búsqueda local pasó de peor 60 a 69 frente al mínimo 61. Los doce informes de los cuatro escalones suman 4 técnicas en 1.260 casos, 17 P0 y 2,323236 € declarados. Los doce tienen tasa de citas 1 y vigencia falsa 0. No equivalen a aprobación final del producto.

## Órdenes ejecutadas

Transcripción de cada tanda en `tmp_codex/salidas/ordenes.txt`. Los 315 retornos individuales de Git están en `matriz.tsv` y los 39 de cada repetición de los lectores en `replicas.txt` y `replicas2.txt`. Las pruebas de los revisores se contrastaron en las tandas indicadas. Todas las órdenes de prueba duraron menos de cinco minutos.

| Orden o tanda | rc y salida resumida |
|---|---|
| Inicial y R1–R9. Lecturas, `pjm brief`, `pjm search "A10"` desde el repo principal, `git show b9df988:…/RESULTADO.md` y `git show main:…/RESULTADO.md`, búsquedas de correcciones | 0. Dos dictámenes NO CONFORME. El estado antiguo de pjm no prueba la granularidad web. |
| R10. `python3 -B "$s/rango.py"` con `git show <sha> --format=%s%n%b%x00 --no-ext-diff --no-color --diff-merges=first-parent -- [rutas]` | 0 y 315 veces 0. Ningún diff vacío. |
| R11–R17 y R52. `git show` de los cuatro apoyos, recibos, efectos de tests y `commitsDelRango` con `pendientesDeAuditar` | 0. Coinciden los 315 SHA en orden y los cinco conjuntos de rutas. |
| R18. `node --test herramientas/lib/{auditoria,postgres,verificar-producto,verificar}.test.mjs` | 0, 24/24. Con `GIT_DIR=/nonexistent`, 0, 24/24. |
| R18. `node --test --test-name-pattern='^(D28 |D33 |carriles identifica|las tres reglas web|rechaza la rama|admite un reencargo|manda el recibo|una rama sin|rechaza cambios fuera|permite cambios limitados)' herramientas/lib/codex.test.mjs` | 0, 21/21. Con `GIT_DIR=/nonexistent`, 0, 21/21. |
| R19–R29. `node herramientas/codex.mjs carriles`, `node herramientas/saber.mjs lint`, consultas a los planes y la fusión | 0 salvo R21 y R24. Lint 19 páginas, avisos 40/40 y 30/30. R21 rc 1 por cierre del heredoc del resumen, repetido en R22 rc 0. R24 rc 1 del filtro de líneas sin coincidencias, R25 lee la tabla numerada rc 0. R29 no encontró la guía local de Next. No se implementó código de Next. |
| R30. `git ls-tree -r -z --name-only` de los dos cortes, `node "$s/sonda.mjs"`, repetición sin Git y `cmp` | 0 cada una. Véanse A11-3, 4, 6 y 8. |
| R31–R42. Lecturas de núcleo, informes y mixtos, `node "$s/nucleo.mjs"` y segunda ejecución sin Git | 0. Seis versiones, antes de vigencia y vigente, cita exacta aceptada, alterada rechazada, abstención ante referencia ajena, fecha anterior y cifra inventada. Conserva los signos de comparación. R32 sin coincidencias de maxRetries en brazos.md. |
| R43. `node herramientas/codex.mjs comprobar A11-AUDITORIA`, `git diff --exit-code`, `git merge-base --is-ancestor` | 0, encargo listo y árbol web idéntico. Ancestros 0 para los diez objetos del corte comprobados. 1 esperado para `241fca5`. |
| R44–R46. `python3 -IB "$s/cifras.py"`, repetición sin Git, comparación y lecturas | 0. El primer grep de F y X expandió mal la variable de zsh. R45 repitió el conteo con llaves, 29 y 11. |
| R47. `python3 -IB "$s/replicas.py"` con y sin Git y `cmp` | 0 cada una. Por pasada, 38 órdenes con 0 y `python3 -IB docs/evidencia/2026-12-12-validez.py eval/resultados/*823301d9*-r?.json` con 1 esperado. |
| R48–R52. `git grep` de los dos cortes, `git diff --exit-code` de código, comprobación D33 y estado | 0. R51, búsqueda de stryker en web/package.json, 1 por ausencia. Los archivos de código probados son iguales al corte. |
| Escritura local del diario y el recibo, validación de apartados, `git diff --check`, `git diff --cached --check` y `git status --porcelain` | 0. Sin cambios versionados. |

Siguiente paso: el autor corrige A11-1 a A11-8 en una ronda con barrido completo y solicita la única reapertura. Solo un CONFORME permitirá avanzar hasta 01c249d.
