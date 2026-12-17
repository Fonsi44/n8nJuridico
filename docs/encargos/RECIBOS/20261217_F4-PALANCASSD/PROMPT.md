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

# F4-PALANCASSD · Medir el saldo y las pérdidas por identidad en los pares de búsqueda

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación acumulativa tras tercer NO, 17/12 04:31:39. Coordinación facilita desde el principal docs/encargos/RECIBOS/20261217_F4-PALANCASSC/codex.diff SHA256 ce7364353df0d6bb2f650ac3a6c52f16f89e8a263b855b4c1fe8c862ecf26eae, tmp_codex/salidas/mesa16/F4-PALANCASSC.d32.md, sondaSC17.sh, sondaSB17.ts y tmp_codex/mesa/coordinador/regla-qs17.md ampliada. SC terminó rc 143 sin RESULTADO.md. Verifica identidad y compatibilidad y recupera solo los dos archivos permitidos del diff. Conserva todo el acumulado y sus regresiones, completa las verificaciones y entrega tu propio RESULTADO.md. No importes las entregas paralelas.

F4-PALANCAS, plan 5 fase 4. Solo desarrollo sintético tras fin de la pausa y comprobación a listo por coordinación. Exige versión 4 sellada de docs/evidencia/2026-12-14-cribado-articulo.md antes de trabajar. Sus apartados Universo, Paso cero, Comparación y Gasto fijan orden, cifras, denominadores y parada. Lee también docs/evidencia/2026-12-16-medicion-diagnostica.md, docs/DECISIONES.md (D3, D32, D33), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Antecedentes #0180, eval/articulo.ts, eval/par-articulo.ts y eval/plan-congelado.ts. No ejecutes ensayos, no modifiques el juez, verificador, planificación ni búsqueda. Sin CLI de gasto, conexiones a servicios, bases reales, copias reales ni proveedores reales. Solo dobles inventados.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Conserva eval/balance-articulo.ts con NUEVO-PORQUE: y su prueba tests/eval/balance-articulo.test.ts. Valida las entradas en el límite de confianza. Ante datos incoherentes, invalida sin conclusión ni sustitución de casos. No registres texto, preguntas, términos, planes ni salidas crudas.

1. Exporta balanceArticulo({ casos, pares }) puro. casos es la secuencia completa de EvalCase de eval/schema.ts. pares son { id, oro, control, articulo } en el mismo orden, con oro VersionPrevia[] verificado y deduplicado y los dos brazos TrazaArticulo de eval/par-articulo.ts. Opera después del cotejo externo con copia y eventos. No importa módulos nuevos de otros encargos. Valida 105 casos distintos, 105 pares únicos alineados, sin huecos ni extras y el reparto exacto de v4. Aparta primero los cinco canarios incluso si también son negativos, después los 25 SIN_RESPUESTA o DEROGADO. Exige oro no vacío en cada uno de los 75 restantes y vacío en los apartados. Exige en ambos brazos etapa busqueda, ocho plazas y fecha del caso en todas las bolsas y selecciones, también en oro. Llama a comprobarParArticulo para cada par, incluso excluidos. Ante incoherencia invalida sin devolver balance favorable ni parcial.
2. Compara identidad por los ocho campos tipados de src/pipeline/contrato.ts:21-32 con tupla fija, asociada al caso. Rechaza duplicado de oro dentro del caso, no entre casos. Una versión discordante de un mismo bloque no cuenta como ausencia ordinaria. Para cada brazo devuelve completos, parciales (alguno sin todos), sinAcierto, conAlguna, conTodasLasNormas y de esos incompletos, todos como listas de id sin repetir. Candidatas visitadas se obtienen de candidatas, no de seleccion. Clasifica cada identidad exigida en recuperadas, perdidas, conservadas o ausentes mediante dos conjuntos. Publica { id, version } sin pasajes. Separa cambios de selección y desenlace por id de canarios y negativos sin incluirlos en ganancias.
3. Devuelve además ganancias y perdidasCasos por id, saldo de completos, gananciasConNormas (incompleto con todas las normas candidatas en control a completo), y pasa booleano. Exige simultáneamente saldo > 0, gananciasConNormas no vacío y cero referencias acertadas que desaparecen, aunque fueran de un parcial y aunque haya aumento neto. Sin dictamen jurídico. Una selección no vigente se trata antes de esta función por el cotejo externo. No mezcles un par inválido con un resultado válido desfavorable.

