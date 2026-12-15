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

# F0-CUERPOC · Preservar el resultado del SDK al observar el cuerpo
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0188 y #0193 sobre el índice acumulado de F0-CUERPOB. Aplica tmp_codex/mesa/coordinador/regla-cuerpo.md y regla-cuerpo.cjs. Lee /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/fase0/F0-CUERPOB.d32.md y /Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261215_F0-CUERPOB/RESULTADO.md para los tramos. Coordinación facilita estas rutas y el oráculo.

## Lo que hay que hacer

1. Conserva el APIPromise original y el mismo resultado del SDK en las llamadas normal y beta, incluidos metadatos, receptor, invocación única de json y rechazos sin sustituir el valor lanzado en la lectura. Si el descriptor permite observar json, registra el rechazo y restaura el descriptor o elimina la propiedad añadida incluso al fallar, sin tocar prototipos ni instrumentar dos veces. Si el objeto o el descriptor no permiten instalar el observador, deja que el SDK ejecute su lectura normal. Todo éxito válido liquida una vez.
2. Aplica la clasificación después del resultado final del SDK. Si transforma el rechazo en APIConnectionError, incluidas sus subclases conocidas, prima conexión. Conserva la reserva por intento y su política de reintentos, con otra reserva antes de cada llamada. Solo emite el diagnóstico de cuerpo si json del éxito observado rechazó con el mismo SyntaxError que escapó finalmente. Retén la reserva sin cargo. Un error posterior a json observado conserva el tratamiento interno previo. Si no pudo observarse la lectura y escapa un SyntaxError tras un éxito HTTP, retén la reserva para conciliar y propaga ese mismo error sin emitir diagnóstico de cuerpo. Conserva la política y los estados de rechazos HTTP explícitos.
3. En los diagnósticos de conexión, usa clases fijas según tipos SDK reconocidos y una clase genérica fija para otros errores SDK de esa familia. Conserva los nombres de clase permitidos por el contrato, distingue timeout de conexión y conserva el estado aplicable. La decisión y el diagnóstico no leen error.name ni un nombre de constructor arbitrario. Prueba errores reales del SDK con name privado o con un getter vigilado, en ambas rutas. Comprueba causa y stderr, incluida la ausencia de mensaje, cuerpo, cabeceras, credenciales u otros datos del transporte.
4. Antes de editar, obtén rojo para ambos hallazgos de CUERPOB y #0193. En ambas rutas cruza los estados de Response del oráculo con éxito válido, JSON inválido, cuerpo nulo, corte con SyntaxError y ECONNRESET, y error posterior donde se pueda inyectar. Compara con el SDK sin observador el número de lecturas, receptor, rechazo final, metadatos y descriptores restaurados. Comprueba reintentos, reserva por intento y éxito posterior o falta de saldo. Mantén los casos anteriores, ajustando la expectativa de contabilidad cuando un éxito seguido de SyntaxError queda sin lectura observable.
5. Con Postgres efímero y guarda DATABASE_URL y N8N_VERIFICAR = 1, amplía «cuerpo ilegible con reserva en Postgres». Comprueba el éxito no extensible con cargo exacto, el corte como conexión con una reserva por intento y el caso de lectura no observable retenido sin asiento ni causa de cuerpo. Comprueba saldo, conciliación con acreditación externa simulada, identidad y micros exactos, y conserva las pruebas Pg de B. Sin llamadas externas, datos privados, gasto ni medición.

## Comprobación previa

D32 reprodujo el TypeError de instalación sobre un Response válido no extensible y el corte ECONNRESET que perdía la clasificación de conexión y sus reintentos. #0193 reproduce el nombre privado en causa y stderr. El oráculo confirma 48 combinaciones sin red con el SDK instalado.

## Archivos que puedes tocar

- `src/llm/anthropic.ts`
- `tests/llm/anthropic-cuerpo.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Reutiliza la configuración focal del acumulado con anthropic-cuerpo.test.ts, provider.test.ts y reserva.test.ts.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```
Desde el inicio puntúa tramos completos ajustados a la fuente final con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Obtén el inventario directamente del instrumentador de Stryker con la fuente íntegra y la configuración focal de mutador e ignoradores. Usa el cotejador del acumulado por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Usa solo informes completos.

## Aceptación

Los tres rojos pasan a verde, pasan las 48 combinaciones del oráculo y las propiedades del producto. Guarda demostrada con Postgres efímero, asientos y reservas exactos y diagnósticos sin datos privados. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
