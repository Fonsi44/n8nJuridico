# A09 · Segunda reapertura de la auditoría cruzada D33

**Dictamen NO CONFORME.** Queda abierta una precisión documental del punto 3. Se corrigieron la carga y el umbral, pero se atribuye al script de validez una tasa agregada que nunca imprime. Los puntos 4, 7 y el P3 de los 5xx quedan corregidos. La discrepancia no cambia la invalidez del primer T44B ni la validez de la repetición.

**Cobertura hasta `46e4e207f60c4ee86a10dc5ea40d67f68a541977`**, desde `cb034e5727a43e1a00bb53c079d1dc72e4861ec7` excluido. Tomé los cuatro puntos del segundo dictamen en `d4cfe26`. Solo verifiqué sus arreglos en `fd17440` y `54a69dd`. Las líneas corresponden a este último. La revisión general de los commits posteriores al corte, incluidas las correcciones y T67, queda para la siguiente auditoría. Sin avance de la marca D33.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar el flujo de revisión de solo lectura.
- `superpowers:requesting-code-review` para un segundo contraste independiente del punto 3. Coincidieron la lectura del script y el recuento por categoría.
- `superpowers:verification-before-completion` para volver a ejecutar las pruebas, comprobar sus códigos y cotejar las fuentes con los objetos Git.

## Bloqueado

Ningún impedimento para los cuatro contrastes. Sin acceso a bases, secretos, servicios externos ni API. No ejecuté pruebas de producto contra la base del proyecto. El worktree carece de `node_modules`. Para la simulación HTTP usé TypeScript y el SDK instalados en el repo principal en lectura, con entorno vacío salvo rutas, cliente y contabilidad simulados y `fetch` bloqueado. La prueba comprueba la política del proveedor, sin inferir reintentos históricos.

## Cambiado

- `tmp_codex/RESULTADO.md` recoge este dictamen.
- `tmp_codex/salidas/r2-*` contiene los extractos, programas de contraste y salidas de esta tanda. Los dos programas nuevos para reproducir los contrastes principales se incluyen al final para conservarlos en el recibo.

Sin cambios en código, datos, configuración ni documentación versionada.

## Encontrado

### 3. P2 de denominadores · Abierto solo por una imprecisión residual P3

**Prueba del defecto.** `docs/evidencia/2026-12-12-brazos.md:98,149-154` atribuye las tasas «de 100» y «de 300» a lo que imprime `docs/evidencia/2026-12-12-validez.py`. En las líneas 15-20 y 33-37 el script imprime una fracción por fichero usando `resumen.total` y solo suma el coste entre réplicas. Ejecuté `python3 -I docs/evidencia/2026-12-12-validez.py eval/resultados/*823301d9*.json`. Salió con 1, dio «técnicas 0/100», «0/100», «3/100» y «coste total de los informes: 0.70332 €». No imprimió 3/300. Las doce líneas de técnicas de los cuatro brazos tienen denominador 100.

La cifra histórica 3/300 mezcla la técnica de un canario con el denominador de ordinarios. Tampoco es la tasa de los ordinarios. `python3 -I "$d/r2-comprobar.py"` verifica la huella y el orden de la batería, cuenta los motivos técnicos de cada respuesta y contrasta el resumen y el código de salida. Obtuve lo siguiente.

| Lote | Técnicas r1, r2, r3 | De canarios | Todas | Solo ordinarias |
|---|---|---:|---:|---:|
| Base `e5031d58` | 1, 1, 0 | 0 | 2/315 | 2/300 |
| T44 `96f79f5a` | 1, 0, 1 | 0 | 2/315 | 2/300 |
| T44B `823301d9` | 0, 0, 3 | 1 | 3/315 | 2/300 |
| Repetición `0b6691bb` | 0, 2, 0 | 1 | 2/315 | 1/300 |

**Corrección mínima pendiente para el autor.** En las líneas 98 y 151-153 basta con identificar el «de 300» como agregado histórico de tres salidas por réplica con numerador mixto o dejar únicamente las tasas sobre 315. El umbral solo se aplica por réplica.

