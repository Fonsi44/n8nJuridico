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

# F4-PALANCASEB · Contrastar la etapa de cada envío y cerrar la atribución del gasto

Complejidad: alta (identidad por intento, reintentos asíncronos y conciliación sin alterar los cobros)
Carril: A
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, claude-api, superpowers:verification-before-completion

## Antecedentes

- Reparación prioritaria de E, antes de F. Lee en el principal `/Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261214_F4-PALANCASE/` los tres documentos `ENCARGO.md:14-26,81-120`, `RESULTADO.md` y `REVISION.md`. Rige la devolución `tmp_codex/mesa/respuestas/20261214-151030-F4-PALANCASE.md` del principal. El alcance es el acumulado de E más esta reparación. Conserva el trabajo ya hecho, los contratos y las pruebas de E.
- `pjm search "F4-PALANCASE"`, #0106 (`evt_9eb7d6b0cb66427c9591`), y `pjm search "llm_spend"` (`evt_f4fab0eff04d4955a18b`). La entrada ordinaria no incluye la caché. Contrastados `rg -i 'F4-PALANCASE|lecturaRedactorSonnet' docs/` y los seis `pjm precheck`. #0009 sobre la salida inválida de verificación va aparte. Revisa los cambios frecuentes de `eval/cli.ts` y `tests/eval/run.test.ts` contra los bytes recibidos.
- Lee Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:23-31,142-147`, D3, D7, D9, D12, D22, D27, D30 y D33 de `docs/DECISIONES.md`, `docs/conocimiento/paginas/metodo-evaluacion.md`, `plataforma-claude.md:16-33` y `trampas-encargos.md` en esa carpeta. Usa solo tipos locales. Sin red externa, API real, BOE, secretos ni lectura de `.env.local`, `pnpm eval`, sello o medición. Gasto autorizado aquí 0 €.
- Todas las líneas de código se refieren a `gasto-replicas`, acumulado de E en `0fe8494`, SHA-256 de `git diff --cached --binary` igual a `4c5f7cfcdbd1ac3a908eaef38cb02510a7773164bdb63455e2cb48726ad0f4f1`. Coordinación puede avanzar la base manteniendo esos bytes. Comprueba el acumulado antes de editar. Ante diferencias describe el bloqueo y conserva el índice intacto. Los cambios de sistema son contraejemplos sintéticos de una interfaz mutable. No consta que la cadena actual los produzca.
- `REVISION.md:15-56` de E (SHA-256 `d49c4b14b75ea42cb702e1c31a545a298158c9533d1ff96ee08ba2aabdbb504c`). P2 #0106 y dos observaciones de uso directo, la incidencia libre y la colisión de claves. D32 reprodujo también un sistema con sufijo desconocido. Incluye ese cambio entre la clasificación y la emisión.

## Lo que hay que hacer

1. TDD, TypeScript estricto sin `any`. Primero reproduce los rojos y comprueba los controles. En `eval/run.ts:118-165` se identifica la etapa antes de esperar el límite de entrada. El contador puede recibir el mismo objeto. `src/llm/anthropic.ts:34-53,156-199` construye los parámetros después, una vez, y los reusa con una reserva por intento. `eval/gasto.ts:267-293` solo contrasta el modelo al emitir. Releer `peticion` al volver del contador o después de la respuesta no acredita lo enviado.
2. Una sola correspondencia de producción, en `eval/gasto.ts`, exportada como `etapaDeSistema(sistema: unknown): EtapaGasto | undefined` y usada también en `eval/run.ts:145-154` en lugar del mapa local. Usa las constantes de `eval/run.ts:17-19` y la igualdad exacta del texto. `PLANNER_SYSTEM → plan`, `VERIFIER_SYSTEM → verificador`, `WRITER_SYSTEM → redactor` e `IMPLICACION_SYSTEM → implicacion`. Importa de sus módulos de origen, sin ciclo con run. Conserva la cota independiente de `run.ts:31-34`. En el limitador la entrada sigue siendo el texto y su etapa inicial sigue siendo la esperada.
3. En `cliente(original).messages.create`, con la reserva única abierta, contrasta **antes de delegar y en cada intento** el modelo y la etapa de `args[0].system` con los de `registro.intento`. El SDK local 1.19.0 (`node_modules/@anthropic-ai/sdk/resources/messages/messages.d.ts:4272-4278,5936`) admite texto o bloques. Admite texto primitivo exacto o un único bloque propio `{type:'text', text:...}` en una lista de longitud uno, incluida la forma con `cache_control` del proveedor. Extrae solo el texto de esa forma. Ausencia, lista vacía, hueco, tipo distinto, texto no primitivo, sufijo, segunda pieza aunque esté vacía, duplicación o dos etapas posibles dejan la etapa sin acreditar. Sin normalizar, concatenar, convertir objetos, inferir por modelo o tokens ni ejecutar accesores para clasificar. Ante lectura insegura o excepción de inspección falla la observación de forma cerrada mediante `observar`. Conserva únicamente el resultado de la comprobación, sin guardar solicitudes, sistemas, errores ni respuestas.
4. Si hay discordancia o falta la etapa, registra `etapa` en la réplica de origen aunque falle la petición o luego se recupere. Mantén `modelo` cuando proceda. No proyectes uso ni asignes cargo, tokens o lectura a una etapa por suposición. Conserva el intento con la etapa prevista de la reserva, su estado y `http429` como en E. El importe notificado sigue íntegro en `totalMicroEur` y lo no asignable en `desfaseMicroEur` (`eval/gasto.ts:85-111,146-169,171-199,296-303`). Los cargos independientes correctos siguen visibles. Consulta y cierre dan `completo: false` y `lecturaRedactorSonnet: 'indeterminada'`, incluso con otro cargo positivo. No reclasifiques el cobro como plan. No retires la incidencia si el cliente restaura el valor antes de resolver o rechazar.
5. Conserva el receptor, identidad, orden y número de argumentos, objeto de salida o error original y una delegación por emisión. Sin congelar, clonar, reescribir ni rechazar la petición. Conserva `beta`, cotas, contador, prohibición de advisor, validación de salida, reintentos, esperas, bloqueo del libro, liberaciones, tarifas, redondeo, modelos y callbacks. Tampoco alteres la ruta sin observación ni los resultados y códigos de salida de la evaluación.
6. Cierra `incidencia` en ejecución (`eval/gasto.ts:16-17,307-309`). Conserva su firma pública. Acepta exclusivamente `'etapa'`, `'coste'` y `'replica_invalida'` enviados por `eval/run.ts:154,725-726`. Para cualquier otro valor desde JS añade solo el código interno fijo `'observacion'` en su lugar, sin guardar, convertir ni publicar el argumento. No amplíes la entrada a todos los códigos internos. Conserva aislamiento por contexto, las incidencias propias del libro y copias independientes en consultas y cierre.
7. En `eval/gasto.ts:134-168,201-253` detecta la colisión de la clave completa `[caso,intentoCaso,llamada,intentoProveedor]` entre registros distintos de una misma réplica. Por ejemplo, al recorrer los registros ordenados de cada informe compara las cuatro posiciones con el anterior. Señala `contexto`, incompleta e indeterminada en toda consulta posterior y cierre. Conserva los dos intentos y los dos abonos reales, sin fusionar, renumerar, restar ni volver a ejecutar. Mantén la diferencia firmada entre total y cargos atribuibles. Una consulta previa queda intacta. Repetir el par de caso e intento sin una segunda reserva no demuestra por sí solo colisión. Dos planes en un intento, reintentos del proveedor o del caso, y la misma clave en otra réplica o instancia deben seguir siendo válidos.

## Comprobación previa

En la raíz asignada lee los tres guiones locales antes de ejecutarlos. Verifica los SHA-256 en el orden mostrado. Ante diferencia informa del bloqueo de esa sonda. No los edites ni los importes desde Vitest. Ejecuta las órdenes antes y después, cada una por separado.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/coste-replica
shasum -a 256 "$d/etapa.sh" "$d/429.sh" "$d/sonda.sh"
/bin/zsh -e "$d/etapa.sh"
/bin/zsh -e "$d/429.sh"
/bin/zsh -e "$d/sonda.sh"
```

