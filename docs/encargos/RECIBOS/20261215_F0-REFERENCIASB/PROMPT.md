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

# F0-REFERENCIASB · Cotejar todos los soportes y atestar cada decisión
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

F0-BATERIAS, dictamen 012103 sección 3 y contrato corregido en 825a3b3. Repara los dos P2 y el P3 de /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/fase0/F0-REFERENCIAS.d32.md sobre el índice acumulado de F0-REFERENCIAS. Lee /Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261215_F0-REFERENCIAS/RESULTADO.md para los tramos. Solo desarrollo y datos inventados.

## Lo que hay que hacer

1. En aclaraciones, coteja todos los soportes con la redacción que corresponde a la fecha de cada escenario. Selecciona una sola fila de la regla por el dato aplicable y por la secuencia completa de identidades y redacciones verificadas, incluidos norma y bloque. Un soporte invariable en primera posición no puede decidir la fila. Quita la dependencia de la primera posición también en la comprobación de continuidad entre escenarios. Conserva el vínculo entre las disposiciones de ambos escenarios, la comprobación del soporte completo y de sus anclas, el orden entregado y la exigencia de conclusiones distintas. Una permutación coherente de pasajes, soportes atestados y anclas mantiene el resultado; cambiar solo la referencia privada o desalinear sus anclas se rechaza.
2. Exige una única atestación revisada y procedente del lector de desarrollo para cada entrada pública exacta, antes de resolver sus soportes. Liga id, versión, pregunta, fecha de consulta e historial ordenado a la clase concreta de decisión. Rechaza ausencia o duplicidad de atestación para esa entrada, incluso con distintos códigos, y cualquier clase sustituida conservando id y fecha. Para responder, rectificar y aclarar conserva la obligación de aplicar la regla revisada correspondiente. Para canario exige que la imposibilidad conste en la atestación y para fuera de inventario exige la norma ausente exacta atestada y verifica ausencia en el inventario de la misma copia. Ambos quedan sin evidencias. La aseveración del lado privado no sirve como atestación. Aplica la misma frontera a validarReferencia y validarLote, manteniendo correspondencia, orden y rechazo de ámbitos e instantáneas cruzados.
3. Reconoce las cabeceras de tabla con sangría aplicando trimStart() únicamente a su clasificación. Conserva los bytes originales para huellas, líneas e intervalos UTF-8. Mantén el lector inyectado e independiente del producto. El adaptador de actos oficiales queda fuera de esta reparación.
4. Obtén rojo para los tres hallazgos antes de editar. Añade propiedades de permutación coherente con un soporte fijo y otro que pasa de v1 a v2, y controles de filas ambiguas, identidades que colisionan por rótulo y redacción, y permutaciones sin ajustar soportes o anclas. Prueba las cinco clases válidas con su atestación, suplantaciones entre clases, dos atestaciones de la misma entrada, ausencia, cambio aislado de pregunta, fecha, turno y norma ausente con una segunda norma también ausente. Usa listas de entrada y referencia desordenadas para verificar el lote. Prueba cabecera con y sin sangría y prosa multibyte con espacios iniciales y posiciones originales. Mantén los casos anteriores de vigencia independiente, no filtración y formato 1.0.

## Comprobación previa

D32 reprodujo con datos inventados que poner primero el soporte fijo invalida la aclaración, que una decisión de respuesta puede sustituirse por canario o fuera de inventario y que «  Año Importe» se acepta como evidencia. Repite con las pruebas nuevas en el acumulado. Sin selección de casos, reservas, datos privados, API ni medición.

## Archivos que puedes tocar

- `eval/referencias.ts`
- `tests/eval/referencias.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Pruebas focales con lector y texto inventados, y Postgres efímero en la verificación de producto.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/referencias.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
git diff --check
git diff --cached --check
```
Desde el inicio puntúa tramos completos como los dos del acumulado, ajustados a los límites de la fuente final, con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`. Obtén el inventario íntegro directamente de `Instrumenter.instrument()` de la versión instalada, usando la fuente final sin intervalo y los mismos ajustes de mutador e ignoradores de la configuración focal. Usa el campo `mutants` y coteja con los informes completos el multiconjunto de ruta, posiciones inicial y final, operador y reemplazo, incluidos mutantes multilínea. Puntúa solo tramos cotejados.

## Aceptación

Los tres rojos previos pasan a verde. La selección coteja todos los soportes, la clasificación requiere atestación exacta e independiente y la sangría no convierte cabeceras en evidencia. Controles previos verdes. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
