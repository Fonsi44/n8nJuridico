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

# G-SALIDAB — Comprobar la frontera de salida del expediente

Complejidad: media (prueba de arquitectura y clasificación de importaciones TypeScript)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0195. El guardián de arquitectura nació con G-SALIDA en `3838227`. El cambio `00e2aa35` incorporó el camino de embeddings que acompaña a T57. Lee la fase G y la regla de puerta de salida de `docs/superpowers/plans/2026-12-12-motor-expedientes.md`, y el recibo `docs/encargos/RECIBOS/20261213_G-SALIDA/REVISION.md`.

## Lo que hay que hacer

1. Empieza por una prueba roja del guardián con un archivo virtual de `src/expediente/` que importa el contador de entrada de `src/llm/provider.ts`. Un uso de módulo en tiempo de ejecución desde el expediente que referencie cualquiera de los dos módulos heredados de `src/llm/` de las excepciones debe señalar el archivo consumidor. Coteja el destino relativo con la ruta del consumidor para admitir las profundidades y sufijos que resuelve el proyecto. Conserva el análisis de importación, reexportación y referencia literal de módulo que ya hace la prueba. Las importaciones exclusivamente de tipo y un módulo distinto con el mismo nombre de archivo quedan fuera de esta regla. Compruébalo con casos locales.
2. Mantén el detector de SDK, direcciones directas y constructor de ContenidoAprobado. Conserva el inventario transitorio y su chequeo de necesidad. La regla añadida se aplica al expediente, mantiene las entradas actuales de la puerta autorizada y preserva los usos heredados fuera del expediente mientras se tramita su migración. Evita cambios en el código productivo, el chat y la tabla de tarjetas.
3. Ejecuta las pruebas con datos sintéticos, sin invocar proveedores, sin tráfico y sin credenciales. Coteja el análisis del árbol real con las excepciones vigentes. Si detecta un consumidor productivo adicional, indica la ruta en el resultado para decidir su reparación por separado.

## Comprobación previa

En una sonda de solo lectura ejecuté el analizador real transpilado en memoria. Ante una referencia estática sintética desde el expediente al proveedor heredado que exporta el contador de entrada, devolvió una lista vacía. La sonda analizó texto y terminó sin cargar el proveedor ni llamar a servicios. `src/llm/provider.ts` y `src/llm/anthropic.ts` tienen excepciones transitorias para los propios archivos del chat heredado hasta G-SALIDA-MIGRAR.

## Tests

- `pnpm test tests/salida/arquitectura.test.ts`
- `pnpm test tests/salida`
- `git diff --check`

## Archivos que puedes tocar

- `tests/salida/arquitectura.test.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

La prueba nueva falla con el guardián anterior y pasa cuando el consumidor virtual queda señalado. También comprueba el cotejo por ruta, los usos exclusivos de tipos, el código autorizado y las excepciones históricas. La prueba del árbol real sigue pasando. Registra el rojo y el verde. El encargo cambia exclusivamente pruebas de arquitectura, sin fuentes de producción para medir mutación.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