- `etapa.sh`, `b23bd600b90e9c638739383e77edced1507cb519ef7db57d6f0eef5f7b509142`. Rc 1. Proveedor y libro reales con cliente y pool en memoria. Estable entrega redactor 4000, 4 µ€, completa y positiva. Tanto `cambio` del llamador como `contador` envían plan 2000 y asignan redactor `[1,1,1,1]`, 4 µ€, completa y positiva. `incidencia` publica `MARCADOR_SINTETICO`. `duplicado` presenta dos claves `[1,1,1,1]` y 8 µ€, completa y positiva. Después rc 0. Comprueba además los resultados exactos en los tests, el guion solo comprueba parte. Estable idéntica. Cada cambio conserva 4 µ€, desfase 4, sin cargo atribuido. Incidencia sin marcador y duplicado con 8 µ€ conservados. Las cuatro anomalías quedan incompletas e indeterminadas.
- `429.sh`, `3ed903ff718fdb23e1c8f6b4560b4e97bc402368fe87eeba0455a12b3517ae2c`. Rc 0, visitas 429, 200, 500, 200, cuatro reservas, dos liberaciones, dos cargos de 3 µ€ y `[true,false,false,false]`.
- `sonda.sh`, `f7278244b1c4731a7d1bb8e0de7a633702d510488f1a7bf24da3c0ed5ab627ab`. Rc 0, lecturas 512, 0, 0, ausente y nula, cinco cargos de 55, 55, 3, 3 y 3 µ€, dos proyecciones distintas en el libro. Mantén idénticos estos dos controles.

