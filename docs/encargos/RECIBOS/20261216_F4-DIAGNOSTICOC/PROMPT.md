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

# F4-DIAGNOSTICOC · Conservar el orden del detalle y admitir causas nulas en el resumen

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación 210019 de 16/12 para #0009. D34 tras dos devoluciones. Coordinación facilita el acumulado docs/encargos/RECIBOS/20261216_F4-DIAGNOSTICOB/codex.diff del principal (SHA256 7ae03bd657c351acf32820cc102cab3f043abfd72ba75e1c2833da8a9e9cae7d), REVISION.md o D32, oráculos e informes de B de tmp_codex/salidas/mesa16. Comprueba identidad y compatibilidad con la base. Los insumos están copiados en tmp_codex/antecedente-B. Aplica el acumulado solo en las cuatro rutas autorizadas. Respecto a B cambia exclusivamente eval/run.ts y tests/eval/run.test.ts. Mantén idénticos byte a byte el analizador y su suite. Sin relanzar B.

Lee docs/DECISIONES.md (D3, D32–34), docs/conocimiento/paginas/trampas-encargos.md y metodo-evaluacion.md del mismo directorio. Lee docs/encargos/RECIBOS/20261211_T38-VERIFICADOR-INVALIDO/RESULTADO.md y las revisiones de 20261214_F4-VERIFICADOR, 20261214_F4-VERIFICADORB y 20261216_F4-VERIFICADORC en ese directorio de recibos. La nueva terna se detuvo en R1 con la misma categoría técnica. Se desconoce la causa. Mantén íntegra la generación y recepción de C.

Regla general D34 tras A y B. Clasifica durante la primera validación ya existente. #0143 impide exponer nombres privados de errores, #0144 impide reemplazar la primera observación y #0145 impide releer then. Sin observadores externos, cambios de promesas, callbacks de diagnóstico, envoltorios, reintentos nuevos ni cambios de gasto.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Regla general D34 acordada antes de C. El diagnóstico observa la proyección publicada después de las decisiones. En cada etapa y tipo de respuesta conserva orden y valores de las lecturas históricas de los demás campos. Los consumidores deben aceptar todas las formas publicables de la causa sin introducir excepciones.

1. En eval/run.ts:445-455 de B conserva la discriminación de kind. En la rama de abstención materializa primero caseId, kind, reason y text leyendo en su orden histórico respuesta.kind, respuesta.reason y respuesta.message. Solo entonces lee respuesta.causaTecnica exactamente una vez para el detalle. Omite undefined y conserva null explícito. Después proyecta tried y candidates en ese orden. No adelantes lecturas mediante desestructuración, no copies la respuesta completa ni invoques getters ajenos. No cambies la rama de respuesta normal, el juez ni las consultas independientes ya existentes de fuente y veredicto.

2. En resumirBusqueda (:739-750) protege el acceso a sitio y el operador in cuando falte la causa o sea null. Conserva los valores de tecnicas, erroresTecnicos, peticionesGrandesRechazadas y las fronteras de entrada. Revisa los demás consumidores sin añadir lecturas. El resumen usa los datos previos a la proyección. No invoques toJSON para decidir el resumen. Conserva el orden de resumirReplica y proyectarCausas (:833). Una causa ausente o null, directa o proyectada, nunca suma al diagnóstico. Si toJSON devuelve null publica null. Si omite el miembro, respeta la omisión. Mantén una única proyección estable en el límite de publicación y conciliación exacta solo con parejas propias publicadas de verificador_invalido y salida_invalida.

3. Mantén todo B, incluidos contadores cerrados por réplica, intentos aislados, históricos, publicación y errores de archivo. Sin cambios de contrato público, juez, configuración, prompts, promesas, proveedor, gasto o metadatos. Sin captura de salidas del modelo ni datos de errores en registros. Sin mediciones, fuentes externas ni informes reales.

## Comprobación previa

Repetí en principal y B tmp_codex/salidas/mesa16/diagNull.cjs y diagOrden.cjs mediante node --require tsx/cjs por entrada estándar ajustando únicamente rutas de importación y directorio temporal. Caso sintético casoMuestra(0), sha256 sellado, sin red.

- P2. etapa busqueda con abstención llm_no_disponible y causaTecnica null. Base completa y omite el miembro. B lanza TypeError al leer sitio de null en :742. C debe completar, preservar resumen y publicar el null explícito requerido.
- P3. Abstención auditoria. El getter de message devuelve original antes de leer causaTecnica y nuevo después. El getter de causa incrementa n y devuelve undefined. En ambas ejecuciones n termina en 1. La base publica original, B publica nuevo. C debe publicar original. Comparar solo el número de lecturas no detecta el fallo.

## Archivos que puedes tocar

- src/pipeline/verificador.ts
- tests/pipeline/verificador.test.ts
- eval/run.ts
- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD en tests/eval/run.test.ts. Reproduce los dos rojos. Cruza ejecución ordinaria y etapa busqueda con propiedad ausente, undefined, null directo y null por toJSON. Verifica archivo reabierto, resumen, juicio cuando corresponda y cero diagnóstico. Control de corte de búsqueda con entradaEstimada en el límite y por encima, causa válida con estadoHttp null y par publicado que sí cuenta. Distingue el valor usado por resumen del publicado mediante toJSON. Comprueba el orden en describirRespuesta con getters observables para kind, reason, message, causaTecnica, tried y candidates, además del caso extremo a extremo. Prueba que una respuesta normal no toca la causa. Mantén todos los controles de B, incluidos referencia histórica independiente, lecturas únicas, pruebas de lote y aislamiento.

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

Escribe RESULTADO provisional antes de mutar y actualízalo al terminar cada tramo. Para eval/run.ts divide desde el principio en tramos contiguos que quepan en el límite por orden, desde la línea 1 hasta la última de C incluida, sustituyendo el argumento de --mutate por "eval/run.ts:INICIO-FIN" con límites reales. Si un tramo no termina, subdivídelo y acredita la cobertura completa. Para src/pipeline/verificador.ts cabe cotejar resultados de B solo con identidad de fuente probada, suite idéntica e inventario acreditado. Si falta evidencia repite el focal de mutación. Registra huellas, líneas, rc y tiempos. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, incluidos los tiempos agotados de Vitest contabilizados como Killed en Stryker, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, cobertura por fuente, conciliación por réplica y compatibilidad. Documenta que los contadores no prueban truncamiento, causa histórica ni impacto en calidad.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.
