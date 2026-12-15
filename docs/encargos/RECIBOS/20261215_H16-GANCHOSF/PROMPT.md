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

# H16-GANCHOSF — Unificar la interpretación de órdenes para D18

Complejidad: alta (léxico de Bash, interpretación de argumentos de Git y compatibilidad entre sesiones)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0154 y los cuatro hallazgos de `tmp_codex/salidas/h16d-revision.md`. Antecedentes H16-GANCHOS `1f553cb` y H16-GANCHOSD `d6056d7`. Consulta la precisión de Claude `evt_c08c8eec3137408fa9a6`, D18 y D19 en `docs/DECISIONES.md`, y las páginas `ganchos.md` y `ganchos-codex.md` de `docs/conocimiento/paginas/`.

Usa como punto de partida el `codex.diff` del recibo `docs/encargos/RECIBOS/20261215_H16-GANCHOSD/`, SHA256 `71aee1631ae341a3193248d03e32b7dd3188aeb1fd642d07dd791f10149f5cd4`. Compruébalo y aplícalo únicamente en el worktree de F, con base `0419255` o un descendiente. Si hay desvío, adapta el diff allí dentro de los archivos permitidos y documenta el cotejo. Conserva el recibo, la rama y el worktree de D. Coordinación coteja el orden y los solapes funcionales con H16-GANCHOSE y H11-GANCHO-ADVISOR.

## Lo que hay que hacer

1. Da a los dos puntos de entrada de D18 un único contrato para interpretar el texto original. Retira cada cuerpo de heredoc una sola vez por interpretación de cada nivel de programa. Mantén la distinción entre cuerpo, terminador y órdenes posteriores. Preserva el contrato de `sinHeredocs` para sus otros consumidores y las demás reglas de ambas sesiones.
2. Distingue la redirección Bash con here-string de la que abre un heredoc. La primera toma una palabra y nunca abre un cuerpo de varias líneas. Cubre delimitadores citados y la variante de heredoc que admite tabuladores, de acuerdo con el alcance previo.
3. Reconoce las opciones Bash admitidas con ambos signos antes de la opción que recibe el programa literal. Conserva la distinción entre programa, argumentos posteriores y opciones que consumen valor.
4. Reconoce el valor de las opciones largas de Git contempladas en D, incluidas las abreviaturas inequívocas que admite la operación correspondiente. Preserva la interpretación de un valor separado o unido con `=`, y la de `--` cuando actúa como fin de opciones. Mantén el alcance de D18, la protección de D19 y el límite de anidación. Los mensajes y valores son datos y se interpretan como tales.

## Comprobación previa

La suma del diff coincide con el recibo. `git apply --check` pasó en `109f686`, descendiente de `0419255`. El diff afecta a cuatro archivos del carril y el cambio en `normas.mjs` corresponde al contrato de las dos entradas del evaluador. En main, ambas entradas llaman a `sinHeredocs` antes de invocar el evaluador de Git. Se leyó la revisión de D. El rojo se hará con su diff aplicado en el worktree propio.

## Archivos que puedes tocar

- `herramientas/lib/ganchos.mjs`
- `herramientas/lib/normas.mjs`
- `herramientas/lib/ganchos.test.mjs`
- `herramientas/lib/normas.test.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `tmp_codex/RESULTADO.md`

## Tests

Usa un corpus común de datos inertes para las dos funciones de sesión y conserva las pruebas existentes de la política. Comprueba con cadenas de texto y órdenes inocuas que ambas funciones aplican la misma interpretación de D18. Cubre por separado la redirección de una palabra, la retirada única de un cuerpo con un marcador que se repite más tarde, el signo de las opciones Bash y los valores de opciones inequívocas de Git. En los casos de clasificación sintáctica usa marcadores inertes para acreditar la conservación de los tramos y la posición de los argumentos. Comprueba también texto citado, valores de mensaje y operandos, y la preservación de las decisiones D18 y D19 ya cubiertas. Las cadenas de prueba solo se pasan como datos a funciones Node. Postgres queda fuera porque se comprueba la interpretación estática.

- `GIT_DIR=/nonexistent node --test herramientas/lib/ganchos.test.mjs herramientas/lib/normas.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`
- `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/ganchos.mjs,herramientas/lib/normas.mjs`

## Aceptación

Cada hallazgo tiene una comprobación roja sobre D y verde sobre F. Una misma regla conserva las órdenes posteriores y las dos sesiones concuerdan al interpretar el corpus. Las protecciones existentes y los casos inocuos conservan su resultado. Registra base, SHA256, órdenes y resultado de cada puerta en `tmp_codex/RESULTADO.md`.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