Contraste adicional ejecutado en el mismo acumulado. El primer envío falla con 429 y modifica el bloque para el segundo. El cliente lo restaura antes de resolver. El control difiere solo en esa modificación.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent N8N_LIVE=0 node --import tsx --input-type=module <<'JS'
import assert from 'node:assert/strict'
import Anthropic from '@anthropic-ai/sdk'
import {createAnthropicProvider} from './src/llm/anthropic.ts'
import {crearObservacionGasto} from './eval/gasto.ts'
import {limitarModeloEval} from './eval/run.ts'
import {PLANNER_SYSTEM,WRITER_SYSTEM} from './src/pipeline/prompts.ts'
const model='claude-sonnet-5-5'
for(const modo of ['estable','revertido']){
 const o=crearObservacionGasto(), visitas=[]
 let reservas=0, liberadas=0, total=0n
 const libro=o.libro({async reserve(){reservas++; return {
   async release(){liberadas++}, async settle([f]){
     const n=BigInt(Math.round(f.eur*1e6)); total+=n; o.registrarCobro(n)
   }
 }}})
 const cliente=o.cliente({messages:{async create(p){
   const b=p.system[0]
   visitas.push(b.text===WRITER_SYSTEM?'redactor':b.text===PLANNER_SYSTEM?'plan':'otro')
   if(visitas.length===1){
     if(modo==='revertido')b.text=PLANNER_SYSTEM
     throw Anthropic.APIError.generate(429,undefined,'sintetico',new Headers({'retry-after':'0'}))
   }
   b.text=WRITER_SYSTEM
   return {model,content:[],stop_reason:'end_turn',usage:{input_tokens:2,output_tokens:1,cache_read_input_tokens:10,cache_creation_input_tokens:0}}
 }}})
 const p=createAnthropicProvider(cliente,libro,{model,budget:10,prices:{input:1,output:1,cacheRead:.1,cacheWrite:1.25}})
 const llm=limitarModeloEval(p,model,async()=>0,undefined,o)
 o.iniciarReplica(1)
 await o.intento(1,1,()=>llm.complete({system:WRITER_SYSTEM,messages:[],maxTokens:4000}))
 const v=o.consultarReplica(total)
 assert.deepEqual(v,o.cerrarReplica(total))
 const bien=modo==='estable'
 assert.deepEqual(visitas,['redactor',bien?'redactor':'plan'])
 assert.deepEqual([reservas,liberadas,total,v.totalMicroEur],[2,1,4n,'4'])
 assert.deepEqual(v.intentos.map(t=>t.http429),[true,false])
 console.log(modo,visitas,v.cargos.length,v.totalMicroEur,v.desfaseMicroEur,v.completo,v.lecturaRedactorSonnet)
 if(v.cargos.length!==Number(bien)||v.desfaseMicroEur!==(bien?'0':'4')||v.completo!==bien||
    v.lecturaRedactorSonnet!==(bien?'positiva':'indeterminada')||(!bien&&!v.incidencias.includes('etapa')))process.exitCode=1
}
JS
```

Rc 1. Ambos dan un cargo, total 4, desfase 0, completa y positiva. Se observaron `redactor,redactor` y `redactor,plan` respectivamente. Consulta y cierre coinciden. Después rc 0, control idéntico y segundo recorrido con cero cargos atribuidos, total 4, desfase 4, incompleta e indeterminada con `etapa`. Ambos conservan dos reservas, una liberación y `[true,false]`.

## Archivos que puedes tocar

- `eval/gasto.ts`
- `eval/run.ts`
- `eval/cli.ts`
- `tests/eval/gasto.test.ts`
- `tests/eval/run.test.ts`
- `tests/eval/cli.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `tests/eval/gasto.test.ts` cubre `eval/gasto.ts`. Prueba las dos formas válidas para las cuatro etapas y cruza cada una con las demás. Prueba los sistemas inválidos del paso 3, incluido un accesor que lanza, y que un objeto con `toString` señuelo no se convierta. Añade cambio solo del sistema con modelo y cota constantes. Comprueba identidad, error original, reversión al resolver y al rechazar, 429 seguido de éxito con discordancia solo en el primer intento y solo en el segundo. Conserva `http429` y fallos de transporte. La emisión incorrecta liberada deja la lectura indeterminada también si la siguiente liquidación sí es atribuible. Con reloj falso y sin esperas reales.
- Revisa las emisiones directas de `tests/eval/gasto.test.ts:189-246,354-357,397-400,476-521`. Varias omiten `system` y enmascararían el fallo que pretenden aislar. Proporciona la constante correcta a los controles de liquidación, importe, doble cierre, modelo y suma, sin relajar sus aserciones. Conserva el paso transparente sin contexto (`:110-145`) y prueba aparte el sistema ausente con reserva. Ejercita `incidencia` desde la frontera JS con tres entradas permitidas y con marcador libre, objeto, nulo y código interno no público. Comprueba ausencia de datos libres incluso en JSON, consultas repetidas, cierre y consola.
- Prueba las dos ejecuciones `intento(1,1,...)` en serie y entrelazadas con importes comprobables, incluidas terminaciones inversas y una consulta intermedia. Controla las cuatro posiciones de la clave por separado, dos instancias y reinicio de réplica con igual numeración. No confundas dos consultas con dos registros. Comprueba que se mantienen el total exacto, el desfase firmado y las copias independientes. Mantén concurrencia, errores de reserva, liberación y liquidación, callbacks tardíos y permutados, e importes fuera del entero seguro de E.
- `tests/eval/run.test.ts` cubre `eval/run.ts`. Desde `:1590-1669` reproduce los dos cambios de `etapa.sh` con proveedor real en memoria. Comprueba etapa inicial y enviada, la vuelta al valor inicial, argumento y llamadas al contador, resultado y coste. Mantén dos planes con ordinales 1 y 2, verificación inválida, rechazo pagado e implicación, reintento de fuente, informes en disco y ruta sin observación (`:1626-1646,1685-1735`). Conserva la prueba con dos pools contra Postgres real en el esquema temporal exclusivo, gasto ajeno y redondeo por fila. Nunca uses la BD de trabajo.
- `tests/eval/cli.test.ts` cubre `eval/cli.ts:44-77,96-104`. Mantén la integración aislada de `:163-213`, ambos modelos simulados, un único libro y observación, contador fuera de la contabilidad, clave ausente o blanca, argumentos exactos y totales 12 y 21 µ€ de sus controles. Compara consulta y cierre. No importes la CLI sin aislar efectos ni cambies su cableado si ya es correcto.
- Ejecuta en la raíz asignada, una orden por vez y ninguna de más de cinco minutos. `pnpm test` y `pnpm mutar` ya se encolan. Solo `verif_*` del envoltorio Docker local, comprueba destino, ejecución efectiva y limpieza. No muestres conexiones. Mantén intactos controles y configuraciones.

