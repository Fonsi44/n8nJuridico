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

# F4-LIMITEC · Capturar la entrada del chat por descriptores antes de eximir, contar o generar

Complejidad: alta (rediseño de la captura y exención del planificador)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Reparación prioritaria en `limite-chat`. Lee el recibo de B que facilita coordinación, `docs/encargos/RECIBOS/20261214_F4-LIMITEB/`, en especial `REVISION.md:8-43,53-64`, `META.json` y `ENCARGO.md:15-24,74-89`. El NO recoge dos manifestaciones de un P2 sintético. No hay un incidente observado con datos de usuarios. B conserva los cambios de A y ya corrige la pérdida de bytes del Buffer y la proyección pública de los esquemas Zod. Tras dos entregas fallidas se sustituye el diseño de captura.
- Plan 5, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:118-125`, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:55,99-114`, D5, D7, D9, D12, D27, D31 y D34 de `docs/DECISIONES.md`. Consulta `docs/conocimiento/paginas/trampas-encargos.md:39-46,59` y `plataforma-claude.md` del mismo directorio. En el principal, `pjm search "F4-LIMITEB"` (evt_3d2ad0891d5f492b9254), `rg -i "F4-LIMITEB|instantanea_invalida|captura de entrada" docs/` y `pjm precheck` del limitador y su prueba, ambos sin avisos.
- En B, `src/server/limite-entrada.ts:20-29,46-54,57-86,110-118` comprueba el prototipo y propiedades visibles. Se le escapa el estado interno de objetos nativos. La copia de un esquema puede activar código que modifique la petición antes de detectar el tipo. La exención incluso delega objetos especiales sin copiarlos. `eval/run.ts:29,96-99,131` fija la cota, la estimación y el sistema exento. Mantén `src/llm/provider.ts:6-30`, `src/server/deps.ts:64-82`, `src/llm/anthropic.ts:120-136,156-177`, planificador, verificadores y evaluador intactos.
- PENDIENTE DEL COORDINADOR: conservar la base y el parche acumulado, mantener F4-VERIFICADOR en espera y reservar la conexión del contador real para G-SALIDA-MIGRAR tras G-SALIDA-RED. PENDIENTE DEL PROPIETARIO: cualquier cuenta, proveedor o gasto adicional. Solo dobles locales en memoria para el modelo, contador y gasto. Sin red, API, modelos, datos reales, cambios de controles ni mediciones de calidad o coste.

## Lo que hay que hacer

