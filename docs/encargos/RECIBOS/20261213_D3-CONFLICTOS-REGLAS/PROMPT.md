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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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

# D3-CONFLICTOS-REGLAS · Detectar posibles coincidencias de partes, grupos y representantes

Complejidad: media (reglas de coincidencia puras y batería sintética de abstención)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Separación de D3-CLIENTES solicitada por coordinación el 13/12/2026. Va antes de la persistencia. Plan 6 `docs/superpowers/plans/2026-12-13-despacho.md:13-29,67-71`, sin spec propia, `docs/empresa/plan-de-empresa.md:166`, D7, D27 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md` y `docs/conocimiento/paginas/despacho-normas.md:20-21`. `rg -ni 'coincidencia|conflictos de intereses' docs/empresa/fuentes/2026-12-13-verificacion-d0.md` remite a EGAE arts. 21, 22 y 51. `pjm search "conflictos"` devuelve #0036.
- `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:171-204,243-244` exige advertencias al abogado y decisión humana. La regla de dos términos, las formas sociales excluidas y la batería proceden de la revisión del coordinador de D3-CLIENTES del 13/12, sin valor de umbral legal. `web/lib/expedientes/contrato.ts:120-127` da cinco papeles y `web/lib/clientes/contrato.ts:10-16` limita el nombre. `web/lib/clientes/registro.ts:172` retira la ficha. La conservación de antecedentes se resolverá en D3-ANTECEDENTES.
- PENDIENTE DEL COORDINADOR: resolver #0036 y delimitar datos de la futura integración. PENDIENTE DEL PROPIETARIO: completar fuentes deontológicas y revisar base jurídica y conservación antes de usar datos reales. Este módulo solo trabaja con entradas en memoria que ya debe haber autorizado su llamador.

## Lo que hay que hacer

1. Empieza por `web/pruebas/clientes-conflictos.test.ts` contra el módulo ausente. En `web/lib/clientes/conflictos.ts` exporta `interviniente` con zod estricto y `type Interviniente = z.infer<typeof interviniente>`. Campos obligatorios `{papel:'cliente'|'contrario'|'representante'|'procurador'|'perito'|'otro',nombre:string,documento:string|null,grupo:string|null}`. Usa para cada valor textual no nulo las restricciones de `datosCliente.shape.nombre`, incluida la cota 120. Documento es un identificador de identidad. Rechaza valores presentes que se queden sin contenido al normalizar.
2. Correspondencia con `web/lib/expedientes/contrato.ts:120`. Conserva sin traducción cliente, contrario, procurador, perito y otro. Solo la declaración expresa aporta representante. Una ficha de cliente se tratará como cliente. Los datos no recogidos por la ficha se representan con null, nunca se deducen de nombres. Sociedades del mismo grupo y representantes solo se detectan si la consulta los declara.
3. Exporta `compararIntervinientes(consulta:Interviniente, antecedentes:readonly Interviniente[]):Aviso`. Valida entrada y antecedentes antes de comparar. No los modifiques. Para nombre y grupo aplica NFKD, minúsculas españolas, elimina marcas combinantes, separa por secuencias ajenas a letras y dígitos, descarta vacíos y términos completos SL, SA y SLU sin distinguir mayúsculas. Usa conjuntos, sin contar términos repetidos. Coincide el nombre si los conjuntos no vacíos son idénticos o si el menor está incluido en el mayor con al menos dos términos distintos. No basta compartir dos si ninguno contiene al otro. Para grupo exige ambos declarados y conjuntos no vacíos idénticos. Compara documento en mayúsculas y sin separadores, conservando ceros, solo si ambos existen. Quita únicamente espacios, guiones, puntos y barras mediante `.replace(/[\s.\-/]/g, '')`.
4. Devuelve `type Aviso = Readonly<{estado:'posible_coincidencia'|'revision_necesaria',revision_necesaria:true,motivos:readonly ('documento'|'nombre'|'grupo'|'representante')[]}>`. Una coincidencia de documento, nombre o grupo basta para `posible_coincidencia`. Un documento distinto nunca descarta homonimia. Si la consulta tiene `papel: 'representante'` y coincide por documento, nombre o grupo con un antecedente, los motivos incluyen esa coincidencia más `representante`, en el orden `documento, nombre, grupo, representante`. Si el representante es el antecedente y no la consulta, el motivo es normal, sin `representante`. Sin coincidencia devuelve estado `revision_necesaria` y motivos vacíos. Conserva siempre `revision_necesaria:true`, incluso en los positivos. Motivos únicos en el orden indicado, sin ids, nombres, asuntos ni conteos. No afirmes «sin conflicto» ni emitas una decisión por el profesional.

## Comprobación previa

- En `98fefc1` ejecuté `rg -n 'compararIntervinientes|posible_coincidencia' web/lib/clientes` y obtuve rc 1. La primera prueba debe requerir el comparador ausente. Sin operaciones con datos personales ni base de datos.

## Archivos que puedes tocar

`web/lib/clientes/conflictos.ts`, `web/pruebas/clientes-conflictos.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Usa tablas de positivos y negativos no vacías y comprueba su longitud antes de recorrerlas. Cada negativo exige `toEqual({estado: 'revision_necesaria', revision_necesaria: true, motivos: []})`. Cada positivo exige `estado === 'posible_coincidencia'`, revisión obligatoria y el array completo y exacto de motivos. Caso mixto con consulta de cliente «Prado Sol» sin grupo ni documento contra «Luna Mar», «Sol Prado» y «Vega Norte», solo coincide el segundo y exige `['nombre']`. La misma consulta como representante exige `['nombre','representante']`. Si solo «Sol Prado» es representante, exige `['nombre']`. Prueba también el positivo con los cuatro motivos simultáneos en orden.
- Casos sintéticos positivos con `posible_coincidencia` y `revision_necesaria:true`. Homónimo con documentos distintos, «Ángela Prado» frente a «Prado Angela», «Ana Sol» frente a «Ana Sol Mar», documento idéntico con separadores, caja o nombre distintos, dos sociedades diferentes con igual grupo declarado, representante declarado que coincide con contrario. Comprueba los seis papeles, motivos y orden, repetición de términos, SL, SA y SLU como términos completos y estabilidad al reordenar antecedentes.
- Sin positivos automáticos ante un solo término común en nombres diferentes, dos comunes sin inclusión, documento ausente, grupo no declarado, otro papel no declarado como representante y antecedentes vacíos. Exige revisión también en estos casos. Prueba vacíos normalizados, controles, claves extra, papel desconocido, límite de 120 y exceso, y que el resultado no contiene datos de prueba.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts`, `pnpm -C web typecheck`, `pnpm -C web lint` y `pnpm -C web mutar --mutate 'lib/clientes/conflictos.ts'`.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación por fuente (regla 8g), el 100 % de los positivos da `posible_coincidencia` y el 100 % de los negativos da `revision_necesaria` con motivos vacíos (criterio de coordinación para la batería del Plan 6, líneas 69-71). RESULTADO identifica los límites de cobertura y declara el origen sintético de los casos. Sin consultas de base, interfaz, red, cambios de controles ni rutas distintas de las permitidas.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
