0 P1 · 4 P2 · 4 P3 — A12. La marca puede avanzar por D33. Quedan ocho incidencias para el coordinador, una de ellas sobre el resto de #0023.

## Skills usadas

- superpowers:requesting-code-review para la revisión independiente de H11 y del cruce entre la tabla y los planes. Contrasté los dos informes con pruebas propias.
- superpowers:verification-before-completion para repetir las sondas con y sin Git, comprobar el corte y separar evidencia de inferencias.
- Revisé la aplicabilidad de encargo-codex. Su cabecera la reserva al coordinador. Aquí corresponde auditar, sin implementar, integrar ni cerrar la sesión del proyecto.

## Bloqueado

- La reproducción **literal** de A11 termina en rc 1 en ambos entornos. Se identifica el motivo y se ofrecen dos reproducciones controladas más abajo. Esto limita la afirmación de prueba de 1b378b9, pero permite resolver las cinco incidencias por separado.
- Por alcance no se contactó con Petete, modelos ni otros servicios, no se reprodujo una sesión real de H11 y no se verificó una autorización administrativa. Sin migraciones, suite de producto ni Stryker. No se modificaron la marca, las incidencias ni los recibos.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, alcance y reproducción.
- `tmp_codex/salidas/` — parches por SHA, lecturas filtradas, sondas, copia de pruebas aislada, órdenes y salidas. Solo auxiliares de la auditoría.

## Encontrado

### Corte y verificación previa de A11

Rango `01c249df841cb8020fa18767edba484e02b6571a..4affe9ed631e77739588acd9310df55175494340`. El HEAD del worktree es `008c6cda15c542d298e732292cb20835962cf32f`. Solo añade ENCARGO e INICIO de A12. Diferencia cero fuera de ese recibo. El clasificador del repositorio devuelve 47 commits, 28 pendientes idénticos a la lista, 19 excluidos y cero mixtos. Inspeccioné los 28 parches y sus motivos. H08–H12 se usan como evidencia de las decisiones, sin repetir D7.

En las órdenes, `s=tmp_codex/salidas`, `J=herramientas/tarjetas.json`, `X=docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`, `M=docs/superpowers/plans/2026-12-12-motor-expedientes.md`, `L=docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md`, `H=docs/encargos/RECIBOS/20261213_H11-GANCHO-ADVISOR`.

Primero contrasté los cinco expedientes de `.projectmem/issues/0020-*` a `0024-*` con R1–R4 y las observaciones del recibo de A11. `node herramientas/tarjetas.mjs comprobar` da rc 0 sin salida. `sh "$s/a11.sh"` reproduce literalmente el bloque Node del recibo y falla en `assert(siguientes(d).some(t=>t.id===i))`. La misma aserción con el id como mensaje da `F0-FUENTES:en-curso`. A11 omite las hechas y exige que las demás se ofrezcan. `herramientas/lib/tarjetas.mjs:128–130` solo ofrece pendientes.

Para distinguir el recorrido de los estados reales, `sh "$s/trans.sh"` deja avanzar las que ya están en curso, después de sus requisitos. `sh "$s/reinicio.sh"` las devuelve a pendiente en memoria y conserva todas las aserciones. Ambos dan rc 0 y los nueve recorridos comunes coinciden byte a byte. El segundo añade dos destinos R. No se da por hecho ningún trabajo real.

| Incidencia | Resultado en el corte |
|---|---|
| #0020 · R1 | Corregido lo denunciado. L:104–105,117–120 y J:115–126 separan ensayo local y apertura. E5-BETA requiere las diez E4, E5-LEGAL, E5-SEGURIDAD, ensayo, despliegues e intrusión. P6-APERTURA añade cobro y operación. P4-ISO queda después. Véanse A12-2 y 3 para otras condiciones. |
| #0021 · R2 | Corregido según el alcance explícito de 1b378b9. J:45–46,72,120 exige E0-LEGAL y las ocho G iniciales a I1-NUBE, I1-CALENDARIO e I3-NATIVA. Esta última exige también P1-CONTRATOS. El subconjunto inicial excluye la migración web. No equivale a certificar toda la fase G ni a permitir datos reales. |
| #0022 · R3 | Corregido. J:73 y salida literal `P1-CONTRATOS F1-INDICE,F1-PROVEEDOR`. |
| #0023 · R4 | Parcial. X:82,95–106 ya permite el reparto de 0, 1 y 3. La sonda da respectivamente 0/E/coordinador, coordinador/propietario y C/B/A/D/0/E/coordinador. Persiste la condición de apertura de E en A12-5. |
| #0024 · observación | Corregido. `herramientas/carriles.json:44` declara compartidos ambos ficheros. `comprobarCarriles` sobre el listado del corte devuelve `1579 []`. La CLI da `1581 rutas, 0 sin asignación única` en el worktree por los dos archivos de A12. |