1. Confirma la entrega acumulada B de la comprobación previa. Si falta o difiere, indica el conflicto en RESULTADO y no la reconstruyas ni toques el índice. TDD en español y TypeScript estricto. Sobre B escribe primero los rojos de ambas manifestaciones, con controles buenos. Cambia únicamente la preparación de entrada de `src/server/limite-entrada.ts` y `tests/server/limite-entrada.test.ts`. Conserva los otros ocho archivos de B byte por byte y deja intactos recuento y delegación (líneas 90-120 de B). Mantén `PeticionChat`, `ContarEntradaChat` y `limitarEntradaChat(llm: LlmProvider, modelo: string, contar?: ContarEntradaChat): LlmProvider`.
2. Una sola comprobación de la raíz, también para el planificador. Antes de inspeccionar un objeto descarta proxies, incluso revocados, con `isProxy` de `node:util/types`. Exige un registro de datos de prototipo `Object.prototype` o nulo, nunca un array en la raíz. El prototipo por sí solo no acredita el tipo. Antes de eximir o descender, excluye objetos con estado interno mediante comprobaciones de tipo nativas que no ejecuten código del objeto. Aplica la misma frontera en cada nodo que captures. Incluye Map, Set, Date, sus variantes con prototipo sustituido, colecciones débiles, iteradores nativos identificables, promesas, expresiones regulares, errores, primitivos envueltos, buffers, memoria compartida y vistas. Una comprobación de nombres, `instanceof`, la etiqueta `Symbol.toStringTag` o una lista de excepciones a la clonación no acredita datos simples. Explica qué puede reconocer Node, qué hipótesis exige de los objetos ordinarios y qué estado privado resulta indistinguible por reflexión pública. Si la garantía precisa algo fuera de estas dos rutas, documenta el conflicto sin ampliar el permiso.
3. Inspecciona descriptores propios y todas sus claves, sin leer propiedades por acceso normal, ejecutar accesores ni invocar métodos del original. Solo claves de cadena propias, enumerables y de datos, con la única excepción estructural de `length` de array. Exige `system`, `messages` y `maxTokens` propios. Si existen `effort`, `jsonSchema` o `advisor` también deben ser propios. Rechaza cualquier accesor, símbolo o dato oculto en primer nivel antes de decidir. Solo si el valor del descriptor de `system` coincide exactamente con `PLANNER_SYSTEM` entrega al proveedor el objeto original por identidad, sin recorrer valores anidados, estimar ni contar, incluso con `BigInt` anidado (`tests/server/limite-entrada.test.ts:68-80,340-350`).
4. Para todo lo demás construye de forma síncrona un grafo privado únicamente desde los valores de esos descriptores comprobados. Admite null, booleanos, cadenas, números finitos (incluido `-0`), registros de datos y arrays ordinarios densos de índices propios consecutivos y longitud exacta, sin propiedades adicionales. Rechaza tipos restantes, funciones, huecos, ciclos, serializadores heredados y datos ilegibles o perdidos. Distingue referencias activas de copias ya terminadas para preservar alias sin aceptar ciclos. Crea propiedades de datos propias sin activar setters, incluso `__proto__`, y conserva prototipos nulos, orden, nombres, opcionales ausentes, números y bytes. No congeles ni modifiques el original. Nunca pases el original ni subárboles ajenos a `structuredClone`, `JSON.stringify` u otro recorrido que pueda provocar efectos. Una ida y vuelta por JSON pierde valores y referencias.
5. Serializa solo el grafo privado admitido. Mantén la equivalencia exacta con `Buffer.byteLength(JSON.stringify(peticion)) + Buffer.byteLength(JSON.stringify(modelo)) + 1024` en UTF-8. Antes de la primera espera prepara la copia para generar y, si hay que contar, una segunda copia independiente con la misma identidad interna de referencias repetidas. Ninguna modificación posterior del llamador o del contador alcanza la generación. Si no puedes capturar o serializar, devuelve `falloContador('instantanea_invalida')` (líneas 11-16 de B), sin estimación, datos, causa original ni registros. Cero lecturas de accesores, recuentos, generaciones, reservas, cargos y reintentos, también en pequeño.
6. Conserva la política de B. Hasta 95.000 bytes estimados inclusive genera una vez sin contar. Por encima, cuenta una vez con el modelo efectivo. Solo un entero seguro entre 0 y 95.000 tokens inclusive permite generar. Conserva `no_disponible`, `fallo_contador`, `recuento_invalido`, `tokens_contados`, errores de generación, abstenciones, máximos, aislamiento y gasto previo. Ni recortes ni reintentos.

## Comprobación previa

Desde el principal, `shasum -a 256 docs/encargos/RECIBOS/20261214_F4-LIMITEB/codex.diff`. En `/Users/fonsi/Documents/n8nJuridico-wt-limite-chat`, `git rev-parse HEAD` dio `cf9920388c4ba5f5c5138cdb39fb0361acffc03e` (base de `META.json`), `git diff --name-status` vacío y `git diff --cached --name-status` las diez rutas de B. `git diff --cached --binary | shasum -a 256` y el parche del recibo dieron `52c52ced6787706f1a714382912785503a456d85b3aba0aa7328f809179962e1`. Para C, coordinación ha actualizado ese mismo árbol por avance rápido a `584f68289894eff206d3992751cca279f51f7009`. El recibo de B ya está en esta base. Antes y después del avance, se comprobó la identidad por `cmp` del acumulado de diez rutas con el `codex.diff` de B. Exige en C este último HEAD, `git diff --name-status` vacío y las mismas diez rutas y huella del índice de B al inicio. Compara los cambios propios con ese índice y no lo modifiques. Repite en ese árbol la sonda ejecutada con Node v24.22.2. Los tamaños, valores y prototipos salen de `REVISION.md` y de los controles de `tests/server/limite-entrada.test.ts:68-80,431-444`.

