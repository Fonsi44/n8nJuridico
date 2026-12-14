# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# F2-DIMENSIONESB · Reparar rúbricas con sufijo, versiones contradictorias y límites temporales

Complejidad: alta (una falsa identificación puede atribuir a la cita el texto de otro artículo)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación prioritaria. Lee completos `docs/encargos/RECIBOS/20261214_F2-DIMENSIONES/ENCARGO.md` y `REVISION.md:8-79` en el repo principal. Parte del parche entregado en `/Users/fonsi/Documents/n8nJuridico-wt-dimensiones` sobre `76d9e67`. Conserva los cambios y pruebas de la primera entrega. Coordinación prepara la rama y el plan. No reconstruyas desde el árbol limpio de main, no alteres el índice ni toques el recibo previo.
- Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:54-65` en esa base (en el principal `d3baea1`, líneas 63-67), `docs/empresa/plan-de-empresa.md:150,185-201`, D5, D7, D27, D33 y D34. `rg -ni 'F2-DIMENSIONES|identificación.*literalidad' docs/`, `pjm search "F2-DIMENSIONES"` desde el principal recoge las revisiones de lanzamiento y resultado, `pjm precheck src/comprobador/dimensiones.ts` sin avisos. Relee `docs/conocimiento/paginas/trampas-encargos.md` y `docs/conocimiento/paginas/boe-api.md:18-36,43-59`. Literalidad, apartados y resaltados siguen reservados a F2-LITERALIDAD, aparcada hasta integrar esta reparación.
- El contrato en `src/comprobador/dimensiones.ts:18-47,73-119,204-238` exige alcance, identificación y tiempo independientes, sin aprobado global. La revisión de coordinación (`REVISION.md:68-78`) obtuvo 68/68 focales y 193/193 mutantes eliminados en la entrega anterior. Son antecedentes. No cubrían las reproducciones siguientes ni cuentan para la reparación.

## Lo que hay que hacer

1. TDD. Antes de tocar la fuente añade en `tests/comprobador/dimensiones.test.ts` las regresiones de los tres hallazgos de `REVISION.md:18-37`. Usa la primera orden de Tests y anota los fallos de cada grupo. Conserva el contrato público, los mensajes neutros, las comprobaciones previas y el resto de la batería. TypeScript estricto, sin `any`. Repite los grupos al reparar y la comprobación previa completa al final.
2. En `compatibles` (`src/comprobador/dimensiones.ts:143-155`), el primer punto no siempre separa la rúbrica. Extrae desde el inicio la designación completa antes de separar el texto. Respeta `art.`, los ceros iniciales, mayúsculas, los ordinales `º` y `°` que siguen al punto y los sufijos admitidos por `normalizeArticleNumber` (`src/core/normalize.ts:20-30`). Reconoce el sufijo completo inequívoco incluso tras el punto y el ordinal, con o sin espacio junto al ordinal. Normaliza el número y sufijo juntos y compara la clave no nula con la de la referencia. No recortes un sufijo o subnumeración para hacer coincidir el entero. Ante una designación dudosa o sufijos incompatibles no asignes ese bloque. No uses `blockId`, el texto de las versiones ni el orden para deducir la numeración. Mantén ambos filtros de ids y la obligación de elección cuando proceda.
   - «Artículo 9.º bis. Contenido», «Artículo 9. BIS. Objeto» y «Artículo 9 bis. Objeto» solo corresponden a `9 bis`. «Artículo 9.° ter» y «Artículo 9.°ter. Ejemplo» solo a `9 ter`. Con norma explícita y un único bloque compatible, exige `identificada` con ese par y `redaccion_encontrada` para la fecha del ejemplo. Para `9` sobre esas mismas rúbricas, incluso indicando el id exacto del bloque, exige `disponible`, `no_localizada`, sin versión ni tiempo atribuible. Con «Artículo 9.º bis ter. Objeto» no asignes ni `9` ni un sufijo parcial. Conserva «Art. 09 BIS» y «9. Rúbrica», sin truncar `9.1` ni `9.10` en ninguno de los lados. Mantén el rango original y `apartado` separado. Comprueba norma ajena y bloque ajeno por separado. Amplía `tests/comprobador/dimensiones.test.ts:135-180`.
3. En `revisarCopia` (`src/comprobador/dimensiones.ts:121-140`), antes de `compatibles` y de `resolverTiempo`, comprueba cada bloque completo, también los no elegibles, futuros o sin fecha de consulta. Dentro de cada bloque compara el texto exacto por terna `[idNorma,fechaVigencia,fechaPublicacion]`. Usa una clave sin colisiones como la serialización JSON de esa lista, aislada por bloque. Un texto distinto para la misma terna da `error_de_lectura` aun si la otra versión es un marcador de derogación o una cadena vacía. No normalices ni ordenes los textos para elegir uno. Una marca desactualizada no debe ocultar la incoherencia. Conserva el rechazo previo de copias incompatibles de una misma norma o bloque.
   - Devuelve `alcance:{estado:"error_de_lectura",etiqueta:"Error de lectura"}`, `identificacion.estado:"no_localizada"`, ids, fuente, marca y versión nulos, `candidatas:[]`, `tiempo:{estado:null,etiqueta:null}`, posición intacta y `revisionNecesaria:true`. No conviertas una contradicción con estructura válida en excepción de entrada. Prueba los dos órdenes, una marca obsoleta en el mismo bloque y en otra candidata, y el conflicto en un bloque que el filtro descartaría. La terna duplicada con texto idéntico es válida. También son válidos dos bloques distintos que comparten terna o un empate de fechas con distinto `idNorma`. Mantén los desempates de `src/core/vigencia.ts:7-22` y la distinción entre `normaId` del bloque e `idNorma` de la reforma.
4. Refuerza la validación pública de `redaccion_encontrada` en `resultadoDimension` (`src/comprobador/dimensiones.ts:104-118`). Conserva la coherencia de `identificacion.version` y las fechas, y exige `vigenteDesde <= fecha` y, si consta fin, `fecha < vigenteHasta`. Si hay `reformaPosterior` debe ser estrictamente posterior al inicio y a la fecha consultada. En ese caso el fin calculado existe y es menor o igual que la reforma, pues una derogación puede adelantarlo. Rechaza una salida incompatible sin rellenarla. Con reforma nula se admiten tanto un fin conocido por derogación como un fin nulo. No inventes un fin ni una reforma. Mantén el cálculo de `src/comprobador/dimensiones.ts:158-161,187-198` con `vigenteHasta` importado de `src/comprobador/comparador.ts:50-57`, sin reimplementar ni modificar el comparador o el resolutor.
   - Desde una salida correcta altera solo `tiempo` desde fuera y prueba `resultadoDimension.safeParse`. Inicio incluido, día anterior rechazado, último día antes del fin aceptado, fin exclusivo y día posterior rechazados, fin igual o anterior al inicio rechazado. Rechaza reforma igual o anterior al inicio o a la consulta, posterior al inicio pero anterior al fin y reforma conocida con fin ausente. Acepta igualdad entre fin y reforma, derogación anterior a la reforma y combinaciones válidas sin reforma. Conserva las demás ramas y el control positivo de `tests/comprobador/dimensiones.test.ts:230-265,306-316`.

## Comprobación previa

- En el principal `shasum -a 256 docs/encargos/RECIBOS/20261214_F2-DIMENSIONES/codex.diff` y `git -C /Users/fonsi/Documents/n8nJuridico-wt-dimensiones diff --cached --binary | shasum -a 256` dieron la misma huella `6193a6203a1784ffd38de4243db3392f878144da4edfc40acd3ecae212642208`. En el worktree `git rev-parse --short HEAD` dio `76d9e67`, `git diff --cached --name-status` mostró solo las dos altas de la lista y `git diff --name-status` salió vacío.
- Ejecuté en ese worktree la reproducción íntegra de `REVISION.md:42-62`, que se reproduce aquí para repetirla sobre la reparación. El programa de observación dio rc 0. Antes del arreglo las tres primeras rúbricas identificaron `9` con `a9-2` y `redaccion_encontrada` y rechazaron el sufijo correcto. La convencional con bis pasó. Tanto `[v,u]` como `[u,v]` dieron `disponible identificada a9-2 redaccion_encontrada`, igual que el control `[v,v]`. Las tres últimas validaciones dieron `true`. Son ejemplos sintéticos, sin estimar frecuencia en el BOE.

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const { comprobarDimensiones: comprobar, resultadoDimension: esquema } = require('./src/comprobador/dimensiones.ts');
const ref = {inicio:0,fin:7,articulo:'9',apartado:null,normaId:'N',blockId:null,fecha:'2015-01-02',cita:null};
const norma = {source:'boe',id:'N',titulo:'Ley',rango:'Ley',ambito:'Estatal',fechaVigencia:null,vigenciaAgotada:false,fechaDerogacion:null,anulada:false,fechaActualizacion:'r1',url:'',urlEli:null};
const v = {idNorma:'R',fechaVigencia:'2015-01-01',fechaPublicacion:'2014-12-31',text:'Artículo 9. Derechos.'};
const u = {...v,text:'Artículo 9. (Derogado)'};
function probar(titulo,versions,articulo='9',blockId=null) {
 const bloque = {source:'boe',normaId:'N',blockId:'a9-2',titulo,versions};
 const r = comprobar({...ref,articulo,blockId},{estado:'copia',sincronizadaEn:null,candidatos:[{norma,bloque,marcaCopia:'r1'}]});
 console.log(titulo,articulo,versions.length,r.alcance.estado,r.identificacion.estado,r.identificacion.blockId,r.tiempo.estado);
 return r;
}
for(const t of ['Artículo 9.º bis. Contenido','Artículo 9. BIS. Objeto','Artículo 9.° ter','Artículo 9 bis. Objeto']) {
 probar(t,[v]); probar(t,[v],t.includes('ter')?'9 ter':'9 bis')
}
for(const w of [[v,u],[u,v],[v,v]]) probar('Artículo 9',w)
const r=probar('Artículo 9',[v])
for (const [k,d] of [['fecha','2014-01-01'],['vigenteHasta',v.fechaVigencia],['reformaPosterior',v.fechaVigencia]]) {
 console.log(k,d,esquema.safeParse({...r,tiempo:{...r.tiempo,[k]:d}}).success)
}
NODE
```