La observación adicional de pago queda resuelta en J:121. Salida `P2-PAGO H05-STRYKER-WEB,P0-DECISIONES`. La posible necesidad de completar D1-ASUNTOS antes de G-WEB-MIGRACION sigue siendo **sospecha**. M:62–68 identifica una interfaz preexistente. No hay prueba de que sea insuficiente.

### Hallazgos para incidencias

**A12-1 · P2 · D32 conserva una consulta anterior a datos nuevos de ctx_execute.** H/ENCARGO.md:32–47 y H/REVISION.md:10–12,25–32. La decisión equipara shell a Bash al iniciar la orden, pero supone que todo aviso de ctx_execute carece de datos. `herramientas/lib/advisor.mjs:29–48` y `herramientas/lib/normas.mjs:289–304` reflejan esa asimetría. `node "$s/h11prueba.mjs"` (rc 0) simula una consulta válida, el mismo `pnpm eval`, resultado «3 errores» y una edición de DECISIONES. Con resultado directo y con aviso, Bash da `vigente false exigeEdit true`, ctx_execute shell da `vigente true exigeEdit false`. Se puede decidir con datos que el advisor no vio (D32, DECISIONES:34). Aplicar a ambos la caducidad por resultado y aviso de una orden que produce datos. No se ejecutó el eval. La excepción de lanzamiento por consulta posterior al último cambio de un ENCARGO limpio dio `exigeLanzar false` en los cuatro casos, tal como se pidió. No acredita que se consultara esa tarjeta concreta.

**A12-2 · P2 · Se ofrece la beta sin la página donde debe publicar las métricas.** J:112–116,126, M:136–137, L:89 y docs/PLANES.md:89. `node "$s/pruebas.mjs" | grep -E '^(E5-BETA|P6-APERTURA) '` devuelve en ambas `ofrecida true errores 0 faltan P3-MEDICION,F6-V12,F6-PUBLICAR` (E5-BETA también deja P2-PAGO para la apertura). M exige métricas publicadas por lote. P3-MEDICION crea esa página con F6-PUBLICAR. Se puede programar el cierre antes de disponer del entregable que exige su aceptación. Incorporar el requisito de página a E5-BETA o separar explícitamente la publicación.

**A12-3 · P2 · El selector ofrece trabajo remoto antes del ensayo local.** J:117–118,121,124–125, X:95–105, docs/DECISIONES.md:9 y docs/empresa/plan-de-empresa.md:677–679. El ENCARGO de H12:13 deja el orden a las dependencias. `node "$s/pruebas.mjs" | tail -1` da `R tras solo H05 [ 'I1-ENTRADA' ] []`. `sh "$s/reinicio.sh" | head -2` da `I1-ENTRADA H05-STRYKER-WEB` y `P5-DESPLIEGUE H05-STRYKER-WEB,P0-DECISIONES,E0-LEGAL,P4-LEGAL`. Ni el ensayo ni la verificación de proveedores I0-GOOGLE e I0-ENTRA preceden al intercambio con origen definitivo. El despliegue puede preceder incluso a E4. Codificar el ensayo como requisito de las entradas a R que lo necesitan y preservar el visto bueno manual. El resultado demuestra selección prematura, sin ejecución ni permiso remoto.

**A12-4 · P2 · La justificación de la exención completa de Gitleaks es falsa.** `.gitleaks.toml:5–7`, docs/README.md:69 y `herramientas/lib/tarjetas.mjs:18–24`. `node "$s/pruebas.mjs" | grep 'texto libre'` da `texto libre en tandas, comprobarTarjetas []`. Añadir en memoria una tanda sin uso llamada «Texto ordinario de prueba sin formato de identificador» supera incluso el cotejo del bloque generado. También hay rutas y claves de planes. El patrón excluye el fichero entero para todas las reglas por el falso positivo de una sola. Acotar la excepción al falso positivo verificado. No se introdujo ni detectó ningún secreto.

