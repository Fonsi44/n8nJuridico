# F4-PALANCASQD · Recibo de desarrollo sintético

## Skills usadas

- `encargo-codex` para contrastar el alcance del recibo. La preparación, el lanzamiento y la integración corresponden a coordinación.
- `superpowers:test-driven-development` para presenciar las aceptaciones indebidas de QC antes de modificar la fuente, corregir y refactorizar.
- `superpowers:verification-before-completion` para repetir el focal tras refactorizar, comprobar el verificador, conciliar los mutantes y revisar los diffs.

## Bloqueado

Sin bloqueos pendientes. El acceso al socket de Docker falló en context-mode y funcionó en la terminal ordinaria. La ejecución completa de Stryker y el primer intento del tramo 1 agotaron 280 s. Se descartaron sus recuentos parciales. Los cuatro tramos completos cubren el archivo entero.

## Cambiado

- `eval/cribado-articulo.ts` conserva QC, valida la partición de intentos y la posibilidad de corte, y exige las pertenencias forzosas en la ruta puntuada.
- `tests/eval/cribado-articulo.test.ts` conserva las regresiones, añade ambos brazos y ajusta el positivo de cinco grupos para que la referencia omitida tenga una huella distinta.
- `tmp_codex/RESULTADO.md` recoge decisiones, controles y conciliación. Los registros auxiliares quedan en `tmp_codex/salidas/`.

## Encontrado

El worktree partía de `5a37b452`. El índice ya contenía solo los dos archivos de QC. El SHA-256 del diff del recibo y de `git diff --cached` coincide antes y después, `ed5fb572d38ac6bda813b06c7c3ba77c0af826c1a6ea7249ded33133686858e5`. La comprobación inversa pasó. No se reaplicó ni se alteró el índice. Los productores y contratos consultados no presentan cambios respecto de `90dfa805`. No se importaron trabajos paralelos.

La v4 de `5fffefac` coincide con el principal y con QC, SHA-256 `ec0cd627cb03a700a586cb1bb7bfaf8024db1e40ea7b93ca5b4ae949673e5d45`. La propia regla incluye la aclaración #0180. Se conservan el universo de 105, el denominador de 75 ordinarios, la parada del paso cero y el control previo a la variante. Se consultaron la medición diagnóstica, D3, D32, D33, el dictamen QC, su sonda y la regla ampliada. Sin ensayos, llamadas de pago, proveedores ni datos reales. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición.

- QC admitía el intento vacío tras completar ocho y clasificaba como fuera de bolsa una referencia cuyo texto ya había puntuado. En el antiguo positivo de cinco grupos también ocurría lo segundo. Se conserva ese caso como rechazo antes de cambiar únicamente la huella omitida para probar los cinco grupos.
- La interfaz solo ofrece huellas. Se exploran todos los prefijos admisibles de hasta cinco consultas de seis pasos. Los acortamientos estrictos no pueden formar ciclos entre consultas. Las repeticiones por movimiento solo dejan capacidad al paso final. Las evidencias cierran su consulta y una huella vacía no aporta candidatas. Se conserva el máximo de candidatas consecutivas alcanzable por reparto porque puede omitirse cualquier sufijo de resultados. Si se agotan cinco candidatas u ocho evidencias, se reserva la última candidata para el intento final útil.
- Solo si se descarta la ruta por número, las huellas presentes en todas las bolsas obligan a incluir los bloques conocidos por el oro en copias visitadas, salvo firma y preambulo. Se comprueba antes de atribuir grupos. Se mantienen los controles de copia, selección, preferencias, fechas y elegibilidad. Los datos no observados no se reconstruyen.
- Se usaron las dependencias ya instaladas. Ambos manifiestos de pnpm indican el mismo almacén local v11. Se mantuvieron el gestor, permisos y entorno de la cola compartida sin redefinir variables. Postgres temporal solo mediante el verificador. Sin cambios en el productor, juez, planificación, búsqueda ni verificador.

### Conciliación de archivos

