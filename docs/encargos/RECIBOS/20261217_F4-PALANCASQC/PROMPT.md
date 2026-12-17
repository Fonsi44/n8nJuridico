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

# F4-PALANCASQC · Clasificar bolsas y decidir si una permuta puede completar el caso

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación acumulativa tras segundo NO, 17/12 03:28:42. Coordinación facilita desde el principal docs/encargos/RECIBOS/20261217_F4-PALANCASQB/codex.diff SHA256 dee7cb2f27d98ed092f5781acf346c3877978a187ff3b542a2f6b8b951b47bb4, RESULTADO.md del recibo, tmp_codex/salidas/mesa16/F4-PALANCASQB.d32.md, sondaQB17.ts y tmp_codex/mesa/coordinador/regla-qs17.md. Comprueba identidad y compatibilidad y recupera solo los dos archivos permitidos del diff. Conserva todas las regresiones incluidas las de la primera entrega. Corrige los datos imposibles de los positivos, convirtiendo también esos originales en negativos. Sin importar los otros encargos en curso.

F4-PALANCAS, plan 5 fase 4. Solo desarrollo sintético tras fin de la pausa y comprobación a listo por coordinación. Exige versión 4 sellada de docs/evidencia/2026-12-14-cribado-articulo.md antes de trabajar. Sus apartados Universo, Paso cero, Comparación y Gasto fijan orden, cifras, denominadores y parada. Lee también docs/evidencia/2026-12-16-medicion-diagnostica.md, docs/DECISIONES.md (D3, D32, D33), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Antecedentes #0180, eval/articulo.ts, eval/par-articulo.ts y eval/plan-congelado.ts. No ejecutes ensayos, no modifiques el juez, verificador, planificación ni búsqueda. Sin CLI de gasto, conexiones a servicios, bases reales, copias reales ni proveedores reales. Solo dobles inventados.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Conserva eval/cribado-articulo.ts con NUEVO-PORQUE: y su prueba tests/eval/cribado-articulo.test.ts. Valida las entradas en el límite de confianza. Ante datos incoherentes, invalida sin conclusión ni sustitución de casos. No registres texto, preguntas, términos, planes ni salidas crudas.

1. Exporta clasificarArticulo({ traza, fecha, versionesPrevias, oro, ordenCopia }) determinista sin E/S. traza es TrazaArticulo de eval/par-articulo.ts, fecha es IsoDate del caso, versionesPrevias y oro son listas independientes de VersionPrevia (src/pipeline/contrato.ts:21-32), ordenCopia una lista de { normaId, bloques: string[] } en orden de visita con todos los ids originales en orden de entrada. La comprobación de la copia y deduplicación del oro tras todos los literales es externa. Rechaza duplicados, fechas distintas, campos ausentes y colisiones por concatenación. Usa tuplas en orden fijo de ocho campos. Oro vacío solo para estratos sin puntuación, sin éxito ni recuperabilidad.
2. Valida el control sin fabricar una variante. Aplica las invariantes de eval/par-articulo.ts:47-55,117-130,152-176 antes de contar. Solo busqueda, maxEvidence 8, sin consulta ni preferencias en control. Sin plan solo la ruta fecha. Comprueba huellas, cierre, cardinalidad, candidatos y bolsas en orden uno a uno, comprobarBolsa y correspondencia con ordenCopia. La variante llega después de comprobarParArticulo, aplica ids preferidos válidos únicos de cada norma y resto estable. Sin acceso al índice. Reconstruye selección y exige igualdad exacta y en orden con seleccion y versionesPrevias, no solo el total. Exige corte y fin busqueda con selección. Un rechazo no es pérdida.
3. Devuelve { filas, grupos, recuperable, todasNormas, completo, parcial, aciertosEntrada, aciertosBase, aciertos } con aciertos como listas de VersionPrevia de oro, parcial significa alguno sin completar. Para cada miembro incluso sin plaza, filas con normaId, blockId, ordinalCopia, puestoBase, puestoBrazo, elegible, rangoElegible, plazas y puestoGlobal. Ordinales desde 1, null si no aplica. Plazas al entrar = 8 menos lo seleccionado antes. Sobre los mismos elegibles cuenta aparte en orden de copia, base y brazo, sin repetir búsqueda.
4. grupos contiene por referencia { version, grupo } en orden del oro. Precedencia de la sección Paso cero, códigos sin_norma, fuera_bolsa, no_elegible, sin_plaza, seleccionada. Si figura una versión incompatible invalida. Solo sin_plaza acredita corte. Un incompleto es recuperable si todas sus referencias son elegibles y las exigidas por norma caben simultáneamente en sus plazas al entrar. No basta que cada una quepa por separado.

5. Regla común de admisibilidad. Antes de calcular filas y grupos en cualquier brazo, incluso sin oro ni plazas, rechaza con ErrorOrdenArticulo sin datos privados toda contradicción con estas invariantes del productor. En src/pipeline/run.ts:67-68,148-158 se toman hasta tres resultados por búsqueda y se visitan hasta cinco normas. Exige candidatas.length <= Math.min(5, 3 * busquedas.length) además de las restricciones de Q. Usa intentos registrados, no hashes únicos.
6. Según src/pipeline/select.ts:45-58, excluye de toda bolsa base cada blockId exactamente igual a firma o preambulo, incluso si es inelegible o ajeno al oro. Ambos pueden estar en ordenCopia. No los elimines silenciosamente ni prohíbas otros identificadores que solo contengan esos términos. Si conTerminos es false (eval/par-articulo.ts:67 y eval/articulo.ts:35), la única selección no vacía procede del filtro por número. Comprueba que cada bolsa base completa sea subsecuencia de los ids de su propia norma en ordenCopia, con ordinales estrictamente crecientes. Permite saltos, vacíos y reinicio por norma. Hazlo antes de preferencias, sin imponer orden de copia a una bolsa puntuada con términos ni al orden permutado.

