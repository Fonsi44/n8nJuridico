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

# F4-DIAGNOSTICOB · Conciliar el diagnóstico con la causa que se publica en cada réplica

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación 203348 de 16/12 para #0009. Parte del diff acumulado de A, sin relanzar A. Coordinación ya aplicó A al índice. No vuelvas a aplicarlo. Está en tmp_codex/antecedente-A/codex.diff (SHA256 aca10fe305690ac20bd444dfc40db6f85b433e9a4f53bf490542c7097290780a), revisión D32 y registros de mutación. A terminó 143 sin RESULTADO. Conserva todas sus pruebas y el analizador. Comprueba identidad y compatibilidad con la base del encargo en las cuatro rutas autorizadas. Si falta material imprescindible, documenta bloqueo.

Lee docs/DECISIONES.md (D3, D32–34), docs/conocimiento/paginas/trampas-encargos.md y metodo-evaluacion.md del mismo directorio. Lee docs/encargos/RECIBOS/20261211_T38-VERIFICADOR-INVALIDO/RESULTADO.md y las revisiones de 20261214_F4-VERIFICADOR, 20261214_F4-VERIFICADORB y 20261216_F4-VERIFICADORC en ese directorio de recibos. La nueva terna se detuvo en R1 con la misma categoría técnica. Se desconoce la causa. Mantén íntegra la generación y recepción de C.

Regla general D34 tras A y B. Clasifica durante la primera validación ya existente. #0143 impide exponer nombres privados de errores, #0144 impide reemplazar la primera observación y #0145 impide releer then. Sin observadores externos, cambios de promesas, callbacks de diagnóstico, envoltorios, reintentos nuevos ni cambios de gasto.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. En eval/run.ts de A (:450,484,653-662) concilia los contadores con la misma proyección JSON estable de causaTecnica que llega al archivo. El detalle conserva hoy una referencia viva. No leas sitio o clase del objeto ajeno para contar. Materializa una sola vez en el límite de publicación del detalle, antes de contar, sin cambiar el objeto del llamante, las decisiones previas de fuente y juez ni la selección de respuestas. Una opción es proyectar solo el miembro con su clave real en un contenedor JSON independiente y reutilizar el resultado plano. Conserva la distinción entre campo omitido y null. Respeta toJSON con clave causaTecnica, enumerabilidad, campos opcionales, estadoHttp incluso null, y omisión de undefined. Sin recorrer el informe por duplicado ni serializarlo para contar. En lotes pendiente y definitivo deben compartir esa proyección, sin repetir getters. No conviertas fallos de publicación en éxitos ni en errores del modelo.

2. En la proyección toma la causa una vez, sin el doble acceso de :450. Cuenta únicamente objetos publicados con ambos campos propios y los dos literales exactos. Ningún acceso añadido al error o su causa en la ruta de diagnóstico. Distingue la consulta previa de sitio en corregirFalloFuente (:552), que ya existe en la base. No derives la decisión de fuente de toJSON. Preserva cortes con y sin detalle, resumen de búsqueda, estadoHttp y cualquier dato previo del contrato. Sin normalizar por lista blanca ni introducir valores por defecto. Sin cambios de contrato, proveedor, captura, prompts, juez o gasto. Mantén todo el alcance de A incluido el aislamiento por intento y su categoría indeterminado.

3. En tests/eval/run.test.ts:1423 conserva la comparación entre ejecuciones y añade un oráculo histórico fijo independiente para el informe entero. Con una entrada sintética fija, normaliza únicamente reloj, identificadores aleatorios y duraciones en rutas concretas, comprobando presencia y tipo antes de sustituirlos. Compara con literal de la base sin el nuevo campo, incluidas todas las claves y valores anidados. No regeneres el esperado a partir del código bajo prueba. Demuestra que omitir sistemáticamente un campo histórico falla.

## Comprobación previa

Repetí la sonda local de coordinación tmp_codex/salidas/mesa16/sondaDiag.cjs mediante node --require tsx/cjs por entrada estándar con salida temporal aislada. Caso casoMuestra(0), sha256 de JSON.stringify(caso) sellado, revisión simulada de cuarenta letras a, umbral 0.3. crearRunQuestion devuelve una abstención llm_no_disponible con message 'prueba', tried y candidates vacíos y esta causa, con n inicializado a cero.

```ts
{ sitio: 'verificador_invalido', get clase() { return ++n === 1 ? 'salida_invalida' : 'otra'; }, estadoHttp: null }
```

En ef525e88 una lectura y salida_invalida publicada. En A (worktree sobre 2d068d44) dos lecturas, indeterminado 1 y clase otra en disco, cero coincidencias. En :1423 se comparan solo informes nuevos. Informe sintético completo de ef525e88 para el control histórico. Usa casos.jsonl, PRERREGISTRO.md temporal y ahora fijo en el instante de inicio indicado. Comprueba el patrón de lote y la relación de archivo con lote antes de normalizar el UUID y los tiempos variables.

