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

# F4-LIMITE · Aplicar al chat el límite de entrada de 95.000 tokens del evaluador

Complejidad: alta (dos proveedores, recuento por petición, límite de gasto y abstención técnica)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Lee D5, D7, D9, D12, D27 y D34, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:10-30,90-94`, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:4-6,99-114`, `.projectmem/plan.md:67` y `eval/PRERREGISTRO.md:173-178`. Se alinea el límite de entrada de cada llamada con evidencia. No cambies el prerregistro, la batería, los precios ni el límite económico.
- `rg -ni '95[._ ]?000|cota_entrada|límite de evidencia' docs/ src eval`, `pjm search "cota_entrada"`, `pjm search "95.000"` y `pjm search "contador de tokens"` (sin coincidencias en projectmem). `pjm precheck src/llm/provider.ts` sin avisos. `pjm precheck src/server/deps.ts` advierte de cambios frecuentes, limita su edición al montaje del chat. Relee `docs/conocimiento/paginas/trampas-encargos.md` y `docs/conocimiento/paginas/plataforma-claude.md`.
- `eval/run.ts:29,96-99,116-155` exime el planificador, estima bytes UTF-8 y pide recuento solo por encima del límite. `eval/cli.ts:45-63` distingue el modelo general del de redacción. `src/server/deps.ts:64-78` conecta ambos al chat sin la limitación. `src/pipeline/run.ts:226-238,244-272` traduce `LlmUnavailableError` a abstención técnica y usa ambos proveedores. `src/llm/anthropic.ts:120-136,156-177` calcula la reserva económica. Es un cálculo distinto que se conserva intacto.
- `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:145-155,231`, Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:60-71` y `tests/salida/arquitectura.test.ts:40-67` exigen la puerta también para contar. PENDIENTE DEL COORDINADOR: coordinar el contrato y el orden. G-SALIDA-MIGRAR queda aparcada y conectará el contador a través de la puerta autorizada tras G-SALIDA-RED y F4-LIMITE. `app/api/chat/route.ts:9-14` solo inyecta `fetch`. En esta entrega, si una petición necesita recuento y falta el contador, el chat se abstiene. No añadas otra llamada al SDK, un transporte, variables de entorno ni excepciones de arquitectura. PENDIENTE DEL PROPIETARIO: cualquier autorización de proveedor, cuenta o gasto adicional. Ninguna API de pago ni datos de clientes.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto. Empieza por una prueba de montaje en `tests/server/deps.test.ts` sobre el proveedor entregado a `createRunQuestion`. Usa un proveedor de prueba sin red para constatar que hoy una entrada grande de redacción pasa sin recuento y que el límite debe impedirla si falta el contador. No provoques una petición real ni crees un segundo circuito de evaluación. Conserva el proveedor sin envolver para consumidores ajenos al chat.
2. En `src/llm/provider.ts:19-28` limita la edición a ampliar `LlmFailureCause.sitio` con `'cota_entrada' | 'contador_tokens'` y admitir `entradaEstimada?:number`, `limite?:number` y `tokensEntrada?:number`. Conserva el contrato previo de `complete` y las sobrecargas de `createProvider`. Nada de conversiones forzadas de tipo ni mensajes externos. Las causas pueden llegar al cliente por `src/server/chat.ts:89-93`.
3. En `src/server/limite-entrada.ts` exporta `type PeticionChat = Parameters<LlmProvider['complete']>[0]`, `type ContarEntradaChat = (modelo:string, peticion:PeticionChat)=>Promise<number>` y `limitarEntradaChat(llm:LlmProvider, modelo:string, contar?:ContarEntradaChat):LlmProvider`. No importes `eval/` desde producción. Solo si `peticion.system === PLANNER_SYSTEM` de `src/pipeline/prompts.ts` delega sin estimación. Para cualquier otra llamada calcula `Buffer.byteLength(JSON.stringify(peticion)) + Buffer.byteLength(JSON.stringify(modelo)) + 1024`, misma fórmula y margen que `eval/run.ts:96-99`. Incluye todos los mensajes, esquema y esfuerzo. No limites por número de artículos ni por longitud de caracteres.
4. Si el cálculo es menor o igual que `95_000` llama una vez a `llm.complete` sin contar. Solo si es mayor, exige recuento, una vez por llamada, con el modelo efectivo y la petición completa. Antes de la primera espera fija los valores de la petición completa, incluidos `messages` y `jsonSchema` anidados. Estima, cuenta y genera con valores idénticos. Conserva una instantánea propia y entrega al contador una copia profunda independiente o una instantánea realmente inmutable. Ni el llamador ni el contador deben poder alterar el objeto usado para generar, aunque cambien sus respectivas entradas durante la espera. No basta una copia superficial. Si no puedes serializar o conservar la instantánea, lanza `LlmUnavailableError` neutro con `{sitio:"contador_tokens",clase:"instantanea_invalida",estadoHttp:null,limite:95_000}` sin contar, enviar ni reservar. No adjuntes causas de terceros ni inventes una estimación. No envíes contenido adicional. Un entero seguro entre cero y `95_000` inclusive permite continuar. Si el entero supera el límite lanza `new LlmUnavailableError("La entrada supera el límite de la consulta", {sitio:"cota_entrada",clase:"tokens_contados",estadoHttp:null,entradaEstimada,limite:95_000,tokensEntrada})`. No trunques evidencia ni reintentes con otra versión.
5. Sin contador, ante rechazo o excepción de este, o si `!Number.isSafeInteger(tokensEntrada) || tokensEntrada < 0`, lanza `LlmUnavailableError` con mensaje «No se pudieron contar los tokens de entrada» y causa `{sitio:"contador_tokens",clase,estadoHttp:null,entradaEstimada,limite:95_000}`. Usa respectivamente `"no_disponible"`, `"fallo_contador"` o `"recuento_invalido"`. No incluyas texto, respuesta, nombres de excepciones arbitrarios, cabeceras ni recuento inválido. Aísla la captura al contador. El exceso y los fallos de `complete` conservan su propia causa. Ante cualquier corte no hay llamada de generación, reserva, cargo ni reintento de esa etapa. Conserva el gasto previo de otras etapas. No añadas registros ni modifiques `src/core/registro.ts`.
6. Amplía `crearChatHandler` en `src/server/deps.ts:64-78` con `deps: { fetch: typeof fetch, contarEntrada?: ContarEntradaChat }`. Mantén `fetch` para el conector existente. Construye el proveedor general sin envolver y pásalo como `general` al crear el de redacción (`src/llm/provider.ts:96-123`). Después envuelve el general una vez con el nombre validado `LLM_MODEL`. Si el redactor devuelve la misma instancia reutiliza el mismo envoltorio. Si es distinto envuélvelo con el modelo validado `LLM_REDACTOR_MODEL`. Pasa los dos proveedores protegidos a `createRunQuestion`. No mezcles modelos ni cuentes dos veces. El contador solo se inyecta desde el servidor. No admitas desde el usuario cambios de modelo, de límite o de contador. Conserva el comportamiento del planificador, verificador, implicación y redactor, configuración de precios, límites de salida y el máximo de evidencias.
7. Documenta en RESULTADO la diferencia entre estimación, tokens contados y gasto. Separa el corte por exceso confirmado, el fallo o ausencia del contador y el rechazo económico. Hasta disponer del contador de la puerta, una petición estimada por encima del umbral puede quedar sin respuesta aunque el número real fuera menor. No atribuyas a la prueba sintética un recuento real ni una medición de coste o calidad. No declares paridad total. El evaluador también controla `maxTokens`, `advisor` y la salida (`eval/run.ts:143-169`). El chat puede abstenerse adicionalmente si no dispone de contador.

## Comprobación previa

En `main` `c2113fd`, `rg -n 'limite_entrada|contador_tokens|cota_entrada|contarTokens|countTokens|95_000' src/{server,pipeline,llm,salida}` dio rc 1. `node herramientas/codex.mjs carriles` dio 2143 rutas, 0 sin asignación única. Ejecuté sin red el siguiente contraste con cliente y gasto en memoria. Petición de prueba como `tests/eval/run.test.ts:758-775`, importes ficticios sin cargos. Dio `estimada 206985`, `general 0 1 ninguna` y `evaluador 1 0 cota_entrada`, rc 0 (recuentos, generaciones simuladas y causa). El contador inyectado devuelve 95.001, no se midieron tokens reales. La orden compara el proveedor general que usa hoy el montaje con el evaluador. Tras la reparación el proveedor base sigue siendo un control. Las pruebas deben acreditar el resultado en el chat montado.

```sh
TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const {createProvider}=require('./src/llm/provider.ts'),{createMemorySpendStore}=require('./src/llm/budget.ts')
const {limitarModeloEval}=require('./eval/run.ts'),{WRITER_SYSTEM}=require('./src/pipeline/prompts.ts')
const model='claude-haiku-5-5'
const p={system:WRITER_SYSTEM,messages:[{role:'user',content:'x'.repeat(200*1024)}],maxTokens:4000}
let envios=0,cuentas=0
const client={messages:{async create(){envios++;return {content:[],stop_reason:'end_turn',usage:{input_tokens:0,output_tokens:0}}}}}
const llm=createProvider({LLM_PROVIDER:'anthropic',LLM_MODEL:model,ANTHROPIC_PRICE_IN_EUR_PER_MTOK:'1',ANTHROPIC_PRICE_OUT_EUR_PER_MTOK:'1',ANTHROPIC_BUDGET_EUR:'5'},{client,spend:createMemorySpendStore()})
const evaluador=limitarModeloEval(llm,model,async()=>{cuentas++;return 95001})
;(async()=>{console.log('estimada',Buffer.byteLength(JSON.stringify(p))+Buffer.byteLength(JSON.stringify(model))+1024)
for(const [nombre,proveedor] of [['general',llm],['evaluador',evaluador]]){envios=0;cuentas=0;let causa='ninguna';try{await proveedor.complete(p)}catch(e){causa=e.causa?.sitio??'error'}console.log(nombre,cuentas,envios,causa)}})()
NODE
```

## Archivos que puedes tocar

`src/server/limite-entrada.ts`, `src/server/deps.ts`, `src/llm/provider.ts`, `tests/server/limite-entrada.test.ts`, `tests/server/deps.test.ts`, `tests/llm/provider.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- `tests/server/limite-entrada.test.ts` prueba el envoltorio con peticiones ASCII, caracteres multibyte, esquema, mensajes y esfuerzo. Construye por bytes los umbrales de estimación 94.999, 95.000 y 95.001 y los de recuento 0, 94.999, 95.000 y 95.001 a partir de `eval/run.ts:29,96-99,130-141`. Compara decisiones con `limitarModeloEval` en llamadas válidas de redacción. Cubre planificador grande exento, verificación, redacción e implicación, contador diferido, cambio de entrada mientras espera, contador ausente, excepción, rechazo con mensaje privado, negativo, fracción, infinito, NaN y entero inseguro. Con contador diferido captura una copia de valores al entrar. Modifica por separado desde el llamador y desde el contador el contenido de un mensaje, el array y una propiedad anidada del esquema mientras espera. Comprueba que la petición generada conserva íntegramente los valores iniciales y que no se genera antes del recuento. Cubre instantánea imposible con entrada circular y otro valor no clonable, error neutro y cero recuentos, reservas o generaciones. Exige modelos, objetos completos, orden y número de llamadas. Tras recuento correcto haz rechazar `complete` por presupuesto, rechazo de modelo y fallo de generación, y exige el mismo error en cada caso fuera de la captura del contador.
- `tests/server/deps.test.ts` cubre `deps.ts` por el montaje real, siguiendo el espía de `createRunQuestion` y limpieza del pool de las líneas 54-72. Prueba `LLM_REDACTOR_MODEL` ausente, igual a `LLM_MODEL` y distinto (`src/llm/provider.ts:84-91`). Para los dos primeros exige el mismo envoltorio, exactamente un recuento en una petición grande y que el fallo de ese recuento bloquee la generación. Para redactor separado exige modelo y esfuerzo efectivos. Cubre la falta de contador por defecto. Sin conexión real. `tests/llm/provider.test.ts` cubre `provider.ts` y demuestra con proveedor inyectado y reserva en memoria que una petición cortada antes de `complete` genera cero reservas y llamadas. En el test de límite ejercita además `createRunQuestion` con fuente sintética al estilo de `tests/pipeline/run.test.ts:25-78`. Provoca por separado una entrada grande en verificador, redactor e implicación (`src/pipeline/run.ts:200-207,252-268`). En implicación usa un borrador sintético que supere la auditoría previa. Acredita que se alcanzó la etapa mediante el sistema recibido por el contador. Exige `kind:"abstention"`, `reason:"llm_no_disponible"` y la causa diferenciada al exceder el límite y al fallar el contador, sin generar en la etapa bloqueada ni ejecutar posteriores. No reproduzcas mensajes de terceros ni texto privado en la causa.
- En pruebas pesadas, promesas diferidas y fixtures usa `{ timeout: 35_000 }` (`tests/indice/embeber.test.ts:119`) y en todo generador `{ seed: 20261211 }` (`tests/core/propiedades.test.ts:9-10,22`).
- `GIT_DIR=/nonexistent pnpm test tests/server/limite-entrada.test.ts tests/server/deps.test.ts tests/llm/provider.test.ts tests/pipeline/run.test.ts tests/salida/arquitectura.test.ts`, `pnpm verificar --sin-mutantes` y `node herramientas/verificar.mjs producto pnpm mutar --mutate 'src/server/limite-entrada.ts,src/server/deps.ts,src/llm/provider.ts'`. Las tres órdenes usan ya la cola del núcleo (`package.json:13,17,30`). No anides otra cola. Ni el módulo puro ni sus pruebas focales acceden a BD o red. Para la verificación de producto y la mutación usa solo el Postgres Docker local del proyecto, base temporal propia `verif_*` de la regla 8f (`herramientas/lib/codex.mjs:18-19`, `herramientas/verificar.mjs:318-324` y `herramientas/lib/postgres.mjs:10-15,35-64`). Acredita ejecución y limpieza sin imprimir la conexión. Nunca uses la base de datos de trabajo del proyecto.

## Aceptación

Órdenes a cero, ≥ 85 % de mutación por fuente sin contar tiempos agotados (D27, regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`). Solo archivos indicados. Se respeta el límite en ambos proveedores del chat sin modificar evaluador, arquitectura, reglas de gasto ni controles. El contador real permanece pendiente de la puerta autorizada.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
