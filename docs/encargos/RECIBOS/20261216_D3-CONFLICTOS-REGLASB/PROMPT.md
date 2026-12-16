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

# D3-CONFLICTOS-REGLASB — Avisar de posibles conflictos por un nombre de una palabra

Complejidad: alta (cambio deliberado de criterio de coincidencia con prueba de aislamiento y vigencia de la revisión)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación parcial de #0169 (`pjm search 'antecedentes de cliente y asunto'`). D3-CLIENTES (`ea1f9dc`) incorporó a web el cotejo y la decisión cifrada. D3-CONFLICTOS-REGLAS (`f009b6d`) estableció que un nombre normalizado de una palabra frente a otro más largo no da aviso por nombre, incluso si comparte esa palabra completa. La batería conserva explícitamente ese caso como negativo. Lee la fase 3 de `docs/superpowers/plans/2026-12-13-despacho.md`, la sección D3-ANTECEDENTES de `docs/conocimiento/paginas/conservacion-y-recuperacion.md` y D24 y D27 en `docs/DECISIONES.md`. Lee también D0-CONFLICTOS en `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:171–204` y el criterio previo en `docs/encargos/RECIBOS/20261213_D3-CONFLICTOS-REGLAS/ENCARGO.md:10`.

La ficha de cliente solo admite nombre y correo, y la parte de una ficha de asunto admite papel, nombre y `clienteId`. Por tanto, ni el documento ni el grupo están declarados en esas fuentes históricas. Las decisiones cifradas sí pueden incluirlos. El aislamiento de expedientes reservados está cubierto por una prueba de D3-CLIENTES. El índice mínimo restringido definido por D3-ANTECEDENTES es el cauce previsto para cotejar en el despacho sin dar acceso a asuntos reservados. Mantén #0169 abierta. El contrato de datos declarados y la vista restringida del despacho se analizarán por separado para D3-ANTECEDENTES-BASE.

## Lo que hay que hacer

1. Aplica el criterio de búsqueda confirmado por coordinación. Cuando el conjunto normalizado de uno de los nombres tenga exactamente un término y este pertenezca al otro conjunto, genera aviso por `nombre`. Actualiza el negativo histórico como un cambio deliberado. Prueba ambos sentidos, subcadenas, términos repetidos que se normalizan a un solo término y formas sociales aisladas, que quedan excluidas de la coincidencia. Conserva las exclusiones sociales, la inclusión para conjuntos mayores, los criterios de documento y grupo, el orden de motivos y la revisión profesional obligatoria.
2. Prueba en Postgres real, con los helpers `prepararEsquema(aleatorio())` y con timeout propio de 30 s, una consulta desde la entrada de web que obtenga el motivo `nombre` por un antecedente autorizado, usando nombres sintéticos con una y dos palabras. Coteja la revisión antes y después del cambio de un antecedente autorizado y el rechazo de la huella ya desfasada. Conserva la regresión existente sobre antecedentes reservados y de otro despacho y el acceso 404 directo a un asunto reservado. El aviso conserva su contrato de motivos genéricos, sin texto ni identificadores del antecedente.

## Comprobación previa

Sonda Node de solo lectura con `compararIntervinientes` de producción, transpilada en memoria. `Sol` frente a `Sol Prado` devolvió `revision_necesaria` con motivos vacíos. `Sol` frente a `Solana` también queda sin motivo. `Sol` frente a `Sol` ya devuelve `posible_coincidencia` y `nombre`. La batería vigente documenta el primer caso como negativo explícito. Coordinación aprobó cambiarlo como criterio de búsqueda.

## Tests

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts pruebas/clientes-revision.test.ts`
- `pnpm -C web typecheck`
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

La palabra completa produce solo un posible aviso con revisión humana obligatoria. Una subcadena no produce motivo de nombre. Se conserva el aislamiento, el formato de la respuesta y la invalidación de la revisión previa. Registra el rojo, el verde y al menos el 85 % de mutación en la fuente modificada.

No hagas commit. No pares a preguntar durante la ejecución. Escribe el resultado en `tmp_codex/RESULTADO.md`.
