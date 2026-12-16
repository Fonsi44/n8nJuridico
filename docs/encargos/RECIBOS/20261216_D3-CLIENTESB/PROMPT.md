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

# D3-CLIENTESB — Cotejar antecedentes con nombres históricos sin términos comparables

Complejidad: alta (compatibilidad de antecedentes, revisión en Postgres y aislamiento)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Repara #0198. La validación estricta del cotejo nació en D3-CONFLICTOS-REGLAS, `f009b6d`. D3-CLIENTES, `ea1f9dc`, incorporó la ficha visible al conjunto de antecedentes que usa la consulta y la confirmación. Lee la fase 3 de `docs/superpowers/plans/2026-12-13-despacho.md` y la revisión en `docs/encargos/RECIBOS/20261213_D3-CLIENTES/REVISION.md`.

Coordina la base con D3-CONFLICTOS-REGLASB, que corrige #0169 en parte. Ambos encargos pueden tocar el comparador y sus pruebas. Si el cambio de coincidencia de una palabra figura en la cola antes de este, prepara sobre su resultado integrado y lleva al verde ambas baterías. #0169 sigue abierta para el documento, el grupo y el índice restringido.

## Lo que hay que hacer

1. Empieza por una prueba roja del cotejo con fichas ya guardadas de nombre «SA» o «—», que cumplen el contrato de ficha. Admite en un antecedente ese contrato de nombre, preservando el esquema estricto, papel, documento y grupo. Mantén la validación del interviniente que se presenta para una consulta o decisión nueva, y el contrato público de alta. Un nombre cuyo conjunto normalizado esté vacío queda sin motivo de nombre, incluso si se comparan dos conjuntos vacíos. Otros motivos aplican si tienen un valor admitido. Un antecedente comparable posterior sigue produciendo sus motivos normalmente. Mantén el criterio vigente para los nombres comparables, incluidas las formas sociales y el cambio D3-CONFLICTOS-REGLASB cuando ya se haya integrado.
2. Prueba en Postgres real, con `prepararEsquema(aleatorio())` y timeout propio de 30 s, el alta manual de fichas sintéticas y autorizadas en otros asuntos, la consulta desde la entrada web y la confirmación humana utilizando la huella de esa consulta. Comprueba un motivo procedente de una ficha comparable, el aviso genérico sin nombres ni identificadores y la invalidez de una huella previa cuando cambia una ficha autorizada sin términos comparables. Conserva todas las fuentes en el cálculo de vigencia y el alcance de visibilidad de los antecedentes.
3. Mantén las pruebas de aislamiento, sobre inválido, clave ausente y confirmación de un solo uso. Conserva el contrato HTTP, las comprobaciones de integridad, el cifrado y el bloqueo. Omite cambios de datos, migraciones y ampliaciones de acceso.

## Comprobación previa

Sonda Node de solo lectura sobre el contrato de ficha y el comparador productivos, transpilados en memoria, con Zod instalado y un papel admitido. Con un correo sintético válido, el contrato de alta aceptó ambos nombres. El cotejo con una consulta distinta rechazó cada antecedente con ZodError en la ruta [0, "nombre"]. En rojo reproduce también la consecuencia en el recorrido real.

## Tests

- `pnpm -C web test pruebas/clientes-conflictos.test.ts pruebas/clientes-revision.test.ts`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/clientes/conflictos.ts`

## Archivos que puedes tocar

- `web/lib/clientes/conflictos.ts`
- `web/pruebas/clientes-conflictos.test.ts`
- `web/pruebas/clientes-revision.test.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

El cotejo y la confirmación funcionan con antecedentes históricos de nombre admitido por las fichas y sin términos comparables. Se preservan vigencia, aislamiento, revisión humana y coincidencias válidas. Deja registrados rojo, verde, Postgres real y al menos el 85 % de mutación en la fuente modificada.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