```sh
TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx - <<'JS'
import { limitarEntradaChat } from './src/server/limite-entrada.ts'
import { PLANNER_SYSTEM, WRITER_SYSTEM } from './src/pipeline/prompts.ts'
import { LlmUnavailableError } from './src/llm/provider.ts'
let fallos = 0
for (const proto of [null, Object.prototype]) {
  for (const n of [1,100000]) {
    for (const clase of ['map','set','datos','Map','Set','Date','plan']) {
      const plan = !['map','set','datos'].includes(clase)
      let lecturas=0, contar=0, generar=0, identidad=false, salida=''
      const base = {system:plan?PLANNER_SYSTEM:WRITER_SYSTEM, maxTokens:4000,
        messages:[{role:'user', content:'x'.repeat(n)}]}
      const caja = clase==='Map'?new Map():clase==='Set'?new Set():clase==='Date'?new Date(0):{}
      const p = Object.assign(Object.setPrototypeOf(caja,proto),base)
      const hijo = { get a(){ lecturas++; p.maxTokens=99; return 42 } }
      if (!plan) p.jsonSchema={x:clase==='datos'?{a:42}:Object.setPrototypeOf(
        clase==='map'?new Map([['k',hijo]]):new Set([hijo]),proto)}
      if (clase==='plan') p.jsonSchema={noSerializable:1n}
      const chat = limitarEntradaChat({complete:async q=>{
        generar++; identidad=q===p; return 'ok'
      }},'local',async()=>{contar++;return 3})
      try { salida=await chat.complete(p) }
      catch(e) { salida=e instanceof LlmUnavailableError?e.causa?.clase:'inesperado' }
      const ok = clase==='plan'||clase==='datos'
      if (salida!==(ok?'ok':'instantanea_invalida') || lecturas || p.maxTokens!==4000 ||
          contar!==Number(clase==='datos'&&n===100000) || generar!==Number(ok) || identidad!==(clase==='plan')) {
        fallos++
      }
      console.log(proto===null?'null':'obj',n,clase,salida,lecturas,p.maxTokens,contar,generar,identidad)
    }
  }
}
console.log({fallos})
process.exitCode=Number(fallos!==0)
JS
```

Observado en B, rc 1, `{ fallos: 20 }` en 28 casos. En las ocho combinaciones de Map o Set anidado, prototipo y tamaño apareció `instantanea_invalida 1 99 0 0 false`. En las doce de raíz Map, Set o Date se obtuvo `ok 0 4000 0 1 true`. Pasaron los ocho controles, con identidad solo del planificador y un recuento solo para los datos ordinarios grandes. La reserva, envío y liquidación simulados de la revisión independiente de B son evidencia de terceros. Esta sonda usa solo `complete` y contador locales.

## Archivos que puedes tocar

