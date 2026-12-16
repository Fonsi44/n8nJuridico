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

# F4-DIAGNOSTICOD · Conciliar cada causa publicada con independencia de los demás campos

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación 212120 del 16/12 para #0009. D34 tras devoluciones A-C. Coordinación facilita el acumulado docs/encargos/RECIBOS/20261216_F4-DIAGNOSTICOC/codex.diff del principal (SHA256 7434b554ab1e005b7900fddb41230d5ccb153f2ca00d9d552fc5630373c18048), REVISION.md o D32, diagRegla.cjs, diagKind.cjs e informes de C de tmp_codex/salidas/mesa16. Comprueba identidad y compatibilidad con la base. Insumos en tmp_codex/antecedente-C. Aplica el acumulado solo en las cuatro rutas autorizadas. Respecto a C cambia exclusivamente eval/run.ts y tests/eval/run.test.ts. Mantén idénticos byte a byte el analizador y su suite. Sin relanzar C.

Lee docs/DECISIONES.md (D3, D32–34), docs/conocimiento/paginas/trampas-encargos.md y metodo-evaluacion.md del mismo directorio. Lee docs/encargos/RECIBOS/20261211_T38-VERIFICADOR-INVALIDO/RESULTADO.md y las revisiones de 20261214_F4-VERIFICADOR, 20261214_F4-VERIFICADORB y 20261216_F4-VERIFICADORC en ese directorio de recibos. La nueva terna se detuvo en R1 con la misma categoría técnica. Se desconoce la causa. Mantén íntegra la generación y recepción de C.

Regla general D34 tras A y B. Clasifica durante la primera validación ya existente. #0143 impide exponer nombres privados de errores, #0144 impide reemplazar la primera observación y #0145 impide releer then. Sin observadores externos, cambios de promesas, callbacks de diagnóstico, envoltorios, reintentos nuevos ni cambios de gasto.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Regla general D34 acordada antes de D. En cada archivo la suma de json_ilegible, esquema_invalido e indeterminado debe coincidir con el número de elementos de respuestas con causaTecnica propia publicada que contenga sitio y clase propios exactamente iguales a verificador_invalido y salida_invalida. Una contribución por pareja. Ninguna otra condición sobre kind, reason, etapa, juicio, acierto, resumen, id o campos adyacentes.

1. En eval/run.ts de C, proyectarCausas (:676-695), sustituye la selección por kind de :679. Omite solo detalle inexistente o sin propiedad propia causaTecnica. Usa estrechamiento seguro de TypeScript, por ejemplo una guarda de presencia propia con predicado hacia la intersección del detalle con { causaTecnica?: unknown }. Sin any, aserciones ciegas ni dependencia de kind. No agregues el campo a respuestas normales ni consultes la causa del objeto del llamante. Mantén la proyección única del miembro con la clave correcta de toJSON después del juez y del resumen. Usa el mismo valor plano para contar y publicar. Conserva omisión, null, errores de archivo y categoría indeterminado sin observación válida.

2. No normalices kind ni cambies el contrato de respuestas. Conserva las correcciones de C, orden histórico de kind, reason, message, causaTecnica, tried y candidates, una lectura de causa para el detalle, resumen tolerante a null y decisión previa de fuente. Mantén aislados los intentos y réplicas, datos anteriores, huella, parada, archivo pendiente y definitivo, sin serializar dos veces el informe. Sin cambios de juez, prompts, promesas, proveedor, configuración, gasto, capturas, metadatos ni registros de errores ajenos. Sin mediciones, fuentes externas ni informes reales.

## Comprobación previa

Repetí en C tmp_codex/salidas/mesa16/diagRegla.cjs con node --require tsx/cjs por entrada estándar ajustando solo rutas de importación y directorio temporal. Caso sintético casoMuestra(0), sha256 sellado. Un getter de kind devuelve abstention salvo en su tercera lectura, donde da abstention, answer o undefined. Dos etapas (busqueda y ordinaria), tres variantes de kind y cinco formas de causa (pareja directa, pareja por toJSON, null, clase distinta y omitida). En 8 de 30 archivos C cuenta cero donde hay una pareja. Corresponden a las dos etapas por dos valores de kind distintos de abstention por dos formas positivas. Solo dobles. No se ha observado en tráfico real.

## Archivos que puedes tocar

- src/pipeline/verificador.ts
- tests/pipeline/verificador.test.ts
- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD en tests/eval/run.test.ts. Integra la matriz de 30 combinaciones en una prueba parametrizada compacta sin depender de archivos de la mesa. Para cada archivo reabierto calcula el esperado recorriendo respuestas y cotejando campos propios y literales con código independiente, sin llamar a helpers de producción. Comprueba que se ejercitan las variantes de kind y presencia real de la pareja para impedir un verde por omisión de la causa o cambio del orden. Espera indeterminado 1 para cada positivo sin observación y los tres ceros para negativos. Repite diagRegla.cjs con las rutas efímeras autorizadas y exige 0 de 30 discrepancias. Conserva todas las pruebas de A-C, incluidas las dos correcciones de C, la referencia histórica independiente, lecturas únicas, publicación de lote e intentos solapados.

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

Escribe RESULTADO provisional antes de mutar y actualízalo al terminar cada tramo. Para eval/run.ts divide desde el principio en tramos contiguos que quepan en el límite por orden, desde la línea 1 hasta la última de D incluida, sustituyendo el argumento de --mutate por "eval/run.ts:INICIO-FIN" con límites reales. Si un tramo no termina, subdivídelo y acredita la cobertura completa. Para src/pipeline/verificador.ts cabe cotejar resultados de C solo con identidad de fuente probada, suite idéntica e inventario acreditado. Si falta evidencia repite el focal de mutación. Registra huellas, líneas, rc y tiempos. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, incluidos los tiempos agotados de Vitest contabilizados como Killed en Stryker, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura por fuente, conciliación por réplica y compatibilidad. Documenta que los contadores no prueban truncamiento, causa histórica ni impacto en calidad.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