**Parte corregida.** `eval/judge.ts:218-242,249-254` computa 100 ordinarios para el resumen y los 105 casos para el límite. El primer T44B r3 dio 3/105 y código 2. La repetición r2 y N=25 r1 dieron 2/105 (1,905 %, máximo entero admisible) y código 1. En `eval/run.ts:589-604` hay 100 trabajadores para 105 entradas con N=100. Los canarios ocupan las posiciones 56 a 60. Arrancan 95 ordinarios y cinco canarios, y quedan cinco ordinarios. Concuerda con `eval/PRERREGISTRO.md:246,317-318`, `docs/evidencia/2026-12-12-busqueda-local.md:210,223-224,229-231,240` y las notas de `2026-12-12-brazos.md:11,41,93,98,116`.

### 4. P2 de las 102 abstenciones · Corregido

`.projectmem/plan.md:66-71` coincide con el programa de `d4cfe26` y el recuento independiente de `0b6691bb` por primer paso fallido. Los dos dieron norma 37 (36 %), auditoría 30 (29 %), artículo 20 (20 %), verificador 9 (9 %) y fecha 6 (6 %). Son 28 + 37 + 37 = 102 ordinarias. Las cuatro abstenciones de canarios incluyen una técnica. El mapa de `docs/evidencia/2026-12-12-bloques.py:61-63,82-85` conserva `a1-4` en `turn-rgpd-acceso` r2 y `a3-4` en `lit-rgpd-bloqueo` r3. Ambas llegan a auditoría. El uso anterior del atajo «a + número» es declaración del autor. Su efecto se reproduce.

### 7. P2 de la causa del Estatuto · Corregido

`docs/evidencia/2026-12-12-busqueda-local.md:48-57,66-69` rebaja la explicación a probable y explicita la excepción. En las nueve trazas de los tres casos de `94e1d6d0`, ocho terminan en «Estatuto Trabajadores» con `BOE-A-2007-13409`. `lit-et-forma` r2 acaba en «Estatuto Trabajadores forma del contrato de trabajo» con `BOE-A-2025-24011` (`eval/resultados/*94e1d6d0*r2.json:331-351`). Lo comprueban el segundo programa de recuento y la lectura del JSON. El corte por plazas en `src/pipeline/run.ts:132-143` hace plausible el efecto del orden. Sigue sin acreditarse una causa única y el documento ya lo reconoce.

### P3 de los 5xx · Corregido

`docs/evidencia/2026-12-12-busqueda-local.md:247-248` coincide con `src/llm/anthropic.ts:27-28,77-96,184` y `maxRetries: 0` en `src/llm/provider.ts:80` y `eval/cli.ts:46`. Con un primer fallo simulado y éxito disponible en el siguiente intento, `node "$d/r2-http.cjs"` obtuvo dos intentos y éxito para 429, 500, 502, 503 y 529. Para 501 y 504 obtuvo un intento y el estado de error inicial.

## Órdenes ejecutadas

Desde la raíz, `export TMPDIR="$PWD/tmp_codex" GIT_OPTIONAL_LOCKS=0`, `d=tmp_codex/salidas`. Las salidas largas se guardaron bajo `$d`. Agrupo las lecturas repetidas con el mismo código.