```sh
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/gasto.test.ts tests/eval/run.test.ts tests/eval/cli.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/salida/arquitectura.test.ts
GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/gasto.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cli.ts
git diff --check
```

- `stryker.config.json:12-15` y `vitest.config.ts:15-16` excluyen el punto de entrada por defecto. Se pide también mutación focal explícita de la CLI. Acredita las tres fuentes por separado, con bytes finales y mutantes puntuables. Conserva las salidas largas y cada `reports/mutation/mutation.json` por fuente, intento y tramo en `tmp_codex/salidas/`. Si no cabe una fuente, abarca desde 1 hasta `awk 'END { print NR }' "$archivo"` por tramos inclusivos contiguos sin solapes, por funciones completas con el resto del módulo, con `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "${archivo}:${desde}-${hasta}"`. Coteja bytes y extremos, identifica cada mutante por ubicación (líneas y columnas iniciales y finales), mutador y sustitución. Si hay tramos, compara también el conjunto exacto contra la instrumentación estática de la misma fuente final completa, antes del filtrado del comprobador. Usa el `Instrumenter` instalado en el árbol, misma configuración y ruta. No cortes un bloque de nivel superior entre tramos. En E, `eval/run.ts:1-395` y `396-801` separaban antes de `validarBateria` y daban 502 y 623 mutantes respectivamente. Recalcula límites en los bytes finales de EB. La instrumentación estática solo acredita el universo esperado. Un faltante, sobrante o duplicado impide dar la fuente por comprobada. Suma el último informe completo de cada tramo. Informa los siete estados de `herramientas/lib/mutacion-web.mjs:13-25` y `100 × Killed / (Killed + Survived + NoCoverage)`, también con `Timeout` y `RuntimeError` solo en el denominador. No cuentes agotados como muertos. Informa como bloqueo un informe vacío, una función que no cabe o evidencia parcial.

