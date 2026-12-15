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

# F0-REFERENCIAS · Validar referencias privadas sobre la copia congelada
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion
## Antecedentes
F0-BATERIAS. Condición de vigencia independiente de la sección 3 de tmp_codex/mesa/respuestas/20261215-012103-bloque-condiciones.md, corregida en 825a3b3. Lee docs/evidencia/2026-12-15-baterias-recuperacion.md, el protocolo de baterías y D30. Solo instrumento de desarrollo con datos inventados.
## Lo que hay que hacer
1. Define dos registros estrictos versionados. Expón `leerEntradaPublica(raw: unknown): EntradaPublica`, `validarReferencia(entrada: EntradaPublica, raw: unknown, copia: LectorCopia): Promise<ReferenciaValidada>` y `validarLote(entradas: readonly unknown[], referencias: readonly unknown[], copia: LectorCopia): Promise<ReferenciaValidada[]>`. El lote es en memoria y acepta solo un contexto de desarrollo atestiguado por el lector. Rechaza cualquier cruce de ámbito antes de resolver soportes. Comprueba correspondencia uno a uno por id opaco, fecha de consulta coincidente, ids duplicados en cualquiera de las listas, faltantes, sobrantes, cruces y mezcla de instantáneas entre referencias o contra lo que devuelve el lector. Valida antes de devolver resultados y conserva el orden público. La entrada pública contiene id, versión, pregunta, fecha de consulta e historial opcional de hasta seis turnos de hasta 2000 caracteres por mensaje. La referencia privada conserva hechos, fecha del hecho cuando sea determinante y pasajes ordenados. Conserva el lector y los consumidores 1.0, con controles de lectura sintética y rechazos cruzados de formato.
2. El lector inyectado devuelve por clave exacta de norma y bloque, en la copia congelada, todas las redacciones y sus datos documentados sin resolver fecha ni consultar el índice. Reconstruye localmente los intervalos con publicación, entrada en vigor, sustitución y fin de efectos. Comprueba la disposición y el efecto documentados de modificaciones, derogaciones, excepciones y transitorias aplicables. Exige una única redacción para el hecho, inicio incluido y fin excluido. Si faltan datos determinantes, se solapan efectos o una transición exige interpretación no resuelta, descarta el soporte. Evita versionEnFecha, resolveVigencia, selectBlocks y cualquier selector del producto. El lector puede entregar datos estructurados verificables, sin interpretación automática de redacción libre ni acceso a datos reales.
3. Separa la decisión de responder del valor tipado según los apartados 2 a 4 del protocolo. Para sí/no exige polaridad, para plazo cantidad, unidad y cómputo, para cifra decimal exacto y unidad, para fecha día ISO y función jurídica, para artículo norma, número y apartado aplicable, y para vigencia estado, fecha, disposición y efecto. Para premisa falsa verifica la rectificación del único dato desde el original. En una aclaración exige dos valores compatibles con los mismos turnos y hechos conocidos, ejecuta la misma regla cerrada y revisada de la disposición para ambos y comprueba que consume el dato ausente y obtiene conclusiones tipadas distintas. Solo cambia el dato y sus consecuencias, incluida la redacción si falta la fecha del hecho. Distingue la fecha del hecho de la de consulta. Si falta regla revisada, el soporte queda excluido. Fuera de inventario lleva prueba de inventario y lista vacía. El canario conserva condición imposible y, junto a fuera de inventario, queda sin evidencia de oráculo.
4. Coteja norma, bloque, rúbrica, disposición, fechas, huella UTF-8 y párrafo de la redacción elegida. Numera desde 1 todas las líneas LF, incluso vacías, y excluye como soporte vacías, filas tabuladas y cabeceras o filas reconocibles de tabla. Coteja los intervalos absolutos de párrafo y cita en bytes UTF-8, estrictos y con fin excluido. Exige literal único en la redacción y un registro por pasaje necesario. Rechaza duplicados.
5. Con fixtures inventadas prueba lotes con duplicados, cruces y mezcla de instantáneas, así como los límites del historial. Cubre dos redacciones desordenadas en víspera y día del cambio, y una aclaración con fecha de consulta fija y dos fechas del hecho que cambian la redacción y el resultado. Incluye sustitución, derogación, excepción, transitoria, solapamiento, huella alterada, texto multibyte cortado a mitad, línea vacía, tabla y literal repetido. Una redacción histórica observada por un buscador simulado deja intacta la referencia validada. Cambiar datos privados por centinelas, manteniendo las claves fuente, deja intacta la entrada pública y los argumentos del lector. Los errores exponen causas seguras. El grado y la prueba de no filtración en las llamadas del pipeline quedan para la tarjeta de recuperación dependiente.
## Comprobación previa
El esquema 1.0 mezcla pregunta y oro y carece de ordinal e intervalos. La nueva interfaz permite cotejar ambas representaciones de manera separada. Sin acceso a baterías, casos existentes, reservas ni bases compartidas. La ciega se limita a capacidad de soporte del censo por normas y bloques disponibles en el resto, sin seleccionar casos ni ampliar esta tarjeta al censo.
## Archivos que puedes tocar
- `eval/referencias.ts`
- `tests/eval/referencias.test.ts`
## Tests
Una orden cada vez, hasta cinco minutos. Pruebas focales con texto inventado y un lector en memoria. El envoltorio producto solo prepara Postgres efímero de verificación.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/referencias.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts tmp_codex/focal.json
git diff --check
git diff --cached --check
```
Si la mutación íntegra excede el límite, divide por tramos completos con el mismo archivo focal. Coteja el multiconjunto de mutantes con la instrumentación íntegra antes de sumar resultados por tramos.
## Aceptación
Se distinguen la redacción aplicable, la identidad de la copia y el soporte literal con controles independientes del buscador. El contrato privado queda fuera de la entrada normal. Mutación de al menos 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con códigos y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
