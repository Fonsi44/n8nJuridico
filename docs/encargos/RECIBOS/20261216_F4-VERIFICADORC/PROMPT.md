# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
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

# F4-VERIFICADORC · Acotar la generación del motivo sin cambiar las decisiones del verificador

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Petición 184655 del 16/12, prioridad de D34 y #0009 sobre 44deb21d. Lee docs/DECISIONES.md (D3, D32, D33, D34), docs/evidencia/2026-12-16-medicion-diagnostica.md:49-59, docs/conocimiento/paginas/trampas-encargos.md y metodo-evaluacion.md del mismo directorio. Dos réplicas de las cinco últimas fueron inválidas con verificador_invalido/salida_invalida. No se conserva la causa concreta. No presupongas truncamiento ni atribuyas el error a una pregunta.

Lee docs/encargos/RECIBOS/20261211_T38-VERIFICADOR-INVALIDO/RESULTADO.md:17-26 y las REVISION.md de docs/encargos/RECIBOS/20261214_F4-VERIFICADOR y 20261214_F4-VERIFICADORB. Regla general tras dos devoluciones. Limita la salida solicitada en origen para toda pregunta. No arrastres código ni diagnóstico de A o B. #0143 expuso un nombre de error, #0144 sustituyó la primera observación y #0145 leyó then otra vez. Sin observadores, relecturas, trazas nuevas, registro de contenido ni cambios de promesas.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. En src/pipeline/verificador.ts:8-27 separa la restricción de generación del contrato local. En VERIFICACION_JSON_SCHEMA limita solo motivo mediante una enumeración de cinco cadenas breves (total, parcial, corrección, falta hecho, sin apoyo). Genera el esquema a partir del mismo objeto estricto con esa especialización para salida. Mantén cuatro propiedades requeridas, nombres y tipos, refs de cadenas, fragmento libre y additionalProperties falso. Sin límites incompatibles según tests/pipeline/verificador.test.ts:25-39. No limites los ids admitidos ni dependas del número de evidencias.
2. En VERIFIER_SYSTEM pide elegir ese motivo sin explicación libre, incluir todas las referencias útiles una vez y copiar el menor pasaje literal suficiente que cumpla los mínimos. Ningún máximo que fuerce a omitir información determinante. Conserva íntegros los criterios de respuesta parcial, repregunta, premisa, prioridad del hecho decisivo que falta, aislamiento de instrucciones, literal de refs, 25 caracteres y 4 palabras, y vacíos para false. Compacta redundancias para que el tamaño serializado conjunto no crezca. No incluyas casos reales ni ejemplos ligados a preguntas.
3. No cambies VerificacionSchema, parseVerificacion ni la decisión de verificarEvidencia. Sigue admitiendo motivos históricos libres al leer JSON. El motivo no decide responde. Conserva filtrado, orden, renumeración y comprobación literal. Un JSON roto o contrato de cuatro campos inválido mantiene salida_invalida y abstención técnica en src/pipeline/run.ts:373-377, sin reparación, reintento ni conversión en sin_evidencia. Conserva una llamada, esfuerzo low, 1000 tokens, modelo y mensajes. Sin tocar proveedor, juez, batería, casos, fuentes, gasto ni instrumentos. No ejecutes evaluaciones.

## Comprobación previa

Sonda local ejecutada sin red en 44deb21d con node --require tsx/cjs por entrada estándar. Rc 1. El proveedor de src/llm/anthropic.ts:42-51 ya pasa jsonSchema a output_config.format. La estimación en líneas 206-212 incluye bytes JSON. Con el prompt actual hay 1656 bytes conjuntos, motivo libre y una llamada. Un ensayo en memoria de redacción compacta y enumeración dio 1568 bytes. Es una comprobación de viabilidad, no de éxito con el proveedor.

```js
const { verificarEvidencia, parseVerificacion } = require('./src/pipeline/verificador.ts')
let n = 0
verificarEvidencia({complete: async p => {
  const raw = JSON.stringify({responde:false, refs:[], motivo:'x'.repeat(4096), fragmento:''})
  const valores = p.jsonSchema.properties.motivo.enum
  console.log(++n, Buffer.byteLength(JSON.stringify([p.system,p.jsonSchema])), !!parseVerificacion(raw), valores?.length ?? 0)
  if (!valores) process.exitCode = 1
  return raw
}}, 'x', []).then(console.log)
```

Antes da 1, 1656, true, 0. Después exige una llamada, como máximo 1656 bytes, true y cinco opciones. El doble ignora el esquema para comprobar compatibilidad de lectura. La longitud del motivo generado queda acotada para un proveedor que cumpla el esquema. La brevedad del literal es una instrucción. No se garantiza una cota por tokens de la respuesta total.

## Archivos que puedes tocar

- src/pipeline/verificador.ts
- tests/pipeline/verificador.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. En tests/pipeline/verificador.test.ts captura la petición efectiva, sin limitarte a comparar una constante consigo misma. Exige los cinco valores concretos, rechazo del motivo largo en la enumeración solicitada y aceptación local histórica. Prueba los bytes reales con Buffer.byteLength, los cuatro campos, la llamada única y criterios del prompt. Conserva todos los tests actuales. Contrasta positivo con cita suficiente y referencias repetidas, falso con vacíos, literal ajeno e id inexistente. Controla JSON truncado, campo extra, ausente y tipo incorrecto. Todos los inválidos técnicos siguen siéndolo tras una sola llamada. Usa dobles inventados sin leer informes.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/verificador.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, bytes, contrato enviado y recibido, tiempos, rc y límites. Distingue la reducción demostrada del dominio de generación de la incidencia real de errores y el efecto en respuestas correctas, citas, P0 e indebidas, que solo podrá observar otra terna autorizada. Ni una terna limpia demostraría por sí sola la causa histórica.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