| Archivo | Diferencia sobre QC | Líneas finales | SHA-256 |
| --- | --- | ---: | --- |
| eval/cribado-articulo.ts | +84 −5 | 385 | `6332d2f91c6f50fbc02080b38b988154c2a5f468adcdd58156a4f812bc948f10` |
| tests/eval/cribado-articulo.test.ts | +141 −1 | 796 | `7c0fe21a7c8ed097109be2895f30760a0d91eee14c79a0e008ad0be833ee990b` |

Los dos archivos figuran AM. El diff acumulado frente a HEAD contiene las dos altas y conserva NUEVO-PORQUE. El índice por sí solo corresponde a QC.

## Órdenes ejecutadas

Cada shell empezó con el entorno offline indicado abajo. Se comprobó la ausencia de los dos archivos de entorno y de enlaces antes de ejecutar pruebas, rc 0. Tiempos de pared en segundos, incluida la cola. Cada registro de la tabla tiene su salida en `tmp_codex/salidas/<registro>.txt` y los tiempos en `rc.txt`.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
export TMPDIR="$PWD/tmp_codex"
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
```

| Registro | Orden | rc | s | Resultado |
| --- | --- | ---: | ---: | --- |
| rojo | focal por context-mode | 1 | 0 | permiso denegado en Docker, sin ejecutar tests |
| rojo-terminal | focal | 1 | 5 | 17 fallos esperados y 263 verdes |
| rojo2 | focal con todos los nuevos casos | 1 | 11 | 23 fallos por falta de excepción y 263 verdes |
| verde | focal | 0 | 40 | 286 de 286 |
| verificar | verificación | 1 | 10 | ESLint por complejidad en repartir y validarRuta |
| verificar2 | verificación tras extraer prefijos, capacidad y pertenencia | 0 | 213 | tipos, lint, 94 archivos, 3765 pruebas verdes y 4 omitidas, duplicados fuera del alcance |
| focal | focal tras refactorizar | 0 | 48 | 3 archivos y 286 pruebas verdes |
| mutar | fuente completa | 124 | 280 | 196 de 569 procesados, descartado |
| tramo1 | 1–90 | 124 | 280 | 91 de 120 procesados, descartado |
| tramo2 | 90–169 | 0 | 156 | 150 registros |
| tramo3 | 169–278 | 0 | 111 | 109 registros |
| tramo4 | 278–385 | 0 | 137 | 190 registros |
| tramo1b | 1–90 | 0 | 58 | 120 registros |
| inventario | instrumentación sin ignorers | 1 | 1 | faltaba la lista de ignorers en la API local |
| inventario2 | instrumentación con lista vacía | 0 | 2 | coinciden 569 de 569 |

Órdenes de prueba por separado y en el orden de la tabla.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/cribado-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:1-90
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:90-169
cp reports/mutation/mutation.json tmp_codex/salidas/tramo2.json
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:169-278
cp reports/mutation/mutation.json tmp_codex/salidas/tramo3.json
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:278-385
cp reports/mutation/mutation.json tmp_codex/salidas/tramo4.json
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts:1-90
cp reports/mutation/mutation.json tmp_codex/salidas/tramo1b.json
git diff --check
git diff --cached --check
git diff --check HEAD
```

Las cuatro copias de informes y los tres controles de diff devolvieron 0. Los límites compartidos 90, 169 y 278 son líneas vacías. Cada tramo ejecutó las mismas 158 pruebas. Se verificaron ruta única, contenido de la fuente y listas ordenadas con multiplicidad por posición inicial y final en base 1, operador y reemplazo. Las 569 tuplas son distintas. Su SHA-256 unidas por salto de línea es `f2842cebe5bd7b197fd79e0b2bac6fa95b2d1edc2bcc499dec1d6a1dd1191ce9`.

| Tramo | Killed | Survived | Timeout | CompileError | RuntimeError |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1b | 85 | 0 | 2 | 32 | 1 |
| 2 | 126 | 7 | 4 | 13 | 0 |
| 3 | 68 | 3 | 3 | 35 | 0 |
| 4 | 126 | 0 | 0 | 64 | 0 |
| Total | 405 | 10 | 9 | 144 | 1 |

Mutación neta de la fuente **405 / (405 + 10 + 9) = 95,52 %**. Los nueve agotados cuentan solo en el denominador. Excluidos los 144 errores de compilación y el error de ejecución al mutar el algoritmo hash de la línea 25. Incluso incluyendo este último en el denominador da 405/425 = 95,29 %. Sobreviven mutaciones en las líneas 94, 96, 126 (dos), 138 (dos), 162, 209, 231 y 266.

