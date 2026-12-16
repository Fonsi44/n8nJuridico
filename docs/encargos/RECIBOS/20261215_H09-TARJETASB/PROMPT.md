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

# H09-TARJETASB — Respetar el plan registrado de una tarjeta de reparación

Complejidad: baja (precedencia del registro en el cotejo de planes)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0178 (`pjm search 'exención de reparaciones de cotejarPlanes'`). H09-TARJETAS se añadió en `fe95440`. La excepción por sufijo de reparación nació en `23c3c05`. Lee `docs/conocimiento/paginas/encargos-codex.md` y la política de reparaciones sin alta de `docs/conocimiento/paginas/mesa-redactor.md`.

En `herramientas/lib/tarjetas.mjs:104-125`, cuando el plan del ID no coincide, el cotejo prueba la excepción por sufijo incluso si ese ID completo tiene un registro vigente en otro plan.

## Lo que hay que hacer

1. Da prioridad a la asignación del ID completo. Cuando el ID existe, exige el plan de su registro. Reserva la excepción por sufijo a IDs que carecen de alta y cuya base figura en el plan que se está cotejando. Conserva los sufijos admitidos, los diagnósticos existentes y la comprobación de tarjetas registradas que faltan del plan.
2. En la prueba Node de `cotejarPlanes`, usa dos planes sintéticos con la base en uno y el ID completo en otro. Exige un diagnóstico para el primer plan cuando ese ID aparece también allí. Comprueba en el mismo fixture que la definición en su propio plan pasa y que una reparación sin alta con base del primer plan sigue siendo válida.

## Comprobación previa

Sonda Node de solo lectura sobre `cotejarPlanes` con dos planes sintéticos. El diagnóstico observado fue una lista vacía. Se esperaba un diagnóstico para el plan que reclamaba un ID completo perteneciente al otro. Postgres queda fuera porque se cotejan estructuras en memoria.

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/tarjetas.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `pnpm verificar --sin-mutantes`
- `node herramientas/saber.mjs lint`
- `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/tarjetas.mjs`

## Archivos que puedes tocar

- `herramientas/lib/tarjetas.mjs`
- `herramientas/lib/tarjetas.test.mjs`
- `tmp_codex/RESULTADO.md`

## Aceptación

El cotejo detecta la definición de un ID registrado en otro plan. Las reparaciones legítimas sin alta conservan la excepción. Registra el rojo, el verde y al menos el 85 % de mutación en la fuente modificada.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