**A12-5 · P3 · Resto de #0023 sobre H05.** X:108–109 y L:46–47 exigen H05 antes de abrir E. J:8 asigna H05 a E. `node "$s/pruebas.mjs" | grep 'sin H05'` da `sin H05 en CDE [ 'H05-STRYKER-WEB' ]`. Es precisamente la única excepción entre las tarjetas abiertas de esos tres carriles. Documentar que E puede preparar esa herramienta en la tanda 0. No hay ciclo en el JSON.

**A12-6 · P3 · Estado de E0 incompatible con la regla de inicio.** J:23,26, docs/PLANES.md:126,129, X:105–106 y M:35–38. `node "$s/pruebas.mjs" | grep 'en curso'` da `en curso sin requisito hecho [ 'E0-VERIFICAR' ]`. Tanto E0 como F0 están en curso, aunque el primero depende del segundo en la misma tanda. Las comprobaciones independientes pueden avanzar en paralelo, pero la tabla no distingue ese trabajo del consumo final. Separar el consumo o precisar la regla de inicio. La aserción de A11 falla por el tratamiento de «en curso» en el script, con independencia de esta contradicción.

**A12-7 · P3 · Petete conserva instrucciones incompatibles en la documentación de F0.** `f=docs/empresa/fuentes/2026-12-13-tanda1-fuentes.md; sed -n '17p;77p;87p' "$f"; sed -n '20,28p' docs/conocimiento/paginas/reutilizacion-fuentes.md` (rc 0). F0 dice «Texto completo pide sesión» y «No ingerir aún Petete» hasta resolver, entre otros puntos, una petición escrita. La página vigente corrige el dato de sesión y registra que F5 automatizará la lectura. Marcar en F0 qué era recomendación previa, actualizar el dato técnico y distinguir el acceso puntual de la ingesta periódica. El conflicto técnico es documentalmente comprobable. No se concluye que exista permiso o prohibición de extracción masiva.

**A12-8 · P3 · La revisión de H11 atribuye una causa que el extracto no puede demostrar.** `rg -n 'hipótesis|el orden final|Aceptación pendiente|por leer el JSONL' "$H"/{ENCARGO,RESULTADO,REVISION}.md` (rc 0). ENCARGO:28 la califica de hipótesis. RESULTADO:12 explica que no se conoce cuándo vio cada escritura el gancho. REVISION:14 deja pendiente el uso real y :27–28 atribuye los dos bloqueos a la lectura prematura. El doble prueba plausibilidad. La causa histórica sigue siendo **sospecha** y así debe figurar.

### Dictamen sobre las decisiones y cobertura

- **D33** (docs/DECISIONES.md:35). La elección del propietario figura en projectmem, evento evt_809cd02dc1ff4b8a8016. La marca real sigue en 01c249d. El recibo A11 supera la función de verificación para sus 315 pendientes y las cinco incidencias tienen dueño. La regla depende de la revisión humana. `herramientas/lib/auditoria.mjs:104–117` comprueba rango, lista y línea de revisión. En la sonda sintética incluso con resultado «P1: 1» y sin incidencias, `verificado: SÍ admite` y `verificado: NO rechaza`. No valida el recuento. Es una limitación del control previo, sin evidencia de avance indebido en A11.
- **D35** (ibid.:37). El informe de motor de tanda 1:44–50 respalda la opción sin Ghostscript desde OCRmyPDF 17. `expedientes.md:38–41` reconoce límites y PDF normal si falla. M:27–31 y la spec del motor:326 describen generador y etiquetado. L:96–105 mantiene revisión propia y prueba externa. M:26 conserva una regla previa de custodia de expedientes reales. No la interpreto como autorización para usarlos en pruebas D35. No se acredita una instalación, una medición real ni la validez jurídica de la cláusula.
- **Petete**. Los eventos evt_6e139b38617743ec9bb1 y evt_028d64e930544e12a881 respaldan el registro del ensayo V0001-24 y la decisión del propietario. F0:55–59 cita el aviso, el catálogo, la respuesta «no viable» y robots vacío. La lectura del RD 1495/2011 y el alcance de la exclusión tributaria son interpretaciones propias. La respuesta oficial sobre la falta de otra modalidad automática no concede autorización expresa ni prueba por sí sola una prohibición. La spec del chat:170–177 sí fija una petición cada dos segundos y caché. Sin tráfico de red en esta auditoría.