Cotejo local por entrada estándar con la misma cola. El primer intento omitió `ignorers:[]`.

```sh
f=eval/cribado-articulo.ts
s=tmp_codex/salidas
I=$(echo node_modules/.pnpm/@stryker-mutator+instrumenter@*/node_modules/@stryker-mutator/instrumenter/dist/src/instrumenter.js)
{ timeout -k 8 280 node herramientas/pesado.mjs ejecutar -- node --input-type=module - "$I" "$f" "$s" <<'JS'
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [ruta,name,dir]=process.argv.slice(2);
const {Instrumenter}=await import('./'+ruta);
const content=fs.readFileSync(name,'utf8');
const logger={debug(){},info(){},warn(){},isDebugEnabled(){return false}};
const {mutants}=await new Instrumenter(logger).instrument([{name,content,mutate:true}],{excludedMutations:[],ignorers:[]});
const tupla=(m,d)=>JSON.stringify([m.location.start.line+d,m.location.start.column+d,m.location.end.line+d,m.location.end.column+d,m.mutatorName,m.replacement]);
const esperado=mutants.map(m=>tupla(m,1)).sort();
assert(esperado.length);
const total=[];
const estados={};
for(const n of ['1b',2,3,4]){
 const {files}=JSON.parse(fs.readFileSync(dir+'/tramo'+n+'.json','utf8'));
 assert.deepEqual(Object.keys(files),[name]);
 const file=files[name];
 assert.equal(file.source,content);
 const cuenta={};
 for (const m of file.mutants){
   total.push(tupla(m,0)); cuenta[m.status]=(cuenta[m.status]??0)+1;
   estados[m.status]=(estados[m.status]??0)+1;
   if(['Survived','RuntimeError','NoCoverage'].includes(m.status))console.log(m.status,m.location.start.line,m.mutatorName,JSON.stringify(m.replacement).slice(0,40));
 }
 console.log(n,file.mutants.length,cuenta);
}
console.log('inventario',esperado.length,total.length,new Set(total).size,createHash('sha256').update(esperado.join('\n')).digest('hex'));
total.sort();
assert.equal(total.length,esperado.length);
for(let i=0;i<total.length;i++)assert.equal(total[i],esperado[i]);
const base=total.length-(estados.CompileError??0)-(estados.RuntimeError??0);
console.log('conciliado',estados,estados.Killed,base,100*estados.Killed/base,'incluido runtime',100*estados.Killed/(total.length-(estados.CompileError??0)));
assert(estados.Killed/base>=.85);
JS
}
```

Consultas y edición mediante context-mode, rc 0 salvo las búsquedas sin coincidencias indicadas. Se usaron `ctx_resume`, `ctx_execute`, `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short --branch`, `git log -2 --oneline` sobre v4, `git rev-parse --short HEAD`, `git ls-files -s`, `git apply --reverse --check` del diff QC, `git diff` con --stat, --numstat y --name-status, `git hash-object`, `sha256sum`, `node -v`, `pnpm --version`, `node herramientas/pesado.mjs estado`, `node` y `python3` por entrada estándar, `which`, `command -v`, `ls`, `find`, `wc`, `awk`, `sed`, `grep`, `rg`, `head`, `tail`, `cut`, `sort`, `uniq`, `date`, `tee` y `cat`. Textos consultados según el encargo, AGENTS.md, docs/README.md, páginas de método y trampas, guía Vitest de Next y skills. Desde el principal, `pjm brief`, `pjm search "0180"` sin resultados, `pjm search "palancas"` y `pjm precheck eval/cribado-articulo.ts` sin alertas. La búsqueda inicial por ls en la ruta antigua de la guía y el filtro de variables N8N_PESADO_ devolvieron 1. Se localizó la guía en `app/guides/testing/vitest.md`. No se modificó la cola. Redacción del recibo con cat, rc 0. Sin commit ni cambios de rama.

Siguiente paso: auditar el diff acumulado contra HEAD y los cuatro informes de mutación antes de integrar.

