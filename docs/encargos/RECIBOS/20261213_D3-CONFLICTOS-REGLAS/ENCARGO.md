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