| Parches inspeccionados | Motivación y contraste |
|---|---|
| 241fca5, 9073e12 | Separar H07 de H04, contratos y saldo de la base común, actualizar instrucciones y D27. Cotejados §28, L, X y el mapa. El consumo de F1 se completa en 1b378b9. |
| ebfa190, 9f4918c, 380557c | Reapertura y límites de H08/B. Patrón en minúsculas y numeración consecutiva coinciden con web/lib/bd/migraciones.ts:11. El reencargo conserva la exención de auditorías. |
| 89bf72b, 0454726, ee70bc9, c1a1f9f, 4b803f7, 54ed2a0 | Evidencia F0/E0, D10 en D4, separación de D35 y revisión propia con descargo. Véanse D35 y A12-7. |
| ba08798, 0f210a1, c3e9230 | Distinguir acceso de decisión de automatizar. La decisión final consta en projectmem. 0f210a1 actualiza también H09 y las migraciones. |
| a7dfeb1, 73886cf, a7812d0, 0839c28 | Marcadores, propiedad, orden único y viñetas de H09, aviso de cierre H10. El aviso no avanza la marca. |
| c2b4ceb, 0839c28 | Diseño y acotación de la espera de H11, revisión y aceptación pendiente. A12-1 y 8. |
| 3b43668, bdd89c6, 5a8115c, 271e0e5, 9e549f0 | Separar SSO, migración y publicación de Word, retirar órdenes duplicadas y recuperar dependencias. La tabla pasa de 119 a 120. A12-6 y contraste de A11. |
| ac4b79d, 2277f5c | H12 abandona los grupos que retenían trabajo independiente y añade la puerta del lint. Los datos deben expresar el orden. A12-2 a 4. |
| 50aa151, 1b378b9 | Nueva regla y verificación de #0020–24. 121 tarjetas, bloque al día, resto en A12-5. |

## Órdenes ejecutadas

Desde la raíz, `export TMPDIR="$PWD/tmp_codex" GIT_OPTIONAL_LOCKS=0; s=tmp_codex/salidas`. Códigos de las pruebas por invocación en `salidas/ordenes.txt` y de los 28 `git show` en `salidas/rc.txt`. Los filtros de lectura se agrupan por archivo. Las sondas se conservan en salidas y se resumen arriba para el recibo.

| Orden o grupo | rc y salida |
|---|---|
| `pwd`, `mkdir -p "$s"`, `git rev-parse HEAD`, `git status --short`, `git diff --name-only 4affe9e HEAD`, `git diff --exit-code 4affe9e -- . ':!docs/encargos/RECIBOS/20261213_A12-AUDITORIA/*'` | 0 cada una. Dos entradas de A12 y ningún cambio versionado local. |
| `cat`, `wc`, `head`, `tail`, `rg -n`, `grep`, `nl -ba`, `sed -n`, `cut`, `sort`, `uniq`, `paste` sobre reglas, skills, recibos, issues, parches y rutas citadas | Lecturas y filtros con coincidencia 0. Búsqueda inicial de memoria A12/H11 y filtros sin coincidencias 1, sin evidencia utilizada. |
| `cd /Users/fonsi/Documents/n8nJuridico && pjm search "D33"` y equivalente para Petete y D35 | 0 cada una. D33 y Petete corroborados, D35 «No matches». |
| `sed -n '/^node --input-type=module <<.JS.$/,/^JS$/p' docs/encargos/RECIBOS/20261213_A11-AUDITORIA/RESULTADO.md >"$s/a11.sh"`, `sh "$s/a11.sh"`, `sh "$s/diag.sh"` | 0, 1, 1. Fallo explicado arriba. `sh "$s/trans.sh"` y `sh "$s/reinicio.sh"` 0. |
| `git log --oneline 01c249d..4affe9e`, `git log --reverse --format='%h %s%n%b' 01c249d..4affe9e`, `node --input-type=module` con commitsDelRango y pendientesDeAuditar, `cmp "$s/lista.txt" "$s/sha.txt"`, `git show <sha>` por cada pendiente, `git ls-tree -r --name-only 4affe9e`, `node "$s/corte.mjs"` | 0 todos. Listas iguales, 28/28 parches, 1579 rutas. Matriz en corte.txt. |
| `node herramientas/codex.mjs carriles`, `node herramientas/saber.mjs lint` | 0 y 0. Sin conflictos. 19 páginas, avisos de topes 40/40 y 30/30. |
| `mkdir -p`, `cp` de tarjetas, saber y sus módulos en salidas/copia, creación de sondas con `cat`, `sed` y `node` | 0 salvo dos inserciones de sed incompatibles con BSD (1) y dos cmp sin fichero (2). Regenerado con Node y repetido. La copia contiene los temporales relativos del test de lint. |
| `sh "$s/repetir.sh"` con entorno normal y con `GIT_DIR=/nonexistent` | 0 el envoltorio. En cada entorno, A11 literal 1, trans y reinicio 0, `node "$s/pruebas.mjs"` y `node "$s/h11prueba.mjs"` 0, `node herramientas/tarjetas.mjs comprobar` 0 sin salida, `node herramientas/tarjetas.mjs siguientes` 0 con 27 tarjetas. |
| `TMPDIR="$PWD/$s" node --test herramientas/lib/auditoria.test.mjs herramientas/lib/normas.test.mjs "$s/copia/herramientas/lib/tarjetas.test.mjs"` | 0 en ambos modos, 55/55 en cada uno. Sin llamadas reales al advisor. |
| `cmp` de trans, reinicio, datos, h11, sig y validar entre modos, `tail -n +3 "$s/git-reinicio.txt" \| cmp - "$s/git-trans.txt"` | 0 cada comparación final. |