| Orden o grupo de lecturas | rc y resultado |
|---|---|
| `pwd`, `git rev-parse HEAD`, `git log -5 --format='%h %p %s'`, `git rev-parse 46e4e20 d4cfe26`, `git rev-parse --verify` sobre ambos arreglos, `git merge-base --is-ancestor 46e4e20 fd17440` | 0 cada una. HEAD `eeb1f29` solo cambia el encargo frente a `54a69dd` |
| `cat AGENTS.md docs/README.md docs/conocimiento/paginas/encargos-codex.md`, `rg -n D33 docs/DECISIONES.md`, lecturas de SKILL.md y plantilla con `cat`, `grep`, `head` | 0 por lectura |
| `(cd /Users/fonsi/Documents/n8nJuridico && pjm search 'A09')` | 0, sin coincidencias |
| `git show d4cfe26:docs/encargos/RECIBOS/20261213_A09-AUDITORIA/RESULTADO.md`, mismo para `101d387` solo por los cuatro canarios, `git show 46e4e20:.projectmem/plan.md`, `git show fd17440`, `git show 54a69dd` y sus resúmenes `--stat` | 0 cada una |
| `git diff --exit-code 46e4e20 54a69dd -- eval/resultados eval/{run,judge,cli}.ts src/llm/ src/pipeline/run.ts docs/evidencia/2026-12-12-{bloques,validez}.py eval/cases/v1.1.jsonl` | 0, insumos idénticos |
| `git diff --exit-code 54a69dd -- .projectmem/plan.md docs/evidencia/ eval/ src/llm/ src/pipeline/run.ts`, `git status --short` | 0 cada una, sin diferencias |
| `grep -n`, `sed -n`, `nl -ba`, `head`, `tail`, `wc -l`, `git ls-files` sobre las fuentes e informes citados | 0 por lectura. Las búsquedas sin coincidencia se leyeron con `head` o `tail` |
| `ls` del resultado anterior y del `node_modules` local | 1 en las consultas de rutas ausentes. Dependencias del principal localizadas. `node --version` y `python3 --version` dieron 0, v24.22.2 y 3.9.6 |
| `GIT_DIR=/nonexistent python3 -I docs/evidencia/2026-12-12-validez.py eval/resultados/*$h*.json` por lote de la tabla, en orden | 0, 0, 1 esperado por r3, 0. Salidas `r2-v-$h.txt` |
| `grep -h -oE 'técnicas [0-9]+/[0-9]+' "$d"/r2-v-*.txt \| sort \| uniq -c` | 0. Seis 0/100, cuatro 1/100, un 2/100 y un 3/100 |
| `sed -n '55,71p' "$d/r2-prev.txt" > "$d/r2-reparto.py"`, `GIT_DIR=/nonexistent python3 -I "$d/r2-reparto.py"` | 0 ambas, 37/30/20/9/6 |
| `GIT_DIR=/nonexistent python3 -I "$d/r2-comprobar.py"` | Primera ejecución 1. Mi prueba filtraba la técnica antes de contar las cuatro exclusiones. Inspección de los quince canarios con `python3 -I -` y corrección del auxiliar con `python3 -I -`, 0 ambas. Repetición 0 sobre 27 informes |
| `sed -n '1,3p;7,8p;13,$p' "$d/re-http.cjs" > "$d/r2-http.cjs"` y `env -i PATH="$PATH" TMPDIR="$TMPDIR" GIT_DIR=/nonexistent NODE_PATH=/Users/fonsi/Documents/n8nJuridico/node_modules node "$d/r2-http.cjs"` | 0 ambas, siete estados comprobados |
| Contraste independiente con `git diff --exit-code 54a69dd HEAD -- eval/ docs/evidencia/ .projectmem/plan.md`, recuento `python3 -I` de 15 informes y validez de `823301d9` | 0, 0, 1 esperado, mismo diagnóstico del punto 3 |

### Reproducción sin depender de los temporales anteriores

Guardar los dos bloques en `$d/r2-comprobar.py` y `$d/r2-http.cjs` y aplicar las órdenes de la tabla.