`src/server/limite-entrada.ts`, `src/server/deps.ts`, `src/llm/provider.ts`, `tests/server/limite-entrada.test.ts`, `tests/server/deps.test.ts`, `tests/llm/provider.test.ts`, `src/pipeline/verificador.ts`, `src/pipeline/implicacion.ts`, `tests/pipeline/verificador.test.ts`, `tests/pipeline/implicacion.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

Las diez rutas anteriores identifican el acumulado reservado para integrar. Solo puedes editar `src/server/limite-entrada.ts`, `tests/server/limite-entrada.test.ts` y `tmp_codex/RESULTADO.md`. Las ocho rutas heredadas restantes quedan de solo lectura.

- Conserva como control el rechazo de `JSON.rawJSON('1')` anidado en `jsonSchema` de una petición de redacción pequeña y otra grande. En Node 24.22.2 coordinación verificó que el original se serializa como `1` y el registro construido con sus descriptores como `{"rawJSON":"1"}`. Tiene prototipo nulo y se identifica con `JSON.isRawJSON`. B dio `instantanea_invalida` en los dos tamaños sin contar ni delegar. Prueba también el registro de datos ordinario de igual aspecto que sí conserva su valor.

- En `tests/server/limite-entrada.test.ts` para `src/server/limite-entrada.ts` convierte toda la matriz de la sonda en pruebas rojas y controles positivos. Reutiliza `comprobarFallo` y `exigirRechazo` (líneas 117-129,246-265). Exige `LlmUnavailableError`, mensaje «No se pudieron contar los tokens de entrada», `causa` exactamente `{ sitio: 'contador_tokens', clase: 'instantanea_invalida', estadoHttp: null, limite: 95_000 }` y `cause` ausente. Sobre todo, mide lecturas y cambios de `p.maxTokens` aunque la excepción sea la esperada. Acredita con dobles cero contador, delegación, reserva, envío y liquidación. No inspecciones con serializadores los casos malformados al construir aserciones. Conserva el control ordinario exento por identidad, el similar con un espacio extra y el control ordinario de redacción con copia privada.
- Prueba objetos especiales sin accesores para que el rechazo no dependa de un efecto accidental. Incluye array en la raíz, nativos sin propiedades enumerables, prototipo sustituido, proxys y descriptores con trampas observables que deben quedar a cero. Cubre datos ocultos, claves especiales, símbolos, funciones, ciclos frente a alias acíclicos, longitud y huecos, buffers y vistas compartidas. Conserva los casos de `-0` con `Object.is`, `toJSON: false`, `__proto__` como dato, opcionales ausentes y prototipo nulo. Compara los bytes y valores en ambas copias. Muta el original y la copia del contador mientras este espera. Usa `{ timeout: 35_000 }` según la línea 17 de B en pruebas asíncronas o pesadas y `{ seed: 20261211 }` para propiedades (`tests/core/propiedades.test.ts:9-10`).
- Reejecuta sin editar `tests/server/deps.test.ts` para `src/server/deps.ts` y `tests/llm/provider.test.ts` para `src/llm/provider.ts`, con modelo general y separado, contador ausente o presente y gasto sin cambios ante el corte. `tests/pipeline/verificador.test.ts` para `src/pipeline/verificador.ts` y `tests/pipeline/implicacion.test.ts` para `src/pipeline/implicacion.ts` deben mantener las proyecciones públicas sin descriptor oculto y el JSON exacto de ambos esquemas (307 y 359 bytes en `REVISION.md` de B). Conserva en el limitador los consumidores reales con dobles, límites de bytes y tokens a ambos lados de 95.000, recuento inválido, errores y abstenciones. Incluye flujo y arquitectura en la focal.
- Órdenes de B (`ENCARGO.md:83-84`), cada una por separado, con máximo de cinco minutos por orden. Repite la focal en rojo y verde. Productos y mutaciones solo desde el worktree con Postgres Docker local y base temporal propia `verif_*` (reglas 8f y 8g, `herramientas/lib/codex.mjs:18-19`, `herramientas/lib/postgres.mjs:10-15,35-64`). Acredita creación y limpieza propias sin imprimir la conexión ni usar la base de trabajo. Sin anidar colas (`package.json:13,17,30`). Guarda cada salida extensa y cada JSON de Stryker por separado en `tmp_codex/salidas/` antes de la orden siguiente.

```sh
DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/server/limite-entrada.test.ts tests/server/deps.test.ts tests/llm/provider.test.ts tests/pipeline/verificador.test.ts tests/pipeline/implicacion.test.ts tests/pipeline/run.test.ts tests/salida/arquitectura.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/server/limite-entrada.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/server/deps.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/llm/provider.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/pipeline/verificador.ts
GIT_DIR=/nonexistent node herramientas/verificar.mjs producto pnpm mutar --mutate src/pipeline/implicacion.ts
```

## Aceptación

- Sonda rc 0 y `{ fallos: 0 }`. Los veinte casos inválidos fallan antes de cualquier efecto y los ocho controles siguen pasando. Captura única por descriptores, delegación por identidad solo del planificador ordinario exacto, aislamiento, valores y bytes comprobados. Documenta el alcance real de las comprobaciones y cualquier límite de la reflexión que impida certificar un caso. Conserva las diez rutas del acumulado y en el delta frente a B solo el limitador y su prueba, además del resultado.
- Focal, producto y cada mutación con salida 0. Exige ≥ 85 % en cada una de las cinco fuentes por separado sin contar tiempos agotados. Verifica que la fuente de cada informe coincide con los bytes finales. Desglosa estados, identifica supervivientes y agotados por ubicación y mutador, compara reintentos y descarta informes desfasados. Distingue en RESULTADO las comprobaciones nuevas de C de los 368/368 focales y 1.802 con una omitida en producto de la revisión de B. Informa de omisiones, tiempos, rc, limpieza, dudas y bloqueos sin atribuir llamadas reales a los dobles.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
