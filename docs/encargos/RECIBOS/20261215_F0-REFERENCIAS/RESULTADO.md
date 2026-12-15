# F0-REFERENCIAS

## Skills usadas

- superpowers:test-driven-development para los ciclos de pruebas rojas, implementación y regresión.
- superpowers:verification-before-completion para contrastar las últimas ejecuciones con los criterios de aceptación.
- context-mode para filtrar documentación, salidas de pruebas e informes de mutación.

## Bloqueado

Nada pendiente de las comprobaciones solicitadas. El primer intento íntegro de mutación agotó los 280 s. Los tramos finales cubren el multiconjunto íntegro de la versión entregada.

## Cambiado

- `eval/referencias.ts` define los dos formatos 2.0 y valida la unión, los escenarios, el inventario, las redacciones y los pasajes sin selectores del producto.
- `tests/eval/referencias.test.ts` añade 29 controles sintéticos, incluidos los cruces con 1.0, las fronteras temporales y los límites UTF-8.

## Encontrado

- El esquema 1.0 y sus consumidores quedan intactos. Se adoptaron ids de 32 dígitos hexadecimales minúsculos y sello SHA-256. El historial conserva role y content y aplica el límite de 2000 unidades de cadena de JavaScript. La fecha de consulta es la de D30. Se usa si el hecho no requiere otra fecha según la regla revisada.
- El lector de desarrollo atestigua el sello, un inventario completo de normas y las tablas revisadas para la entrada y hechos exactos. La prueba de exclusión es la ausencia de la norma declarada en ese inventario identificado por el sello. Un canario exige imposible=true. Ambos tienen cero pasajes.
- Las filas de la regla identifican sujeto, condición, fecha y objeto por índices desde 1 en los pasajes cotejados. Pueden compartir pasaje. La fila se decide por dato o por la redacción del primer soporte cuando cambia la fecha. La aclaración conserva la clave de ese primer soporte. La regla atestigua compatibilidad con los turnos, sin análisis libre de lenguaje jurídico. Cambiar solo ceros decimales no cambia la conclusión.
- El lector solo recibe norma y bloque. Se conserva una lectura por clave y lote. La copia debe documentar todos los efectos aplicables. Se toma el inicio más tardío y el fin más temprano. Se rechazan solapes incluso ajenos a la fecha, sustituciones sin sucesora documentada y efectos sin resolver. El acto derogatorio tiene soporte propio. La detección de tablas es heurística porque el texto carece de etiquetas XML.
- Sin uso de datos jurídicos reales para las pruebas focales, selección de casos, acceso a reservas ni llamadas a modelos. El grado del buscador y la comprobación de filtración en el pipeline se dejan para recuperación. El envoltorio producto gestiona Postgres temporal.
- El worktree no tenía dependencias. El registro npm falló y se copiaron las dependencias instaladas del repo principal tras cotejar pnpm-lock.yaml. Se desactivó la reinstalación automática de pnpm. La cola habitual de pesado devolvió EPERM y se usó N8N_PESADO_DIR en tmp_codex, una orden cada vez.
- Rojo inicial por módulo ausente. Después se corrigieron la ambigüedad de filas, el enlace de sustitución, cabeceras, igualdad decimal, anclas y fecha rectificada. El primer typecheck señaló un array sin tipo y lint detectó dos parámetros sin uso. Ambos quedaron corregidos. La instrumentación estática y después la caché global de esquemas dejaban mutaciones sin contrastar en las pruebas pertinentes. Los contratos se crean ahora por operación y se comparten dentro del lote.

### Verificación final

- Focal con GIT_DIR=/nonexistent, 29 de 29. Verificación general con la misma variable, 89 archivos, 2197 pruebas aprobadas y 3 omitidas. En referencias.ts, 100 % de líneas, funciones y sentencias y 98,97 % de ramas. Los dos clones detectados están fuera del encargo.
- Se cotejó el código fuente de ambos informes y el multiconjunto ordenado de mutador, reemplazo y coordenadas iniciales y finales contra la instrumentación completa de @stryker-mutator/instrumenter. Coinciden los 557, incluidas multiplicidades. Informes en tmp_codex/Afinal.json y Bfinal.json, lista íntegra en tmp_codex/integra.json y resumen en salidas/cotejofinal.txt.

| Tramo | Muertos | Supervivientes | Error de compilación | Timeout | Sin cobertura | Muertos/puntuables |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–175 | 204 | 11 | 92 | 0 | 0 | 94,88 % |
| 176–fin | 162 | 16 | 72 | 0 | 0 | 91,01 % |
| Total | 366 | 27 | 164 | 0 | 0 | **366/393 = 93,13 %** |

## Órdenes ejecutadas

Salidas en `tmp_codex/salidas/<nombre>.txt`. Los números tras cada nombre son códigos de salida. Los tramos preliminares y sus resultados no se suman a la entrega. Las consultas locales se agrupan por paso.

