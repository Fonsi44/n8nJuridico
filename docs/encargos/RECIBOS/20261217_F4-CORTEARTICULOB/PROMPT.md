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

# F4-CORTEARTICULOB · Desempatar por la rúbrica vigente antes del corte de evidencias
Complejidad: alta (selección jurídica temporal y orden estable de evidencias)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Asignación de Claude del 17/12 a las 09:57:58 y 09:58:43. Fase 2, producto. Lee docs/conocimiento/paginas/trampas-encargos.md. La búsqueda de selectBlocks en pjm y precheck de ambos archivos no arrojan avisos. Consulta src/pipeline/run.ts:270 y src/sources/boe/parse.ts:133. No leas casos, soluciones ni informes de evaluación. No uses identificadores, temas o literales de una batería para decidir el orden.

Última reparación acumulativa tras F4-CORTEARTICULO. Lee su ENCARGO, REVISION y codex.diff en docs/encargos/RECIBOS/20261217_F4-CORTEARTICULO. A no se integró. Reproduce por TDD en tu propio árbol la totalidad del cambio y todas las pruebas de A incluidas las de números en letra, corrige el fallo de punto y cierra el resultado antes del plazo. No toques la rama anterior.

## Lo que hay que hacer

En la rama por texto de selectBlocks, conserva íntegra la bolsa de candidatos y la puntuación primaria por número de términos distintos contenidos. A igualdad, prioriza quien contenga más de esos términos distintos como palabras o frases completas en la rúbrica de la redacción a fecha. Si empatan también ahí, conserva el orden de entrada. Solo después limita. No cambies la rama de referencias explícitas, el conjunto de términos ni el criterio de vigencia. Mantén la firma y los objetos sin mutar. Sin dependencias nuevas.

La rúbrica es el resto de la primera línea de la propia versión tras un encabezado de artículo con número y punto (por ejemplo «Artículo 22 bis. Garantías.»). Sin encabezado inequívoco o sin rúbrica, cero. Nunca uses el título del índice, el cuerpo, remisiones interiores ni otra versión. Usa límites Unicode, sin tomar fragmentos dentro de palabras, sin bonificar la etiqueta ni el número. Términos literales aunque contengan metacaracteres. Evita expresiones regulares construidas con entradas no fiables. No cuentes dos veces un término repetido. No uses proximidad en cuerpo, frecuencia ni longitud de texto. La prueba existente de empate por orden sigue siendo válida cuando las rúbricas no discriminan.

Tras el punto admite también una letra inmediata, incluso acentuada, sin exigir un espacio. No bonifiques cadenas con numeración de apartado pegada al punto, puntos sucesivos ni saltos de línea. Prueba «Artículo 22 bis.Garantías.» frente a una mera mención en el cuerpo y el negativo «Artículo 22.1. Garantías.». Exige un resultado inequívoco. Añade pruebas de máximo negativo, versión ausente, mayúsculas Unicode y exclusión de encabezados ambiguos.

## Comprobación previa

En d023fefb run pasa blocks.length y consume hasta ocho evidencias globalmente tras vigencia. select.ts:45–60 ordena empates por entrada. parse.versionText separa párrafos con salto de línea. La matriz externa de coordinación en tmp_codex/mesa-resto/corte/contraste.ts dio rc 1 con 124 fallos de 176 comprobaciones sintéticas. La copia local lau-texto.xml produce 61 términos de rúbrica de cinco letras o más. En 20 consultas con más de ocho candidatos, 28 pares término y bloque de rúbrica están dentro de los ocho primeros. Compara los mismos pares tras el cambio. Este indicador solo comprueba ordenación. Versiones tsx 4.23.15 y Vitest 5.1.2.

En el árbol de A la matriz inicial pasó 176/176. Coordinación reprodujo con punto.ts 9 fallos de 90, todos al pegar una letra al punto. Repite ambas. Verifica también el límite negativo y que una versión ausente nunca pueda ser candidata.

## Archivos que puedes tocar

- `src/pipeline/select.ts`
- `tests/pipeline/select.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Añade primero pruebas rojas propias, incluidos desplazamientos al superar ocho con max grande y pequeño, primario superior, rúbrica doble, empate estable, variantes temporales, sufijo, límites Unicode y términos literales, preservación de bolsa y referencias explícitas. No debilites pruebas. Máximo cinco minutos por orden con espera incluida. Sin red, proveedor, costes, lectura de secretos ni medición real. Solo Postgres local desechable del verificador cuando corresponda. En la primera pasada ejecuta las pruebas de select y la matriz por separado, luego repite en verde con las restantes.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0 pnpm_config_offline=true
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/select.test.ts
timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/contraste.ts
timeout -k 8 280 node --import tsx /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa-resto/corte/punto.ts
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/select.test.ts tests/pipeline/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/select.ts
git diff --check
git diff --cached --check
```

Reserva tiempo para cerrar RESULTADO.md. Escribe el bloqueo preciso tan pronto conozcas cada resultado. Si la mutación general agota el tiempo o infla las muertes, repite el archivo completo solo con select y run en el sandbox de Stryker, manteniendo las exclusiones originales y añadiendo solo los demás archivos de prueba a ignorePatterns. En A, testFiles desactiva la mutación estática. No cambies controles ni excluyas mutantes. Coteja fuente e inventario, incluye tiempos agotados en denominador y justifica cada superviviente. Solo cola común. No esperes consultas de otras mesas tras completar tus comprobaciones.

## Aceptación

- Rojo previo y verde posterior. Sin regresión. Matriz sintética verde y en la LAU al menos un par adicional dentro de ocho sin perder ninguno previo, sin cambiar la bolsa. Indica cuántos bloques fueron desplazados. Mutación real del archivo completo ≥85 % sin contar agotados como muertos.
- Registra en tmp_codex/RESULTADO.md Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con tiempos, códigos, recuentos y residuos. Solo Claude medirá el efecto jurídico. Si la cola común está inaccesible, informa del bloqueo sin cambiar el directorio de cola ni saltar controles.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y sigue con las comprobaciones independientes.
