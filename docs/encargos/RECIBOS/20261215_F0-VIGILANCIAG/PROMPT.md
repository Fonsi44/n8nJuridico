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

# F0-VIGILANCIAG · Sanear denegaciones desde la fábrica hasta el fin del caso

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-VIGILANCIAF.resultado.md y F0-VIGILANCIAF.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de VIGILANCIAF. Cierra **#0236 P1** de projectmem. Aplica la extensión G de `regla-vigilancia.md` y su oráculo. Lee `F0-VIGILANCIAF.d32.md` y el RESULTADO de F. D32 cotejó 644/736 muertos (87,50 %).

## Lo que hay que hacer

1. Vincula en privado el saneamiento a la ejecución del caso desde la construcción de `crearRunQuestion` hasta que termina el último intento, dentro de la misma vigilancia, etapa y réplica. Una denegación propia 403/429 o el rechazo por bloqueo en ese ámbito exige el diagnóstico HTTP fijo aunque se espere la consulta después y el conector relance sin `cause`. Conserva una única función por caso. Mantén la clasificación transitoria por intento, incluido reset, historial y pertenencia de las excepciones. Conserva el bloqueo global de la vigilancia y su primer causante. Un intento anterior que concluya tarde solo puede marcar su propio caso. Mantén el estado privado de F, incluso por reflexión.
2. En la vigilancia real, usa dos casos con barreras y transporte sintético. B inicia su consulta en fábrica. A bloquea con 429 y B recibe 403 en vuelo. Haz que el error de B contenga un centinela, con y sin `cause`. Afirma código fijo en el error de B, atribución y mensaje de corte solo a A, consultas exactas y centinela ausente de error, informe, mensaje y JSON. Incluye A=403/B=429, ruta habitual y búsqueda. Con una barrera distinta, B retorna en su primer intento un transitorio propio sin esperar aún la consulta de fábrica. Tras entrar en el segundo intento, A bloquea y se resuelve la consulta pendiente que B espera en ese intento. Comprueba una llamada a fábrica por caso, dos intentos de B, saneamiento en el último y clasificación transitoria aislada al intento dueño. Control con error ajeno a la denegación que conserva su diagnóstico y control de transitorios de F.
3. Conserva las regresiones de E y F, las ventanas de validación y réplica, vigilancia cruzada, primer causante, los dobles que solo exponen el array y las guardas Pg.

## Comprobación previa

En el worktree de F, ejecuté por tsx una réplica de búsqueda con sellado y casos inventados, vigilancia real y transporte sintético. A quedó como primer causante con HTTP 429. La fábrica de B inició la consulta que recibió 403 en vuelo. El informe devolvió `erroresPipeline[0].motivo = CENTINELA-B`. Reproduce ese rojo en la prueba focal antes de corregir. La regla de referencia ejecutó 27 ventanas, 280 intercalados, 48 combinaciones de identidad y corte, 12 escenarios concurrentes y 16 de fábrica y espera.

## Archivos que puedes tocar

- eval/run.ts
- tests/eval/run.test.ts

## Tests

Ejecuta cada orden por separado. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Usa Postgres efímero mediante el verificador. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para examinarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Usa el focal acumulado y sus cinco tramos completos desde el inicio. Ajusta límites a la fuente final, sin huecos. Ejecuta cada tramo con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:INICIO-FIN --timeoutMS 30000`. Coteja el inventario directo del instrumentador con los informes por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye los mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

El caso iniciado en fábrica queda saneado también si la respuesta pendiente se espera en un reintento. Los controles prueban la distinción entre caso e intento y que solo A causa el corte. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Cambios en los dos archivos permitidos. Cero red, gasto y medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