```sh
entorno 0 export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0
guardia 0 test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local
lecturas 0 mkdir -p tmp_codex/salidas ; pwd ; git status --short ; wc, rg, grep, sed, head, tail y find sobre instrucciones, skills, protocolo, D30, dictamen, esquema y configuración
memoria 0 (cd /Users/fonsi/Documents/n8nJuridico && pjm search "D30")
entorno 0 node -v ; pnpm -v ; pnpm store path ; docker ps --format '{{.Ports}}' | grep 5433
diagnostico 1 test -d node_modules (ausente al inicio), búsquedas sin coincidencia y comprobaciones de herramientas opcionales ausentes
lock 0 cmp pnpm-lock.yaml /Users/fonsi/Documents/n8nJuridico/pnpm-lock.yaml
recuperacion 0 export pnpm_config_verify_deps_before_run=false PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false N8N_PESADO_DIR="$PWD/tmp_codex/pesado"
ediciones 0 cat, sed y python3 sobre los dos archivos permitidos y temporales del recibo
informes 0 cp reports/mutation/mutation.json tmp_codex/<tramo>.json y análisis local con node

instalar 1 timeout -k 8 280 pnpm install --frozen-lockfile
deps 0 timeout -k 8 280 rsync -a --exclude=.cache --exclude=.vite /Users/fonsi/Documents/n8nJuridico/node_modules/ node_modules/
rojo 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
restaurar 0 timeout -k 8 280 cp -R /Users/fonsi/Documents/n8nJuridico/node_modules/. node_modules/
rojo2 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
rojo3 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
rojo4 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verde 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verificar1 2 timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
rojo5 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verde2 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verificar2 1 timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
verificar3 0 timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
focal 0 node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/referencias.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
mutar1 124 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts tmp_codex/focal.json
instrumentar 0 node --input-type=module (misma instrumentación íntegra en esa revisión)
rojo6 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verde3 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
instrumentar2 0 node --input-type=module (misma instrumentación íntegra en esa revisión)
tramo1 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-166 tmp_codex/focal.json
rojo7 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verde4 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
instrumentar3 0 node --input-type=module (misma instrumentación íntegra en esa revisión)
primero 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-177 tmp_codex/focal.json
verde5 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
instrumentar4 0 node --input-type=module (misma instrumentación íntegra en esa revisión)
verde6 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verificar4 0 timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
A 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-172 tmp_codex/focal.json
B 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:173-300 tmp_codex/focal.json
cotejo 0 node -e 'const fs=require("node:fs"); const m=require("./tmp_codex/integra.json");const parts=["A","B"].map(n=>require("./tmp_codex/"+n+".json").files["eval/referencias.ts"]);const clave=(x,d)=>{let {start:s,end:e}=x.location;return JSON.stringify([x.mutatorName,x.replacement,s.line+d,s.column+d,e.line+d,e.column+d])};const esperado=m.map(x=>clave(x,1)).sort(), todo=parts.flatMap(x=>x.mutants), real=todo.map(x=>clave(x,0)).sort();require("node:assert/strict").deepEqual(real,esperado);for(const p of parts)require("node:assert/strict").equal(p.source,fs.readFileSync("eval/referencias.ts","utf8"));console.log("Multiconjunto idéntico",real.length);for(const l of [...parts.map(p=>p.mutants),todo]){const n=Object.fromEntries(Object.entries(Object.groupBy(l,x=>x.status)).map(([k,v])=>[k,v.length]));console.log(n,100*n.Killed/(l.length-n.CompileError))}'
rojo8 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
rojo9 1 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verde7 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
verificar5 0 timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
instrumentar5 0 node --input-type=module -e '\nimport fs from "node:fs";\nconst {Instrumenter}=await import("./"+fs.globSync("node_modules/.pnpm/@stryker-mutator+instrumenter@*/node_modules/@stryker-mutator/instrumenter/dist/src/index.js")[0]);\nconst name="eval/referencias.ts", content=fs.readFileSync(name,"utf8");\nconst {mutants}=await new Instrumenter({...console,isDebugEnabled:()=>false}).instrument([{name,content,mutate:true}],{ignorers:[],excludedMutations:[],plugins:[]});\nfs.writeFileSync("tmp_codex/integra.json", JSON.stringify(mutants));console.log(mutants.length,mutants[0]);'
Afinal 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:1-175 tmp_codex/focal.json
Bfinal 0 timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:176-310 tmp_codex/focal.json
cotejofinal 0 node -e 'const fs=require("node:fs"); const m=require("./tmp_codex/integra.json");const parts=["Afinal","Bfinal"].map(n=>require("./tmp_codex/"+n+".json").files["eval/referencias.ts"]);const clave=(x,d)=>{let {start:s,end:e}=x.location;return JSON.stringify([x.mutatorName,x.replacement,s.line+d,s.column+d,e.line+d,e.column+d])};const esperado=m.map(x=>clave(x,1)).sort(), todo=parts.flatMap(x=>x.mutants), real=todo.map(x=>clave(x,0)).sort();require("node:assert/strict").deepEqual(real,esperado);for(const p of parts)require("node:assert/strict").equal(p.source,fs.readFileSync("eval/referencias.ts","utf8"));console.log("Multiconjunto idéntico",real.length);for(const l of [...parts.map(p=>p.mutants),todo]){const n=Object.fromEntries(Object.entries(Object.groupBy(l,x=>x.status)).map(([k,v])=>[k,v.length]));console.log(n,100*n.Killed/(l.length-n.CompileError))}'
diff 0 git diff --check
cached 0 git diff --cached --check
estado 0 git status --short
```

Siguiente paso: auditar el contrato y sus controles sintéticos antes de conectar la tarjeta de recuperación.