Regla de segunda devolución. Antes de calcular nada valida simultáneamente todas las condiciones necesarias del productor observables en esta entrada, para ambos brazos, incluidos excluidos, sin plaza, inelegibles y oro no visitado. Ante contradicción invalida técnicamente sin datos privados. No corrijas entradas ni cambies firmas, v4 o denominadores. Una sola ficha por norma en cada caso, también entre bloques distintos del oro. Contrasta marcaFicha, fechas, versión y demás campos comunes entre todas las representaciones presentes. Con la misma norma, fecha y huella de texto de versión presente exige la misma elegibilidad, incluso entre bloques distintos. Ver src/core/vigencia.ts:27-50 y src/pipeline/run.ts:209-210,236-241. No equipares versiones ausentes por el mero null ni generalices entre normas. Ninguna bolsa puede contener firma ni preambulo. Para el límite de candidatas cuenta solo búsquedas potencialmente útiles. Según src/domain/types.ts, src/pipeline/run.ts:148-158 y eval/par-articulo.ts:93, conserva en la traza cada huellaJson({ source: 'boe', terms: '' }) pero exclúyela del multiplicador. Exige candidatas.length <= Math.min(5, 3 * utiles) incluso si hay cero útiles. Cuenta repeticiones de huellas no vacías. Prueba en ambos brazos una vacía sola con cero y una candidata, vacía más útil con tres y cuatro, y dos útiles incluso repetidas con cinco y seis. No supongas que una huella opaca acredita resultados. Conserva controles de unicidad, preferencias, selección y fechas.

En validarBase y clasificarArticulo usa src/pipeline/select.ts:41-58. Debe existir al menos una ruta común posible para todas las bolsas base de la traza antes de preferencias. Por número todas son subsecuencias estrictas de sus respectivas copias, incluso con términos y sin versión. Por puntuación se requieren conTerminos, versión presente para cada miembro y texto potencialmente puntuable. No equipares inelegibilidad a ausencia de texto. No deduzcas puntuaciones de hashes. Textos idénticos necesariamente empatan en puntuación. Entre dos apariciones del mismo texto todos los puestos intermedios empatan también, así que los ordinales de copia deben crecer en todo ese intervalo. Un texto distinto puede intercalarse si empata. No exijas contigüidad de la huella ni orden global de copia en esta ruta. Comprueba intervalos solapados. Si comparas varias normas del mismo plan, respeta también que una misma huella tiene la misma puntuación, sin comparar ordinales entre normas. Rechaza ciclos de desigualdades que exijan simultáneamente puntuación estrictamente mayor e igual o menor. Sin inventar plan, pregunta, texto ni copia ausentes.

## Comprobación previa

Repetí en memoria con node -r tsx/cjs y typescript.transpileModule la fuente del diff y la sonda de la segunda devolución, rc 1 ante aceptación. En control() de sondaQB17.ts tras las tres regresiones anteriores, invierte el orden de copia de B a 2,1,3 y deja el segundo miembro sin versión e inelegible. Después ensaya solo cambiar elegibilidad con la misma huella y por último solo invertir con textos iguales. QB aceptó respectivamente no_elegible, no_elegible y sin_plaza. Deben invalidar antes del recuento.

## Archivos que puedes tocar

- eval/cribado-articulo.ts
- tests/eval/cribado-articulo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Reproduce los tres casos nuevos en control y articulo. Positivos con número y términos presentes sin versión en orden base, empate intercalado estable, distinta puntuación con inversión posible y varias normas. Negativos con inversión interior de empate, bolsas que por separado admiten rutas incompatibles, y elegibilidad divergente sin selección. Revisa en especial el positivo de QB:108-116.

Conserva las pruebas anteriores. Además del control de la sonda prueba la variante articulo de Q:331-339. Una búsqueda admite tres y rechaza cuatro y cinco. Dos admiten cinco y rechazan seis, con bolsas, preferencias y copias consistentes. Prueba firma y preambulo en ambos brazos, fuera de selección y sin plazas, en copia sola como positivo y un id de nombre parecido admisible. Cubre inversión solo de inelegibles, subsecuencia con huecos y reinicio por norma, orden distinto con términos y sin términos, y última bolsa vacía. Mantén controles válidos independientes que distingan los tres rechazos.

Monta con dobles un control íntegro con siete seleccionados de la primera norma y tres elegibles de la segunda. Con oro solo en el segundo de esos tres debe salir sin_plaza, rango 2, plazas 1 y recuperable. Con dos exigidos en esa norma deja de serlo. Cambia el orden de entrada y luego preferencias por separado. Prueba los cinco grupos, no elegible intercalado, fecha sin plan, traza imposible, huecos, repetidos, noveno indebido y discordancia individual en los ocho campos de cada selección incluyendo las ajenas al oro.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/cribado-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/cribado-articulo.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.