## Archivos que puedes tocar

`src/comprobador/dimensiones.ts`, `tests/comprobador/dimensiones.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `tests/comprobador/dimensiones.test.ts` comprueba todos los pasos contra `src/comprobador/dimensiones.ts`. Conserva el fixture LAU a9, controles de identificación y permutación. En pruebas de propiedades y fixtures pesados mantén `{ timeout: 35_000 }` (`tests/indice/embeber.test.ts:119`) y en todos los generadores `{ seed: 20261211 }` (`tests/core/propiedades.test.ts:9-10,22`). Sin datos reales de clientes ni trazas con textos.
- `GIT_DIR=/nonexistent pnpm test tests/comprobador/dimensiones.test.ts tests/core/quotes.test.ts tests/core/vigencia.test.ts`, `pnpm verificar --sin-mutantes` y `node herramientas/verificar.mjs producto pnpm mutar --mutate src/comprobador/dimensiones.ts`. Las tres órdenes usan ya la cola del núcleo (`package.json:13,17,30`). No anides otra cola. Las dependencias ya están instaladas en este worktree sin conexión. No reinstales ni descargues nada. Ni el módulo puro ni sus pruebas focales acceden a BD o red. Para la verificación de producto y la mutación usa solo el Postgres Docker local del proyecto, base temporal propia `verif_*` de la regla 8f (`herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,35-64`). Acredita ejecución y limpieza sin imprimir la conexión. Nunca uses la base de datos de trabajo del proyecto.

## Aceptación

- El ejemplo del recibo identifica solo el artículo correcto. Los dos órdenes contradictorios dan `error_de_lectura`, los duplicados idénticos siguen válidos y las tres últimas líneas dan `false`. Órdenes a cero, ≥ 85 % de mutación en la fuente sin contar tiempos agotados (regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`). En RESULTADO distingue el rojo del parche anterior y el verde de la reparación, con órdenes, códigos de salida, pruebas omitidas, mutación por fuente y limpieza de bases temporales. Sin cambios en el resto del comprobador, controles o archivos ajenos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