### Reproducción si solo se conserva el recibo

Guardar estos tres bloques en tmp_codex/salidas/ con el nombre indicado y ejecutar desde la raíz con sh para el primero y node para los demás. Repetir con GIT_DIR=/nonexistent. El original de A11 se extrae con la orden anterior.

#### reinicio.sh

```sh
node --input-type=module <<'JS'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { siguientes, validarTarjetas } from './herramientas/lib/tarjetas.mjs'
const leer = id => JSON.parse(fs.readFileSync('herramientas/'+id+'.json'))
for (const id of ['I1-ENTRADA','P5-DESPLIEGUE','P6-APERTURA','I1-CALENDARIO','P6-ENSAYO','E5-BETA','I1-NUBE','G-WEB-MIGRACION','I3-NATIVA','P1-CONTRATOS','P2-PAGO']) {
  const d=leer('tarjetas'), fila=i=>d.tarjetas.find(t=>t.id===i), pasos=[]
  for(const t of d.tarjetas) if(t.estado==='en-curso') t.estado='pendiente'
  function exigir(i) {
    if (fila(i).estado==='hecha') return
    fila(i).depende.forEach(exigir)
    assert(siguientes(d).some(t=>t.id===i))
    if (i!==id) {fila(i).estado='hecha'; pasos.push(i)}
  }
  exigir(id)
  assert.deepEqual(validarTarjetas(d,leer('carriles')),[])
  console.log(id,pasos.join(','))
}
JS
```

#### pruebas.mjs

