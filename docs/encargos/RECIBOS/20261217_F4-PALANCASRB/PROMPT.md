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

# F4-PALANCASRB · Comprobar el oro y las bolsas contra la copia congelada

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación prioritaria tras D32 NO de R, 17/12 02:59:41. Coordinación facilita desde el principal docs/encargos/RECIBOS/20261217_F4-PALANCASR/codex.diff SHA256 bb602a4cc4afae0d6d3c9335bfbd844273341d5ce18ceed544984cbecc32f411, su RESULTADO.md, REVISION.md y tmp_codex/salidas/mesa16/F4-PALANCASR.d32.md y sondaR17.ts. Verifica identidad y compatibilidad y recupera solo los dos archivos permitidos del diff. Conserva todo el acumulado con pruebas, corrigiendo la incoherencia de la entrada de prueba explicada abajo. Sin importar Q ni S.

F4-PALANCAS, plan 5 fase 4. Solo desarrollo sintético tras fin de la pausa y comprobación a listo por coordinación. Exige versión 4 sellada de docs/evidencia/2026-12-14-cribado-articulo.md antes de trabajar. Sus apartados Universo, Paso cero, Comparación y Gasto fijan orden, cifras, denominadores y parada. Lee también docs/evidencia/2026-12-16-medicion-diagnostica.md, docs/DECISIONES.md (D3, D32, D33), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Antecedentes #0180, eval/articulo.ts, eval/par-articulo.ts y eval/plan-congelado.ts. No ejecutes ensayos, no modifiques el juez, verificador, planificación ni búsqueda. Sin CLI de gasto, conexiones a servicios, bases reales, copias reales ni proveedores reales. Solo dobles inventados.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Conserva eval/copia-articulo.ts con NUEVO-PORQUE: y su prueba tests/eval/copia-articulo.test.ts. Valida las entradas en el límite de confianza. Ante datos incoherentes, invalida sin conclusión ni sustitución de casos. No registres texto, preguntas, términos, planes ni salidas crudas.

1. Exporta cotejarArticulo({ caso, copia, traza, versionesPrevias }) sin E/S, con EvalCase de eval/schema.ts, copia como lista de { norma: NormaMeta & { derogada?: boolean }, bloques: Block[] } en el orden original de una instantánea ya autenticada, TrazaArticulo y VersionPrevia[] observado aparte. Exporta también oroArticulo(caso, copia) para validar antes de planificar. Nunca expongas el oro al buscador. Devuelve { oro, ordenCopia } donde oro es VersionPrevia[] y ordenCopia una lista por norma visitada en orden de traza de { normaId, bloques: string[] } con todos los ids en orden original. Sin modificar entradas. No leas una base, no certifiques aquí procedencia, integridad global del índice ni instantánea transaccional.
2. Aparta primero canario y después SIN_RESPUESTA y DEROGADO con oro vacío. Los demás exigen citas. Por cada cita busca en su norma una sola rúbrica por número completo con coincideArticulo de eval/judge.ts:25, nunca por literal o prefijo. Aplica src/core/vigencia.ts resolveVigencia a fecha_referencia. Comprueba el último inicio no posterior y desempata por publicación más reciente. Igual inicio y publicación con texto o disposición distintos invalida. Exige vigencia, versión esperada y cada verifyQuote de src/core/quotes.ts en el texto íntegro antes de deduplicar por tupla completa. Sin retroceder a otra versión. Construye los ocho campos de VersionPrevia según src/pipeline/run.ts:186-197,273-285, SHA-256 UTF-8 sin normalizar.
3. Para los tres estratos coteja todas las bolsas incluidas las no seleccionadas, no solo el oro. Comprueba norma y bloque únicos, pertenencia, fechas, metadatos de derogación y nulidad, huellaFicha y huellaRubrica según src/pipeline/run.ts:213-245, versión incluida hasta o null y elegibilidad por vigente con texto no vacío tras trim. Verifica cada selección independientemente contra la copia y contra versionesPrevias en orden, incluida la ajena al oro. Distingue selección efectivamente observada no vigente mediante error tipado con código seleccion_no_vigente solo si hay concordancia de ambas trazas y resolución concluyente. Ausencia, discrepancia, bolsa imposible o rechazo previo invalidan sin atribuir pérdida. Ningún error contiene textos.

