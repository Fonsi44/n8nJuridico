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

# T49-INTEGRARE — Detectar cambios locales ocultos y excluir la configuración operativa preparada

Complejidad: alta (índice Git, conservación del trabajo local y alcance de la entrega)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Repara #0165, dos P2 de D32. Desde la primera orden usa `export pnpm_config_offline=true`, almacén local y lock congelado. Si falta caché, deja constancia en Bloqueado sin intentar descargas. Mantén la cola común en todos los reintentos. Lee D21, D24, D27 y ENCARGO.md, RESULTADO.md y REVISION.md de docs/encargos/RECIBOS/20261216_T49-INTEGRARD/. Trabaja solo en tu árbol nuevo. No cambies configuración, ganchos, políticas, reutilización de ramas, auditoría ni verificación. Solo el fixture desechable puede simular operaciones de integración.

## Lo que hay que hacer

1. Crea tmp_codex/RESULTADO.md con Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas y actualiza cada puerta. Exige que `shasum -a 256 docs/encargos/RECIBOS/20261216_T49-INTEGRARD/codex.diff` dé 8f66ca8df936f977e3cb7609a2cd8b91323fe7d9fdb76d481a46ab464f92204b. Ejecuta `git apply --exclude=docs/conocimiento/paginas/trampas-encargos.md --check --numstat docs/encargos/RECIBOS/20261216_T49-INTEGRARD/codex.diff` y exige solo herramientas/codex.mjs (+87 −20) y herramientas/lib/codex.test.mjs (+342 −15). Ejecuta luego `git apply --exclude=docs/conocimiento/paginas/trampas-encargos.md docs/encargos/RECIBOS/20261216_T49-INTEGRARD/codex.diff` una sola vez. No apliques C. Ante discrepancia documenta el bloqueo. Entrega el acumulado con menos de mil líneas de diff.
2. Primero reproduce ambos rojos. En herramientas/codex.mjs:476–496 comprueba la limpieza del reintento antes de restore o add aun con assume-unchanged, skip-worktree no operativo o ambas. Distingue contenido y bajas ocultas de marcas limpias. Conserva autorización, mensaje, autoría, índice original frente a HEAD, cambios locales y altas. No modifiques el índice original para revelar cambios. Si usas copia privada respeta rutas literales, delimitación NUL y errores de Git, evita confiar solo en la caché de metadatos y limpia temporales.
3. En 446–457, 476–488 y 516–518 veta cambios preparados de .codex/config.toml y .codex/hooks.json aun si figuran en ENCARGO.md. Comprueba el índice previo en primera entrega y reintento antes de normalizarlo. Conserva el cotejo del commit previo, el índice final y el producto tras rebase. La mera autorización no constituye cambio. Respeta las copias operativas locales legítimas con skip-worktree de herramientas/lib/codex.mjs:412–433 y la excepción del resumen local versionado. No eximas cambios preparados por estar ocultos. Diagnóstico con tarjeta y ruta sin contenido sensible.
4. Deja en Encontrado de `tmp_codex/RESULTADO.md` la propuesta D21 lista para incorporar a trampas-encargos.md. Lee el fragmento documental de D sin aplicarlo. Propón el texto acumulado de D y E, actualización de fecha y fuentes, incluida la revisión de D, conservando el caso A/B/A, el doble fallo, las marcas y la configuración operativa. Indica dónde insertarlo y cómo mantener los límites de D21 sin perder contenido ni trazabilidad. Coordinación lo incorporará con autoría separada si se aprueba. No edites documentación ni el índice.

## Comprobación previa

Parche comprobado sobre 5c7bd7a7 excluyendo solo la página ocupada por D. Coordinación reprodujo en dos repositorios sintéticos la publicación y retirada del árbol con salida 0. Cotejé sondaD:299,398,426 y sonda.log:18–19,40–41. D usa diff HEAD que omite el cambio marcado y deja que el alcance autorice la configuración preparada. Reproduce desde el fixture de D sin depender de salidas externas.

## Archivos que puedes tocar

- `herramientas/codex.mjs`
- `herramientas/lib/codex.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

- Amplía D:279–341. En reintento válido marca src/f1.ts con --assume-unchanged antes de escribir local. Repite con --skip-worktree no operativo y con ambas marcas. Cubre bajas y positivos marcados limpios. Mantén A/B/A.
- En D:388–434 incluye hooks en extras, prepara contenido distinto, marca skip-worktree y conserva otra copia operativa local. Aporta informeDe() en informe.json para alcanzar las puertas. Repite con config.toml. Incluye árbol igual a HEAD con índice distinto, reintento y commit previo con configuración. Conserva el caso no listado y los positivos de copia operativa sin preparación.
- En los rechazos previos comprueba ausencia de add, restore y publicación, permanencia del árbol, rama, HEAD, main, recibo, archivos y ausencias, bytes del índice y marcas antes y después sin refrescarlo al observar. Conserva el doble fallo de D:346–382. Sin índice Git enumera bajas, así que aísla en esa base sintética las configuraciones si interfieren como ya se hace con Stryker. Acredita las dos causas, tarjeta y ruta. Mantén UTF-8 estricto, U+FFFD literal, espacios, renombres, ambos vetos Stryker, rutas ajenas, rebase y cierre Latin-1.

Desde la raíz, hasta cinco minutos por orden, sin saltar la cola compartida.

- `GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`
- `git diff --check`

## Aceptación

Solo las dos rutas de herramientas en el diff y propuesta D21 en RESULTADO. Ambos rojos reproducidos y verdes en el CLI sintético. Rechazo previo sin pérdida local, positivos limpios y operativos conservados y corpus acumulado verde. El ejecutable permanece fuera del patrón de mutación de herramientas. Registra base, huella, resultados por caso y limitaciones del entorno sin debilitar puertas.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