```js
import fs from 'node:fs'
import {siguientes,validarTarjetas,comprobarTarjetas} from '../../herramientas/lib/tarjetas.mjs'
import {exigirVerificacion} from '../../herramientas/lib/auditoria.mjs'
const leer=r=>fs.readFileSync(r,'utf8'), J='herramientas/tarjetas.json', C=JSON.parse(leer('herramientas/carriles.json'))
const d=JSON.parse(leer(J)), t=d.tarjetas
console.log(t.length, 'actuales', siguientes(d).map(x=>x.id).join(' '))
console.log('en curso sin requisito hecho',t.filter(x=>x.estado==='en-curso'&&x.depende.some(id=>t.find(y=>y.id===id).estado!=='hecha')).map(x=>x.id))
for(let i of ['0','1','3']) console.log(i,[...new Set(t.filter(x=>x.tanda===i).map(x=>x.carril))])
console.log('sin H05 en CDE', t.filter(x=>['C','D','E'].includes(x.carril)&&x.estado!=='hecha'&&!x.depende.includes('H05-STRYKER-WEB')).map(x=>x.id))
for(const id of ['P6-ENSAYO','E5-BETA','P6-APERTURA','E5-SEGURIDAD','E5-DESPLIEGUE','P5-DESPLIEGUE','I1-ENTRADA','G-WEB-MIGRACION','P2-PAGO']) {
 let x=structuredClone(d),f=i=>x.tarjetas.find(y=>y.id===i),p=new Set()
 function completar(i){if(p.has(i))return; f(i).depende.forEach(completar);p.add(i); f(i).estado='hecha'}
 f(id).depende.forEach(completar)
 console.log(id,'ofrecida',siguientes(x).some(y=>y.id===id),'errores',validarTarjetas(x,C).length,'faltan',id==='P6-ENSAYO'?t.filter(y=>['2','3','4'].includes(y.tanda)&&!p.has(y.id)).map(y=>y.id).join(','):['P6-ENSAYO','E0-LEGAL','P0-DECISIONES','D1-ASUNTOS','I0-ENTRA','I0-GOOGLE','P3-MEDICION','F6-V12','F6-PUBLICAR','P4-INTRUSION','P2-PAGO','E5-LEGAL','E5-SEGURIDAD',...t.filter(y=>y.id.startsWith('E4-')).map(y=>y.id)].filter(y=>y!==id&&!p.has(y)).join(','))
}
d.tandas.push('Texto ordinario de prueba sin formato de identificador')
console.log('texto libre en tandas, comprobarTarjetas',comprobarTarjetas(r=>r===J?JSON.stringify(d):leer(r)))
const h='a'.repeat(40),b='b'.repeat(40),encargo='Rango: `'+b+'..'+h+'`\n- `'+h+'` ejemplo'
for (const revision of ['verificado: SÍ','verificado: NO']) {
try{exigirVerificacion(h,[h],[{encargo,revision,resultado:'P1: 1',incidencias:[]}],()=>[h]);console.log(revision,'admite')}catch{console.log(revision,'rechaza')}}
const datos=JSON.parse(leer(J))
datos.tarjetas.find(x=>x.id==='H05-STRYKER-WEB').estado='hecha'
console.log('R tras solo H05',siguientes(datos).filter(x=>x.tanda==='R').map(x=>x.id),validarTarjetas(datos,C))
```

#### h11prueba.mjs

```js
import {resolverAdvisor,estadoAdvisor} from '../../herramientas/lib/advisor.mjs';
const a=(...content)=>({type:'assistant',message:{content}}),u=content=>({type:'user',message:{content}});
const inicio=[a({type:'server_tool_use',name:'advisor',id:'s'}),{...a({type:'advisor_tool_result',tool_use_id:'s',content:{type:'advisor_redacted_result'}}),timestamp:'2026-12-13T10:00:00Z'}];
const contexto={cwd:process.cwd(),home:'/tmp',rutaRelativa:p=>p.replace(process.cwd()+'/',''),commitEncargoLimpio:()=>'2026-12-13T09:00:00Z'};
for (const name of ['Bash','mcp__plugin_context-mode_context-mode__ctx_execute']) {
 const input=name==='Bash'?{command:'pnpm eval'}:{language:'shell',code:'pnpm eval'};
 const uso=a({type:'tool_use',name,input,id:'x'});
 const res=u([{type:'tool_result',tool_use_id:'x',content:'3 errores'}]);
 const aviso=u('<task-notification><tool-use-id>x</tool-use-id>3 errores</task-notification>');
 for(const [etiqueta,evento] of Object.entries({resultado:res,aviso})) {
 const leer=()=>[...inicio,uso,evento].map(x=>JSON.stringify(x));
 const edit={tool_name:'Edit',tool_input:{file_path:'docs/DECISIONES.md'}};
 const lanzar={tool_name:'Bash',tool_input:{command:'node herramientas/codex.mjs lanzar X'}};
 const exige=async d=>(await resolverAdvisor(d,contexto,{leer,esperar:async()=>{}})).requiereConsulta;
 console.log(name,etiqueta,'vigente',estadoAdvisor(leer()).vigente,'exigeEdit',await exige(edit),'exigeLanzar',await exige(lanzar));
 }
}
```

Siguiente paso: el coordinador puede avanzar hasta 4affe9e, registrar los cuatro P2 y cuatro P3 con dueño, conservar el vínculo de A12-5 con #0023 y encargar su verificación en la siguiente D33.