```python
from pathlib import Path
import collections, json, glob, hashlib, runpy
b=Path('eval/cases/v1.1.jsonl').read_bytes()
cs={c['id']:c for c in map(json.loads,b.splitlines())}
can={i for i,c in cs.items() if c.get('canario')}
assert len(cs)==105 and [j for j,k in enumerate(cs,1) if k in can]==[56,57,58,59,60]
print('105, canarios 56-60, primeros 100:',len(set(list(cs)[:100])-can),'ordinarios')
def lote(h):
    rs=[json.loads(i.read_text()) for i in sorted(Path('eval/resultados').glob('*'+h+'*.json'))]
    assert [r['replica'] for r in rs]==[1,2,3]
    for r in rs:
        assert r['sha256Bateria']==hashlib.sha256(b).hexdigest()
        assert list(cs)==[x['caseId'] for x in r['respuestas']]
    return rs
tec={'presupuesto','llm_no_disponible','fuente_no_disponible'}
for h,expected,n in [('e5031d58',[1,1,0],1),('96f79f5a',[1,0,1],1),('823301d9',[0,0,3],1),('0b6691bb',[0,2,0],1),('68040639',[0,1,0],10),('1c6e3cf3',[2,0,0],25),('04ddd8bc',[0,0,0],50),('9b4d4752',[1,0,0],100)]:
    rows=[]
    for r,t in zip(lote(h),expected):
        a=r['respuestas']; s=r['resumen']
        assert r.get('concurrencia',1)==n
        tx=[x['caseId'] for x in a if x.get('reason') in tec]
        assert len(tx)==s['erroresTecnicos']==t and s['total']==100 and not s['sinVeredicto']
        assert (s['codigoSalida']==2)==(t>len(a)*0.02)
        rows.append((t,len(set(tx)&can),s['codigoSalida']))
    print(h,rows,'total',sum(expected),'/315','ordinarias',sum(t-c for t,c,k in rows),'/300')
m=runpy.run_path('docs/evidencia/2026-12-12-bloques.py')
cnt=collections.Counter(); excl=0; et=0
for r in lote('0b6691bb'):
    inicial=sum(cnt.values())
    for x in r['respuestas']:
        i=x['caseId']; c=cs[i]
        if x['kind']!='abstention' or c['respuesta_oro']['abstencion_esperada']: continue
        if i in can:
            excl+=1; et+=x["reason"] in tec
            continue
        if x['reason'] in tec: continue
        p=[(e['norma_id'],e['articulo']) for e in c['citas_esperadas']]
        ok=[n+'#'+m['BLOQUE'][n+'|'+a] for n,a in p]
        if x['reason']=='fecha_por_precisar': k='fecha'
        elif not set(x['candidatas']).intersection(n for n,a in p): k='norma'
        elif not set(ok).intersection(x['bloquesPrevios']): k='articulo'
        elif x['veredictoVerificador'] is False: k='verificador'
        else: k=x['reason']
        if k=='auditoria' and not any(n+'#a'+a in x['bloquesPrevios'] for n,a in p):
            print(i, r['replica'],sorted(set(ok).intersection(x['bloquesPrevios'])))
        cnt[k]+=1
    assert sum(cnt.values())-inicial==r['resumen']['abstencionesIndebidas']==[28,37,37][r['replica']-1]
assert cnt==dict(norma=37,auditoria=30,articulo=20,verificador=9,fecha=6) and excl==4 and et==1
print('102 (28+37+37), excluidos',excl,'porcentajes', {k:round(v*100/102) for k,v in cnt.items()})
tr=collections.Counter()
for r in lote('94e1d6d0'):
    for x in r['respuestas']:
        if x['caseId'] in ('lit-et-jornada','pre-et-indefinido','lit-et-forma'):
            key=(x['intentos'][-1],tuple(x['candidatas']))
            tr[key]+=1
            if key[0]!='boe: Estatuto Trabajadores':
                print('excepción',x['caseId'],r['replica'])
assert tr=={('boe: Estatuto Trabajadores',('BOE-A-2007-13409',)):8,('boe: Estatuto Trabajadores forma del contrato de trabajo',('BOE-A-2025-24011',)):1}
print(tr)
```

```js
const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
require.extensions['.ts'] = (mod, path) => mod._compile(ts.transpileModule(fs.readFileSync(path,'utf8'), {compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop:true, target:ts.ScriptTarget.ES2023 }}).outputText,path)
globalThis.fetch = () => { throw Error('sin red') }
const { createAnthropicProvider }=require('../../src/llm/anthropic.ts')
const {APIError}=require('@anthropic-ai/sdk')
async function test(status) {
 let n=0
 const client={messages:{async create(){ if(++n===1) throw new APIError(status,{},'simulado',new Headers());return {content:[{type:'text',text:'ok'}],usage:{input_tokens:2,output_tokens:1}} }}}
 const llm=createAnthropicProvider(client,{async reserve(){return {async release(){},async settle(){}}}},{model:'doble',budget:1,prices:{input:.1,output:.5,cacheWrite:.125,cacheRead:.01}})
 let final
 try{final=await llm.complete({system:'prueba',messages:[{role:'user',content:'pregunta'}],maxTokens:10})}catch(e){final=e.causa?.estadoHttp??e.message}
 console.log(status,n,final)
 assert.equal(n,[429,500,502,503,529].includes(status)?2:1)
}
Promise.all([429,500,501,502,503,504,529].map(test)).catch(e=>{console.error(e);process.exitCode=1})
```

Siguiente paso: el autor debe precisar en brazos.md:98,151-153 el origen del agregado sobre 300 y devolver solo ese ajuste a verificación D33.