- Repite la mutación sobre el conjunto final de código y pruebas, sin reutilizar informes de E ni un JSON anterior a una orden fallida. En E cotejé los bytes de `tmp_codex/salidas/mut-gasto-2.json`, `mut-run-2-1-395.json`, `mut-run-2-396-801.json` y `mut-cli-2.json` con los tres archivos. Son 425, 502, 623 y 126 mutantes. Los cinco `Timeout` de `run` en el segundo tramo siguen sin acreditar como eliminados. Identifica las omisiones de la suite y sus motivos en EB. El ejecutor de E informó 2.011 correctas y cuatro omitidas. Coordinación obtuvo 2.014 y una omitida en Darwin (`REVISION.md:70-75`). No traslades esas cifras a EB. Contrasta los supervivientes de atribución y conciliación con `REVISION.md:84-94` por ubicación y sustitución, identificando también los agotados y las ramas sin cobertura.

## Aceptación

- Rojos previos y controles reproducidos. Después las cuatro sondas con rc 0 y las salidas exigidas. Toda atribución acredita el sistema al emitir. Ninguna lectura positiva con discordancia o colisión. Incidencias cerradas, cobros conservados y aislados, sin cambios de comportamiento del proveedor ni del evaluador fuera de la observación. Sin gastos ni datos reales. Conserva las garantías de E sin cambios de producción, herramientas, configuración, reservas, juez, baterías o prerregistro.
- Focal, verificación y mutación ≥ 85 % por fuente, sin computar agotados como muertos y con instrumentación íntegra. Documenta en `tmp_codex/RESULTADO.md` Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, con base, huellas, rojos y verdes, importes sintéticos, omisiones, tramos, siete estados, dos tasas, rutas de evidencia y límites. No presentes los controles como medición de Sonnet.

## Dudas para el coordinador

- PENDIENTE DEL COORDINADOR: cotejar el acumulado al avanzar la base y comprobar los informes finales de las tres fuentes. El mando, la medición, el sello y D33 quedan aparte.
- PENDIENTE DEL PROPIETARIO: cambios de tarifas, controles o adopción de Sonnet.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
