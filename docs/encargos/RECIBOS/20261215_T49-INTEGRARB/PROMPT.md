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

# T49-INTEGRARB — Cotejar los cambios de cada tarjeta antes de integrarla

Complejidad: alta (índice Git, reintentos y publicación por lotes)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0165 (`pjm search 'integrar hace git add'`). El flujo original de T49-INTEGRAR se introdujo en `055053c`. La tarjeta figura en la tabla de herramientas. Lee `docs/conocimiento/paginas/encargos-codex.md`.

`herramientas/codex.mjs:425-489` reúne las rutas candidatas, restaura dos artefactos operativos y prepara el commit. `herramientas/codex.mjs:665-684` ya enumera las rutas reales de cada tarjeta tras el rebase y antes de las puertas de mutación y del avance de main.

## Lo que hay que hacer

1. Carga la sección «Archivos que puedes tocar» del `ENCARGO.md` del recibo elegido para la tarjeta y reutiliza `archivosDe`. Detén la integración si falta el recibo, falta la sección, aparece repetida o su lista está vacía. Compara los nombres completos y relativos a la raíz contra esa lista. En las tres fases lee nombres con `-z` desde una salida sin `.trim()` ni recortes por línea. Separa por NUL y descarta únicamente el terminador vacío. El auxiliar genérico actual recorta la salida, así que usa una variante que preserve nombres. Conserva rutas con espacios y trata los renombrados como retirada y alta. El error identifica la tarjeta y cada ruta fuera de alcance.
2. Coteja la huella candidata antes de preparar el índice, incluidos cambios seguidos por Git, altas que entrarán al índice y cambios del commit de un reintento. Ten en cuenta las restauraciones operativas existentes al calcular lo que entrará en el commit. Conserva los vetos de Stryker. `--autor-claude` atribuye autoría y se aplica después del cotejo de alcance. Revalida el índice efectivo antes de confirmar y el diff real de la tarjeta después del rebase, antes de las puertas y del avance de main. Un rechazo previo al commit deja intacto el índice de la tarjeta. Un rechazo en cualquier etapa impide publicar y cerrar el lote.
3. Verifica desde el CLI mediante `repositorioTemporal(t)` con Git real. Cubre una tarjeta válida con ruta con espacios, una ruta fuera de lista cuya diferencia con una admitida sea un espacio inicial, un alta no seguida, una retirada, un renombrado entre una ruta permitida y otra prohibida y un reintento fuera de alcance. Prueba sección ausente, vacía y repetida, índice parcialmente preparado y lote con segunda tarjeta inválida antes de aplicar la primera. Comprueba el cotejo posterior al rebase con un fixture acotado que produzca un diff final con una ruta ajena. Comprueba los estados de main, índice, archivos locales y recibo correspondientes al rechazo. Da a los casos de CLI un timeout propio. Actualiza la lista del fixture de la prueba de mutación web para que su archivo web esté autorizado y siga midiendo su propia puerta. Conserva la preparación y el cierre existentes de tarjetas válidas.

## Comprobación previa

Inspección de solo lectura ejecutada. La selección de recibo entrega su directorio y la preparación enumera las rutas, pero `prepararIntegracion` solo evalúa el veto a las dos configuraciones de mutación. `aplicarTarjeta` prepara el índice completo y el bucle de integración pasa el diff real a mutación sin cotejarlo con el encargo. El rojo de CLI debe producirse en repositorio temporal antes de cambiar el código. Postgres queda fuera porque se comprueba la integración local de Git. La fuente que cambia es el ejecutable `herramientas/codex.mjs`, fuera del patrón de mutación de herramientas `herramientas/lib/*.mjs`. Su verificación ejecuta el CLI real mediante pruebas de Node.

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `pnpm verificar --sin-mutantes`
- `node herramientas/saber.mjs lint`

## Archivos que puedes tocar

- `herramientas/codex.mjs`
- `herramientas/lib/codex.test.mjs`
- `tmp_codex/RESULTADO.md`

## Aceptación

El lote solo llega a las puertas y a main con cambios autorizados por el recibo de cada tarjeta. Las integraciones y los reintentos dentro de alcance conservan su flujo. Registra el rojo y el verde de las pruebas de CLI.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
