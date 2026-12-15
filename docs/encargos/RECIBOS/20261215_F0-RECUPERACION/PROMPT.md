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

# F0-RECUPERACION · Calcular recuperación por caso
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

F0-BATERIAS (dictamen 012103, sección 3, sin incidencia propia). Aplica la parte de medición de búsqueda de `docs/evidencia/2026-12-15-baterias-recuperacion.md` sobre el contrato de referencias validado por REFERENCIASC, aprobada por coordinación y D32. Parte desde main tras su integración. Solo cálculo puro por caso con datos inventados. Conexión de la traza y oráculo quedan fuera de esta tarjeta.

## Lo que hay que hacer

1. Define del lado de eval las entradas estructurales del cálculo por caso. Consume `ReferenciaValidada` según su discriminante. Toma la identidad del caso y del recorrido esperado de su declaración congelada de desarrollo, con id, ámbito, instantánea, réplica, historial, fechas y límites. Exige correspondencia de esas entradas y de la etapa antes de usar la traza. La traza aporta en orden las candidatas, las visitas reales con redacción (incluidas las descartadas) y las evidencias efectivamente seleccionadas. No reconstruyas posiciones ni resultados a partir de la referencia. Distingue etapa búsqueda y respuesta normal. Una búsqueda válida vacía o con corte intencional conserva lo observado y aporta cero donde falten resultados. Una traza requerida ausente o un fallo técnico devuelve estado de caso inválido, con motivo seguro para que la tarjeta dependiente pueda invalidar la réplica.
2. En cada caso respondible (responder o rectificar), mide la proporción de normas requeridas y si llegaron todas entre las primeras cinco normas distintas. Para artículo toma las primeras diez visitas distintas por (norma, bloque), con la primera visita fijando posición y grado. Asigna 2 a la redacción exacta, 1 al bloque de la norma correcta con otra redacción y 0 a los demás. Calcula nDCG@10 con ganancia 2^grado − 1 y descuento log2(posición + 1), desde 1. El ideal contiene un grado 2 por bloque requerido, hasta diez. Solo el grado 2 cuenta para cobertura del conjunto completo. Las posiciones ausentes aportan cero.
3. Calcula EvidenceRecall@5 sobre las primeras cinco evidencias efectivamente seleccionadas, sin deduplicar posiciones. Cuenta una vez cada pasaje requerido cubierto íntegramente aunque aparezca repetido. Una evidencia puede cubrir varios. Informa también si el conjunto completo aparece dentro del límite real de evidencias. Exige coincidencia de norma, bloque, redacción, huella y ordinal interno, con intervalo exacto en bytes UTF-8 y literal completo en la posición correspondiente del cuerpo. Distingue prefijos de cuerpo, bytes de caracteres y texto copiado en otra posición. Evalúa por separado la presencia en los trozos de consulta realmente observados, en el bloque seleccionado y en el cuerpo efectivo que recibió el redactor. Para los trozos exige huella, parte, prefijo y posición del cuerpo. Marca «no observado» cuando no exista esa observación y ningún trozo acredita un pasaje repartido entre dos. En respuesta normal contrasta la supervivencia tras el verificador y en el mensaje efectivo al redactor de esa misma ejecución. Distingue etapa no alcanzada, observación vacía y observación no disponible. Cita recortada equivale a pérdida.
4. Devuelve un resultado tipado por caso con su identidad, clase, etapa, estado y métricas aplicables. Distingue responder y rectificar de aclaraciones, fuera de inventario y canarios. Estos últimos se informan aparte, sin asignarles métricas de recuperación de respondibles. Conserva separada la supervivencia de la respuesta normal. Salidas y diagnósticos limitados a id, clase, estado, métricas y motivos seguros, con negativos de filtración incluso en errores. Deja una interfaz apta para F0-AGREGADOS. Su alcance futuro es validar por separado las tres réplicas frente al mismo manifiesto completo, con los 480 respondibles y también aclaraciones, fuera de inventario y canarios. Los desgloses por materia, tipo y etiqueta de frontera, denominadores, promedios por caso y peor valor entre réplicas quedan en esa tarjeta dependiente.

## Comprobación previa

Se ejecutó en mesa el bloque Python de controles sintéticos del protocolo y pasaron sus aserciones. Traslada los controles con trazas y referencias inventadas. Empieza por los cortes de 5 y 10, duplicados y redacción vieja seguida de exacta, pasajes múltiples, huella y redacción erróneas, UTF-8, prefijos, ordinales, intervalos y ausencia de traza.

## Archivos que puedes tocar

- `eval/recuperacion.ts`
- `tests/eval/recuperacion.test.ts`

## Tests

Prueba listas vacías y truncadas, el mismo bloque en otra norma, cortes con repetidos, pasaje partido, tablas, otra aparición del literal y recorte tras verificación. Comprueba inconsistencias de identidad del caso, instantánea, etapa y réplica sin cambiar otros datos, y el efecto de omitir una traza frente a recibir una lista vacía. Comprueba las cinco clases de decisión, la separación de resultados de búsqueda, verificador y redactor y que ninguna salida ni diagnóstico incluya contenido de una referencia o traza. Usa solo trazas sintéticas. Para la verificación de producto usa Postgres efímero.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/recuperacion.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/eval/recuperacion.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/recuperacion.ts tmp_codex/focal.json
git diff --check
git diff --cached --check
```

Si son necesarios tramos por el límite de tiempo, usa la misma orden con `--mutate eval/recuperacion.ts:INICIO-FIN`. Coteja todos los tramos completos con el inventario directo de la fuente final y la configuración focal. Una orden cada vez.

## Aceptación

El cálculo por caso reproduce el protocolo y los controles sintéticos, con la puerta vigente de mutación. Entrega RESULTADO con órdenes, estados y recuentos. Solo los dos archivos permitidos. Sin adaptador, captura de traza, importación de tipos de eval desde producto, oráculo, medición, datos reales o privados, API ni commits.

No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