```json
{"juez": "juez-v3", "bateria": "casos", "sha256Bateria": "766e0be31a92c3e1dc6662af06975f71c316a3693c79464108c8daef675a9261", "sha256Fixtures": "e068efebaa9be60a2a97a6ec75d09dce2fd44be329c0c347fada57b08376454e", "fuente": "fixtures", "revisionGit": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "umbral": 0.3, "modelo": "sin-modelo", "sha256CambiosGit": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", "esfuerzoRedactor": "medium", "verificador": true, "implicacion": false, "concurrencia": 1, "fecha": "2026-12-16", "inicio": "2026-12-16T19:34:18.914Z", "lote": "2026-12-16T19-34-18.914Z-63fdd287-8a6b-421c-8f11-91766045e4d5", "replica": 1, "replicas": 1, "archivo": "2026-12-16T19-34-18.914Z-63fdd287-8a6b-421c-8f11-91766045e4d5-r1.json", "huellaConfiguracion": "f303987cd1003fbe715cad8e8e1959b22c7ff75ff43de8d8174ef40f5eca1f60", "respuestas": [{"caseId": "ejemplo-lau-9", "kind": "abstention", "reason": "llm_no_disponible", "text": "prueba", "causaTecnica": {"sitio": "verificador_invalido", "clase": "salida_invalida", "estadoHttp": null}, "intentos": [], "candidatas": [], "candidatasPipeline": [], "bloquesPrevios": [], "versionesPrevias": [], "reintentos": 0, "duracionMs": 0, "veredictoVerificador": null}], "erroresPipeline": [], "reintentos": 0, "veredictos": [{"caseId": "ejemplo-lau-9", "p0": [], "ejes": {"citas": 0, "literalidad": 2, "version": 2, "abstencion": 0, "contenido": 0}, "citasEmitidas": 0, "abstencion": "llm_no_disponible", "citasCorrectas": 0, "aprobado": false}], "resumen": {"total": 1, "respondibles": 1, "aprobados": 0, "cobertura": 0, "p0": 0, "abstencionesCorrectas": 0, "abstencionesIndebidas": 0, "erroresTecnicos": 1, "sinVeredicto": [], "tasaCitasCorrectas": 0, "vigenciaFalsa": 0, "canarioAprobado": false, "v1Aprobada": false, "aprobadoDesarrollo": false, "tecnicas": 1, "reintentos": 0, "abstencionesPorMotivo": {"sin_evidencia": 0, "auditoria": 0, "fecha_por_precisar": 0, "llm_no_disponible": 1, "fuente_no_disponible": 0, "presupuesto": 0}, "codigoSalida": 2, "duracionMedianaMs": 0, "duracionP95Ms": 0}, "rechazados": [], "deriva": []}
```

## Archivos que puedes tocar

- src/pipeline/verificador.ts
- tests/pipeline/verificador.test.ts
- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Reproduce el getter con una sola lectura y conciliación sobre el archivo reabierto. Contrasta sitio y clase heredados o no enumerables, toJSON que aporta, cambia o suprime la pareja, causa omitida, mutación posterior, getter del contenedor, estadoHttp numérico y null, campos de cota, JSON ordinario, dos réplicas y cortes. Cuenta invocaciones y verifica la clave de toJSON y que la causa original sigue intacta. Mantén los casos de A. En tests/pipeline/verificador.test.ts cubre las tres entradas anteriores, tipo equivocado, propiedad extra privada, excepción de esquema, excepción opaca y controles válidos, motivo libre histórico, falso expreso, literal válido y E9 ausente. Verifica proyección idéntica y una lectura por validación. En tests/eval/run.test.ts amplía el recorrido real del limitador al archivo y exige los tres enteros exactos y su suma independiente. Incluye causa sin observación, observaciones contradictorias, dos casos intercalados, reintento de fuente que descarta una observación y dos réplicas con primera válida sin contaminación y segunda inválida. Lote que se corta con código 2, sin tercera. Control de ceros, canario, corte, implicación y contador ajenos. Compara los campos históricos salvo reloj y datos variables del lote. Mismos errores y número de llamadas, ninguna lectura adicional de then, ninguna marca sintética privada en informe ni consola. No vuelques contenido al fallar.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/verificador.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/run.ts
git diff --check
git diff --cached --check
```

Escribe RESULTADO provisional antes de mutar y actualízalo al terminar cada tramo. Para eval/run.ts divide desde el principio en tramos contiguos que quepan en el límite por orden, desde la línea 1 hasta la última de B incluida, sustituyendo el argumento de --mutate por "eval/run.ts:INICIO-FIN" con límites reales. Si un tramo no termina, subdivídelo y acredita la cobertura completa. Para src/pipeline/verificador.ts cabe cotejar resultados de A solo con identidad de fuente probada, pruebas compatibles e inventario acreditado. Si falta evidencia repite el focal de mutación. Registra huellas, líneas, rc y tiempos. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, incluidos los tiempos agotados de Vitest contabilizados como Killed en Stryker, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura por fuente, conciliación por réplica y compatibilidad. Documenta que los contadores no prueban truncamiento, causa histórica ni impacto en calidad.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
