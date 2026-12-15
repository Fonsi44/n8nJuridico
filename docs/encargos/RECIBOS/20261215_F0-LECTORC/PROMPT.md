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

# F0-LECTORC · Distinguir mapas de hechos de instancias con estado interno
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-LECTORB.resultado.md y F0-LECTORB.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-LECTORB. Cierra #0234 P2 y #0235 P3 de F0-LECTORB.d32.md. Aplica regla-hechos.md y regla-hechos.cjs. Lee el RESULTADO de B.

## Lo que hay que hacer

1. Sustituye el filtro de forma de B por una comprobación compatible con mapas de datos de texto de otros contextos y de prototipo nulo. Conserva los objetos de B con propiedades heredadas, copiando solo sus datos propios. Rechaza instancias nativas con estado interno aunque tengan prototipos intermedios sin constructor o se les haya retirado el prototipo. Para marcas internas como Map, Set y Date, puedes usar `util.types`. Si inspeccionas prototipos, usa descriptores sin ejecutar accesores y garantiza terminación ante Proxy cíclico o que lanza. Conserva el motivo seguro de hechos en rechazos. La instantánea de descriptores propios de B sigue siendo la única fuente de valores, sin releer el original. Mantén el rechazo de `__proto__` y de los accesores propios y conserva las claves de datos válidas.
2. En TDD traslada los 32 escenarios de forma al validador real. Cruza contextos local y `node:vm`, mapas JSON, Map, Set y Date, y cero, una, dos capas intermedias o prototipo nulo. Prueba cada familia como referencia, como regla y en ambas, por validación individual y por lote, incluida una regla vacía que detecte la conversión indebida de una instancia a `{}`. Mantén los controles sobre herencia de B. Incluye un accesor heredado con contador que debe quedar a cero, un Proxy con cadena que se repite y un fallo con centinela al consultar el prototipo. Afirma terminación y diagnóstico seguro, sin pérdida de claves válidas ni datos privados en la salida.

## Comprobación previa

Reproducido con tsx sobre el validador de B. Un Map con una capa sin constructor coincide indebidamente con una regla de hechos vacíos. Un mapa producido por JSON.parse dentro de node:vm, con los mismos datos que su regla, es rechazado. regla-hechos.cjs pasó su caracterización de 32 escenarios, con 19 discrepancias del filtro de B.

## Archivos que puedes tocar

- `eval/referencias.ts`
- `tests/eval/referencias.test.ts`

## Tests

Conserva las pruebas de B. Postgres efímero mediante el envoltorio. Una orden cada vez, hasta cinco minutos. No cambies gestor, permisos ni variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Si context-mode da EPERM, usa terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-hechos.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Parte de los seis tramos completos de B, 1–82, 83–162, 163–191, 192–244, 245–300 y 301–364, ajustados a la fuente final. Usa el focal acumulado y ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador.

## Aceptación

#0234 y #0235 dan rojo en B y verde en C, con compatibilidad de datos propios heredada de B. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Solo los dos archivos permitidos. Sin cambios de interfaz, actos, material privado, red ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