4. En validarPar de S vincula ambos brazos al caso en las 105 posiciones, incluidos canarios y negativos. Recalcula con huellaJson de eval/articulo.ts exactamente como crearBrazoArticulo en eval/par-articulo.ts:82, usando { question: c.pregunta, history: (c.historial ?? []).map(({ role, content }) => ({ role, content })) }. Compara con huellaEntrada de cada brazo. Sin trim, truncado, normalización, fecha ni campos extra. No exijas huellas distintas para preguntas e historiales iguales.
5. Para cada ordinario exige igualdad en ambos sentidos entre los conjuntos de tuplas [norma_id, version_fecha_vigencia] de citas_esperadas y [normaId, fechaVigencia] del oro. Sin colisiones de concatenación ni comparación de columnas separadas. Un bloque puede respaldar varias citas y varios bloques compartir tupla. No puede haber más identidades de oro que citas en una misma tupla. Conserva la unicidad por identidad completa. Nunca equipares articulo con blockId ni normaId con idNorma. Excluidos con oro vacío mantienen su regla aunque tengan citas sintéticas. Estos controles necesarios no sustituyen a R, que coteja rúbrica, fragmento y versión completa contra la copia. Ante discrepancia lanza ErrorOrdenArticulo sin datos privados y sin saldo, ni siquiera desfavorable.

Regla de segunda devolución. Antes de calcular nada valida simultáneamente todas las condiciones necesarias del productor observables en esta entrada, para ambos brazos, incluidos excluidos, sin plaza, inelegibles y oro no visitado. Ante contradicción invalida técnicamente sin datos privados. No corrijas entradas ni cambies firmas, v4 o denominadores. Una sola ficha por norma en cada caso, también entre bloques distintos del oro. Contrasta marcaFicha, fechas, versión y demás campos comunes entre todas las representaciones presentes. Con la misma norma, fecha y huella de texto de versión presente exige la misma elegibilidad, incluso entre bloques distintos. Ver src/core/vigencia.ts:27-50 y src/pipeline/run.ts:209-210,236-241. No equipares versiones ausentes por el mero null ni generalices entre normas. Ninguna bolsa puede contener firma ni preambulo. Para el límite de candidatas cuenta solo búsquedas potencialmente útiles. Según src/domain/types.ts, src/pipeline/run.ts:148-158 y eval/par-articulo.ts:93, conserva en la traza cada huellaJson({ source: 'boe', terms: '' }) pero exclúyela del multiplicador. Exige candidatas.length <= Math.min(5, 3 * utiles) incluso si hay cero útiles. Cuenta repeticiones de huellas no vacías. Prueba en ambos brazos una vacía sola con cero y una candidata, vacía más útil con tres y cuatro, y dos útiles incluso repetidas con cinco y seis. No supongas que una huella opaca acredita resultados. Conserva controles de unicidad, preferencias, selección y fechas.

En comprobarOro, contrastarBloque y validarPar de SB aplica la regla incluso antes de la salida por norma ausente de las bolsas. Una segunda versión de otro bloque de la misma norma con otra marcaFicha invalida aunque ambas citas encajen. En las 105 posiciones comprueba los dos sentidos del vínculo oro y citas y ambas trazas completas antes de saldo o pérdidas. Contrasta la base y sus preferencias y selección según eval/par-articulo.ts y src/pipeline/run.ts. No atribuyas a la variante la obligación de conservar el orden final de control. Sin ordinales de copia no inventes la ruta ni el orden. El cotejo que requiere copia o plan queda para R y el ensamblaje.

Comprueba en cada brazo la posibilidad de la secuencia completa de búsquedas hasta el corte según src/pipeline/run.ts:80-81,132-136,148-174. Al alcanzar cinco candidatas o agotar maxEvidence con evidencias, la última búsqueda registrada ha de poder aportar la candidata que causa el corte. Rechaza una huella de búsqueda vacía final en cualquiera de esos supuestos aunque el agregado tenga capacidad suficiente. Conserva los controles de capacidad por intento y ausencia de candidatas posteriores al límite de evidencias. No equipares desenlace corte a límite agotado. Una búsqueda vacía anterior a otra útil puede ser legítima, igual que una vacía final sin límite agotado. No deduzcas cuántos resultados dio una búsqueda opaca.

