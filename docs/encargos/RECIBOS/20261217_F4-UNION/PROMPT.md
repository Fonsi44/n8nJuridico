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

# F4-UNION · Diagnóstico de cada abstención por auditoría sin texto adicional

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0009, petición de 17/12 02:33:58 y división 02:34:52. Solo tras integrar F4-RETIRADASD y F4-SITIOS, antes de F4-VERIFICADORD. Confirma los contratos en src/pipeline/retiradas.ts, run.ts del mismo directorio, src/core/audit.ts, src/llm/observacion.ts y eval/run.ts. Lee docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md, docs/evidencia/2026-12-16-medicion-diagnostica.md (tercera terna), docs/DECISIONES.md (D3, D32, D33) y REVISION.md de docs/encargos/RECIBOS/20261216_F4-METAPRUEBAS. A las 02:35:22 la otra mesa contabilizó 49 abstenciones auditoria. Las distribuciones de SITIOS no permiten atribuirles paradas particulares. No deduzcas la causa de ninguna retirada ni reconstruyas informes previos.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Solo eval/run.ts y su prueba. En evaluarCaso extrae el mismo emisor local de la traza a una función tipada nueva por intento. Importa abrirRetiradas únicamente de src/pipeline/run.ts, junto a runQuestion. Nunca instancies otro canal ni accedas a colectores. Dentro de intentoBoe abre abrirRetiradas(emit) inmediatamente antes de runQuestion. Pasa el mismo emisor. En finally cierra exactamente una vez con la referencia original devuelta o sin ella si falla. Sin añadir await, alterar excepciones ni leer propiedades nuevas de la respuesta. Lleva la captura junto con la traza del intento que produce el detalle. No reutilices capturas de reintentos, entregas tardías, otros casos ni réplicas.
2. En la recogida de SITIOS conserva por intento solo el número de salidas del redactor y la parada ya validada de la única salida cuando exista. No confundas auditoria de SITIOS (implicación) con la etapa redactor. Sin volver a leer system, usage, stop_reason, then, texto ni causaTecnica. No derives paradas desde la distribución global, el mensaje, eventos o el último intento ajeno. No atribuyas un rechazo a la llamada del redactor.
3. En el detalle ya proyectado añade exclusivamente para kind abstention con reason auditoria la propiedad diagnosticoAuditoria con forma { origen, frases, retiradas, motivos, redactor }. Usa solo el resumen cerrado de RETIRADASD si corresponde a esa respuesta. Respeta las categorías auditoria, implicacion y rechazo y sus null. Si no hay captura inequívoca usa origen 'indeterminado' y los tres campos de cifras y motivos null. Cero auditado es distinto de ausencia. Nunca extiendas objetos arbitrarios.
4. redactor es { estado: 'disponible', stop_reason } cuando hay captura inequívoca, una única salida del redactor y celda válida del mismo intento, incluido null explícito. Usa { estado: 'no_disponible' } sin salida o sin celda, { estado: 'indeterminado' } si hay varias salidas o identidad incierta. Un rechazo posterior puede coexistir con la parada observada del redactor. No inventes un stop_reason refusal ni afirmes causalidad. No guardes texto adicional, frases, ids, errores ni muestras de tokens.
5. Conserva campos previos y orden de proyección única, disparadores de publicación, huellas, eventos, respuestas públicas, juez, código de salida, reintentos, topes, tiempos lógicos, gasto, modelo y validación. Sin modificar los agregados de SITIOS ni el resultado autónomo de describirRespuesta. Sin evaluación real.

## Comprobación previa

En 19a182e2 ejecuté node --import tsx tmp_codex/mesa/redactor/union-rojo.ts. Rc 1. Un caso de prueba de ejecutarEvaluacion con runQuestion real, plan sintético, conector local de LAU y una línea sin marcador produjo auditoria con diagnosticoAuditoria undefined tanto en respuestas[0] en memoria como en el archivo. Debe dar origen auditoria, frases 1, retiradas 1, sin_marcador 1 y resto de motivos cero. En esta sonda no hay celda del redactor. Repite el rojo con las dos dependencias integradas, sin necesitar el archivo de la mesa.