4. En cotejo y validarIntento exige primero la pertenencia de la traza al caso en ambos brazos y en los tres estratos. Recalcula con huellaJson de eval/articulo.ts como eval/par-articulo.ts:82, exactamente { question: c.pregunta, history: (c.historial ?? []).map(({ role, content }) => ({ role, content })) }, y compara con huellaEntrada. Sin recortar, normalizar, truncar ni añadir campos. Según src/pipeline/run.ts:67-68,148-158 exige candidatas.length <= Math.min(5, 3 * busquedas.length) además de los controles de R. Cuenta búsquedas registradas, aunque compartan huella.
5. Según src/pipeline/select.ts:45-58 excluye de toda bolsa base cada blockId exactamente igual a firma o preambulo. Pueden figurar en la copia. Si conTerminos es false (eval/par-articulo.ts:67 y eval/articulo.ts:35), exige que la bolsa base completa sea subsecuencia de los ids de su norma en orden original de la copia, ordinales estrictamente crecientes. Permite saltos, vacíos y reinicio por norma. Compara antes de preferencias e incluye inelegibles y no seleccionados. Con términos el orden puntuado puede diferir. Nunca repares la entrada reordenando o suprimiendo miembros.
6. Cualquier incoherencia anterior o posterior, incluso en la última bolsa, exige error técnico sin codigo seleccion_no_vigente ni datos privados. Mantén en cotejarArticulo la decisión de lanzar ErrorSeleccionNoVigente fuera de validar y solo tras agotar el cotejo y comprobar ambos registros de la selección y la resolución de vigencia. No reduzcas todos los errores a técnicos. No exijas elegibilidad a la propia anomalía observada que pretende detectar R.

## Comprobación previa

Repetí en memoria con node -r tsx/cjs y typescript.transpileModule la fuente del diff de R y sondaR17.ts. Rc 1 al exigir distinción. En entrada() fija conTerminos true y sustituye seleccion[0] por identidad('A','u',anterior) y su copia independiente en versionesPrevias. Conserva este control. Desde él prueba por separado conTerminos false con copia N d,b,u y bolsa u,d, cambio a firma de blockId en extra, miembro y selección con huellaRubrica recalculada y evento sincronizado, y huellaEntrada = sha('ajena'). Las cuatro dieron seleccion_no_vigente. Solo debe darlo el control, las tres alteraciones deben invalidar técnicamente.

## Archivos que puedes tocar

- eval/copia-articulo.ts
- tests/eval/copia-articulo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Corrige el fixture entrada() de R con conTerminos true para el orden puntuado u,d de N sobre copia d,b,u. Ajusta las pruebas que exijan sin términos para tener una subsecuencia válida salvo cuando esa sea la infracción probada. No borres casos. Añade los cuatro anteriores y exige la clase y el código, no solo que lance. Cruza selección vigente y no vigente con huella incorrecta, historial alterado (rol, contenido, orden y primer turno fuera de los seis últimos), límites tres y cuatro con una búsqueda, cinco y seis con dos, firma y preambulo, inversión en última bolsa y fuera de selección. Incluye variante, canario y negativo. Controles de copia con firma y preambulo fuera de bolsa, subsecuencia con huecos, historial ausente y vacío equivalentes y términos que permiten reordenar. Conserva la distinción incluso cuando falla otra norma después de detectar la anomalía de la primera.

 Con dobles de norma y bloques prueba 1 frente a 10 y 1 bis, dos rúbricas, dos citas de una identidad con segunda falsa, versión anterior con literal coincidente, empate resuelto y contradictorio, supresión, nulidad, baja, fecha límite, cambio de espacio o Unicode en huella, ordinal original y marca de ficha. Controla ocho campos uno por vez, bolsa no seleccionada y selección ajena al oro en canario y abstención. Distingue no vigente de discrepancia técnica.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/copia-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-articulo.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.
