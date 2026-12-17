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

# F4-CRIBAVERIF · Comparar instrucciones y esquema del verificador en diez pares por caso

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Producto, Claude 17/12 11:38:34, 11:40:08, 11:41:01, 11:41:14 y 11:42:00, coordinación 11:41:50. Desarrollo con dobles. SINCITA retenida, HECHOSE revertida. Lee src/pipeline/verificador.ts, src/pipeline/prompts.ts, eval/run.ts:653 y tests/pipeline/verificador.test.ts. No alteres el lector ni las pruebas existentes. Solo después del fin de la terna. Lee docs/evidencia/2026-12-16-medicion-diagnostica.md (SERIES y reversión HECHOSE), docs/superpowers/specs/2026-12-11-chat-juridico-design.md §5.1, docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md (audit.ts), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Solo arnés aislado y pruebas, sin cambios de producto. No cambies juez, umbrales, batería, contratos públicos, instrumentación ni evidencias. Sin ensayos reales.

## Lo que hay que hacer

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

1. Crea eval/criba-verificador.ts sin efectos al importar. Exporta ejecutarCribaVerificador(entradas, proveedor) asíncrona. proveedor es LlmProvider ya limitado por el llamante. entradas es un array de { caseId: string, pregunta: string, evidencia: Evidence[] }. Acepta exactamente una entrada por cada uno de sin-lsc-firma, temp-lsc-capital-euro y turn-lsc-informacion. Valida antes de gastar que las tres preguntas no estén vacías y que cada caso tenga ocho evidencias ordenadas E1 a E8 con texto no vacío y fecha común dentro del caso. Trabaja sobre instantánea propia antes de la primera espera. No admitas rondas, brazos, sistemas ni esquemas configurables desde fuera.

2. Frontera de entrada. En esta tarea solo se inyectan dobles y datos inventados. Para una eventual ejecución posterior, coordinación cotejará las ocho identidades de versionesPrevias por caso en el orden de r1 de ea1bea78 (SHA-256 del informe cc11f47c58298ce2fe148ee69dda1cefc9b65ef525ae94b37390a8cbea49149e) contra la copia congelada, incluidos huellaPasaje, fecha, título de norma y bloque y URL. No usar la evidencia final filtrada. Preguntas originales v1.1 en los dos primeros y autónoma explícita fijada antes de ejecutar en el tercero. No presentar esa reconstrucción como entrada histórica. Sin BD de aplicación, lectura de informes en tiempo de ejecución, CLI ni proveedor real en este cambio.

3. Genera una vez por caso el contenido con writerUserMessage(pregunta, evidencia, 'ea1bea78'). Usa verificarEvidencia real con un adaptador privado de complete. Sustituye el contenido de su único mensaje user por el fijo en ambas ramas. Siempre effort low, maxTokens 4000, sin advisor. Actual usa VERIFIER_SYSTEM y VERIFICACION_JSON_SCHEMA actuales. Anterior usa la cadena exacta de VERIFIER_SYSTEM del padre de 6772f137 (2514cdd961c7fc81d00769e3983c62f226e16a58, consulta local con git show de src/pipeline/verificador.ts, no ejecutes Git desde el módulo) y z.toJSONSchema(VerificacionSchema, { io: 'input' }) con motivo libre. Solo difieren system y jsonSchema. Pasa copias independientes. SHA-256 UTF-8 de JSON.stringify([system, jsonSchema]) anterior 362be5ad283c83c384e346915f301b093ce509cdc48c7900464615dc648befa0 y actual cdfd2a4af01afb79c5c53e0f7e23f7852cb5bf10bacc54ff355f4f6a68d2e08f. No restaures el tope antiguo.

4. Recorre diez rondas 1 a 10 en serie, en cada una los tres casos en el orden indicado. Por caso anterior y actual en rondas impares, orden inverso en pares. Una llamada por celda, 60 en total, sin reintentos. Registra el declarado mediante parseVerificacion y el efectivo devuelto por verificarEvidencia tras validar referencias y literal. Salida JSON o esquema inválidos dan null en ambos, nunca false. No rechaces motivos históricos que admite el lector. Una excepción del transporte, presupuesto o conteo aborta de inmediato con error saneado, sin dictamen ni siguiente llamada. No cuentes ese fallo como inválida del modelo.

5. Devuelve { filas, resumen, decision }. Cada fila solo ronda, caseId, brazo, huellaMensaje, huellaContrato, declarado y efectivo. resumen por caso y brazo con true, false e inválidas y estado del caso. Más de dos inválidas en cualquier brazo de un caso lo deja no concluyente. Si algún caso queda así, decision no_concluyente y nunca recomendar restaurar. En caso contrario, exige en firma al menos siete false efectivos anteriores y al menos siete true efectivos actuales. Exige además en cada guarda nueve o más true efectivos anteriores. Solo cumpliendo ambas condiciones decision proponer_restauracion, en otro caso descartar. Sin modificar producto. El contraste vale para el conjunto de texto y esquema sobre entradas nuevas, sin atribución separada.

6. El proveedor externo de una futura ejecución por Claude debe limitar a 95000 tokens de entrada, salida 4000, sin reintentos, comprobar tarifa vigente y reserva D3 por llamada, detener si excede 832500 microeuros acumulados (60 × 13875 en la estimación de coordinación). No programes otro mecanismo de cobro ni llames a la API. Documenta en RESULTADO la precondición y el contrato para quien suministra entradas y transporte. Nunca expongas pregunta, pasajes, texto crudo, motivo libre ni secreto en informe, logs o errores.

## Comprobación previa

Con TSX_DISABLE_CACHE=1 node -r tsx/cjs en el principal, dos llamadas a verificarEvidencia con pregunta idéntica, evidencia(«E1») y doble que devuelve responde true y refs [«E9»] dieron dos false efectivos. Exigir igualdad byte a byte de messages[0].content dio rc 1 por el identificador aleatorio de writerUserMessage. Las parejas históricas y actuales de system y esquema dieron 1656 y 1570 bytes en JSON.stringify([system, schema]) y las huellas citadas arriba. En ea1bea78 cada caso tiene ocho versionesPrevias y una evidencia final, y turn cambia en r3. Solo r1 fija las entradas. El informe no registra la autónoma del planificador.

## Archivos que puedes tocar

- eval/criba-verificador.ts
- tests/eval/criba-verificador.test.ts
- tests/pipeline/verificador.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Primero demuestra la ausencia del contrato emparejado. En tests/pipeline/verificador.test.ts añade prueba del adaptador con transporte capturado, igualdad exacta frente a writerUserMessage con id fijo y las dos huellas independientes, esquema anterior libre y actual cerrado. Conserva íntegros los controles de F4-VERIFPRUEBAS sobre producto. Sin importar el arnés desde src.

En tests/eval/criba-verificador.test.ts usa dobles con ocho evidencias por caso. Comprueba las 60 peticiones completas, id fijo, alternancia, orden, ausencia de concurrencia, inmutabilidad ante cambios externos tras la primera llamada, independencia de copias, rechazos previos con cero llamadas e imposibilidad de filtrar datos mediante errores. Contrasta literal válido, E9 sola con true declarado y false efectivo, literal ajeno, false, JSON roto y esquema inválido. Prueba 6/7 en ambos lados de firma, 8/9 en cada guarda por separado, 2/3 inválidas en cada brazo, sin compensar ni sustituir celdas, y fallo de proveedor a mitad sin llamadas posteriores. Afirma que solo salen los campos permitidos.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/criba-verificador.test.ts tests/pipeline/verificador.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/criba-verificador.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.