## Archivos que puedes tocar

- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

Ampliación de 17/12 04:32:16 por D32 de SITIOS. En #0293 prueba también por separado depositarObservacion(peticion, 'max_tokens', -1) y devolver la cadena vacía. Exige una muestra disponible de longitud cero en bytesVisibles con máximo y percentiles cero, tokens no disponibles una vez y paradas.noDisponible 1. Ninguna parada max_tokens acreditada, maxTokensSinTexto cero y bytesVisiblesMaxTokens sin muestras. Conserva las otras tres regresiones y el control positivo.

#0294. Amplía la prueba de corte real de búsqueda de tests/eval/run.test.ts:2695-2714 en la entrega SITIOS. Usa el camino que pasa 'busqueda' al limitador y alcanza etapa_busqueda, conservando las aserciones de llamadas. Exige salidasPorSitio exacto en memoria y disco, con las muestras reales del planificador previas al corte, bytes UTF-8 y disponibilidad de tokens y paradas según el doble. Los tres sitios sin salida quedan con resúmenes vacíos, sin sumar una salida por la llamada bloqueada. El doble de 1520-1528 sin limitador de búsqueda no cubre esta regresión. Ambas son lagunas de cobertura.

#0293, P3-2 del bloque 035739, asignado a UNION el 17/12 04:01:55. Añade cobertura en tests/eval/run.test.ts sin cambiar observacion.ts. El caso de ausencia de depósito de 90dfa805:1538 no cubre metadatos presentes inválidos. Con un doble que devuelve una única cadena del verificador, usa depositarObservacion sobre la identidad real antes de resolver. Prueba por separado ('end_turn', -1), ('otra', 3) y dos entregas idénticas ('max_tokens', 7) en la misma llamada. Como control una sola entrega ('max_tokens', 7). Comprobé con abrirObservacion en memoria que los tres primeros cierres devuelven undefined y el último conserva ambos datos. Es una laguna de cobertura, no un fallo observado del validador.

Para cada inválido exige en memoria y disco tokensSalidaVerificador y tokens de su sitio con disponibles 0, noDisponibles 1, máximo y percentiles null, paradas.noDisponible 1, sin atribuir max_tokens ni contar dos veces. Los bytes visibles siguen disponibles. En el control exige una muestra de 7 con parada max_tokens y el recuento de bytes correspondiente. Mantén intactos los datos de fallo y la proyección única.

TDD en tests/eval/run.test.ts. Ejecuta runQuestion real con conector de fixtures, limitarModeloEval y proveedor real con cliente y gasto sintéticos, comprueba los objetos exactos en memoria y disco. Cruza dos casos intercalados con paradas distintas y mismos recuentos, luego misma parada con motivos distintos. Incluye max_tokens con cadena vacía y con texto, end_turn, null explícito, falta de celda, salida repetida y captura ajena. Comprueba el caso mixto de cuatro frases de tests/pipeline/run.test.ts con una retirada sin_marcador y otra por implicación, usando paradas distintas en redactor e implicación. Cubre rechazo antes de redactar y después al comprobar implicación, fallo al ejecutar, reintento de fuente, concurrencia, entrega tardía, dos réplicas y código 2. Exige ausencia de la clave en respuestas emitidas y demás abstenciones, conserva quitadas. Asegura que marcas exclusivas del borrador rechazado y motivos libres no llegan al informe ni a registros. Mantén las pruebas de microtareas y getters.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate "eval/run.ts:1-245"
git diff --check
git diff --cached --check
```


Antes de mutar escribe RESULTADO provisional y actualiza cada tramo. Repite el rango sobre eval/run.ts sin huecos hasta última línea real, ajustando límites tras el diff. Subdivide si hace falta. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, incluidos los agotados de Vitest contabilizados como Killed, manteniéndolos en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura de tramos y límites de interpretación. No hagas commit. No pares a preguntar.