### Anexo común de 17/12 04:31:39

Antes de atribuir pérdida o acierto verifica también que la secuencia completa de cada brazo admite alguna partición en hasta cinco consultas de src/pipeline/plan.ts:19-23. Según src/pipeline/run.ts:104-115,132-158 cada consulta observada aporta un prefijo de uno a seis intentos, treinta en total como máximo. Respeta las salidas sin búsqueda ya admitidas. La huella vacía termina la consulta. Relajaciones que quitan la última frase y que dejan solo título acortan estrictamente la concatenación cuando se aplican. Al mover al texto hasta tres palabras de título se conserva exactamente la concatenación, por tanto la huella de solo título y los pasos movidos coinciden. En particular seis pasos requieren dos prefijos más largos distintos y luego cuatro huellas iguales no vacías. No des por válido cualquier grupo de seis. Si hay pasos movidos, los anteriores de esa consulta no pudieron tener resultados por la guardia conResultados. No uses su capacidad para justificar candidatas. Conserva la última búsqueda útil al agotar límite.

Considera repartos alternativos, sin imponer separación voraz ni recuperar términos de huellas opacas. Basta recorrer prefijos acotados y estados posibles de consultas y candidatas. Si hay plan disponible coteja los pasos reales. No añadas dependencias de encargos paralelos ni alteres la interfaz. Sonda de coordinación sondaSC17.sh reproducida en SC con 31 búsquedas de c6 y con vacía tras ocho evidencias en c0. Ambos dieron saldo 1 y pasa true. Aplica la regla a esta entrada pública.

En ambos brazos prueba 31 intentos, 30 realizables con cinco secuencias de seis generadas según relajaciones sin resultados antes de mover, 30 incompatibles, seis vacías frente a cinco, tramos con y sin movimientos, repeticiones entre consultas y secuencia que necesita otro reparto. Incluye positivos ordinarios y negativos sin incidencia en el saldo. No modifiques el productor.

## Comprobación previa

Repetí sondaSC17.sh con el diff SC y observé las dos aceptaciones indebidas indicadas arriba. Además reproduje en memoria con cinco candidatas y bolsas vacías en c6 saldo +1 tanto para [util, util, vacia] como [vacia, util, util]. Solo la segunda es admisible. Exige invalidación antes del saldo, incluso con un solo brazo imposible.

## Archivos que puedes tocar

- eval/balance-articulo.ts
- tests/eval/balance-articulo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Añade los dos casos de la sonda y el par de cinco candidatas, cruzando límites de candidatas y evidencias con búsqueda vacía anterior o posterior y sin agotar.

Reproduce las dos aceptaciones indebidas, incluso con norma no visitada, y controles con marca común, tres candidatas en una búsqueda y cinco en dos. Prueba cuatro en una, seis en dos, firma y preambulo, contradicción de elegibilidad con la misma huella, metadatos de ficha y selección divergentes en cada brazo, incluido excluido sin impacto en el saldo.

Conserva las pruebas anteriores. Añade ambos rojos exactos. Con historial no vacío prueba alteraciones de role, content, orden, primer turno anterior a los seis últimos, pregunta y espacios, también en excluidos. Ausente y [] equivalen. Prueba falta y exceso de tuplas, vigencia equivocada, fechas cruzadas entre normas, exceso de identidades para una cita, citas repetidas para un bloque, bloques distintos con misma tupla y suficientes citas, artículo distinto del id interno y canario con cita futura. Comprueba que ni se alteran entradas ni se imprimen datos privados.

Mantén el contrato de S. Crea 105 casos sintéticos con pares íntegros, sin simular comprobarParArticulo. Contrasta ganancia limpia con la misma ganancia más pérdida de una referencia de un parcial que sigue parcial, empate, pérdida de completo y referencia compartida entre casos. Prueba que toda ganancia legítima de completo ya tenía sus normas candidatas, sin fabricar pares imposibles para saltarse esa invariante. Prueba controles de orden, duplicado, reparto, canario negativo, candidato ausente, exclusiones, fecha y versión alteradas, consulta y selección manipuladas en el último excluido. Verifica las cuatro listas y conservación de totales.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/balance-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/balance-articulo.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.
