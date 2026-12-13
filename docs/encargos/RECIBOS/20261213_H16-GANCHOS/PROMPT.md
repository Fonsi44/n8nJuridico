# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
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

# H16-GANCHOS · Cierre por tandas, D32 sin sobreconsulta ni hueco, y lecciones tras compactar

Complejidad: alta (tres ganchos que controlan al coordinador; cada cambio con su test)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- **Cierre (#0034).** Decisión del propietario (13/12/2026): una auditoría D33 por tanda, al cerrarla y antes de la
  siguiente. `motivoCierre` (`herramientas/lib/ganchos.mjs`) bloquea en cuanto hay commits de Claude pendientes y no hay
  encargos en curso; además, lanzar `auditar` durante un `integrar` aborta la integración. El propietario no quiere avisos
  repetidos mientras la tanda sigue abierta.
- **D32, sobreconsulta (#0025).** `requiereAdvisor` (`herramientas/lib/normas.mjs`) bloqueó un `ctx_execute` de Python que
  solo nombraba `docs/DECISIONES.md` dentro de un texto y escribía en otro archivo.
- **D32, hueco (#0026, auditoría A12-1).** Tras un resultado con datos por `ctx_execute` en shell (`pnpm eval`, tests,
  verificar), la consulta sigue vigente; por Bash caduca (`herramientas/lib/advisor.mjs`). Prueba del auditor:
  `docs/encargos/RECIBOS/20261213_A12-AUDITORIA/RESULTADO.md`, «A12-1».
- **Lecciones (H15).** Las ids vistas se guardan por sesión; tras una compactación del contexto se pierden de la vista
  del coordinador pero el gancho no las vuelve a mostrar.
- Tabla de tarjetas: `herramientas/tarjetas.json` (`tandas`, y por tarjeta `tanda` y `estado`); recibos de auditoría en
  `docs/encargos/RECIBOS/*_A<nn>-AUDITORIA/` con su ENCARGO.

## Lo que hay que hacer

1. **Cierre por tandas.** Una tanda está cerrada cuando todas sus tarjetas están `hecha` o `retirada`. El ENCARGO de una
   auditoría declara las tandas que cubre con una línea `Tandas: 2` (o `Tandas: 0, 1`); `codex.mjs auditar` la escribe a
   partir de la tabla (las tandas cerradas que aún no cubre ninguna auditoría). `motivoCierre`:
   - con commits pendientes y alguna tanda cerrada sin auditoría que la cubra → bloquea y pide `auditar`;
   - con commits pendientes y ninguna tanda cerrada sin cubrir → **sin mensaje**, salvo que los pendientes pasen del
     **techo de 50** (decisión del propietario, 13/12/2026; constante con nombre en `ganchos.mjs`) → bloquea y pide `auditar`;
   - una tanda cuenta como «cubierta» solo si una auditoría con `Tandas:` que la incluye tiene REVISION con la línea
     exacta `verificado: SÍ`;
   - los bloqueos por documentación y lint no cambian;
   - mientras corre un `integrar`, nunca pide `auditar`: `codex.mjs integrar` crea al empezar un archivo de bloqueo
     (`.git/n8n-integrando`, con el pid) y lo borra al terminar, también si falla; el gancho y `auditar` lo leen (`auditar`
     se niega mientras exista). No se miran procesos.
2. **D32, sobreconsulta.** En `ctx_execute` con lenguaje distinto del shell, exigir consulta solo si una **escritura**
   tiene por destino una ruta protegida, no porque la ruta aparezca en un texto. Dos casos obligatorios: (a) un texto que
   menciona `docs/DECISIONES.md` y una escritura en otro archivo → no exige; (b) la ruta en una variable y luego la
   escritura, `p=R+'docs/DECISIONES.md'; open(p,'w')` → exige. Si no puedes distinguir los dos con un análisis simple y
   fiable, **quita** la detección para lenguajes distintos del shell y deja solo la puerta del commit (que mira el índice),
   y dilo.
3. **D32, hueco.** Un `ctx_execute` en shell cuyo código cumple `bashProduceResultado` anula la consulta al llegar su
   resultado, igual que el Bash, también si su aviso llega como `<task-notification>`.
4. **Lecciones tras compactar.** Cuando la transcripción registra una compactación (el resumen «This session is being
   continued from a previous conversation»), las ids vistas antes de ella vuelven a poder mostrarse.
5. Actualiza `docs/conocimiento/paginas/ganchos.md` y `gancho-advisor.md` (máximo 60 líneas cada una).

## Comprobación previa

- Rojo actual: `motivoCierre` con pendientes, sin encargos y con la tanda 2 abierta bloquea; el `ctx_execute` de Python
  que solo nombra `docs/DECISIONES.md` en un texto exige consulta; el de shell con `pnpm test` no la anula.

## Archivos que puedes tocar

`herramientas/lib/ganchos.mjs`, `herramientas/lib/ganchos.test.mjs`, `herramientas/lib/normas.mjs`,
`herramientas/lib/normas.test.mjs`, `herramientas/lib/advisor.mjs`, `herramientas/lib/advisor.test.mjs`,
`herramientas/lib/lecciones.mjs`, `herramientas/lib/lecciones.test.mjs`, `herramientas/lib/auditoria.mjs`,
`herramientas/lib/auditoria.test.mjs`, `herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`,
`herramientas/gancho.mjs`, `herramientas/codex.mjs`,
`docs/conocimiento/paginas/ganchos.md`, `docs/conocimiento/paginas/gancho-advisor.md`, `tmp_codex/RESULTADO.md`.

## Tests

- Cierre: tanda abierta con pendientes por debajo del techo → sin mensaje; por encima de 50 → bloquea; tanda cerrada sin
  auditoría → bloquea; auditoría con `Tandas:` pero sin `verificado: SÍ` → no la cubre; cerrada y cubierta por una
  auditoría con `Tandas:` → sin mensaje; archivo de bloqueo de integrar presente → nunca pide auditar y `auditar` se niega; `auditar` escribe la línea `Tandas:`.
- D32: los casos (a) y (b) del punto 2 (o, si quitas la detección, que el commit con la ruta protegida en el índice sigue
  exigiendo consulta);
  `ctx_execute` shell con `pnpm test` → su resultado anula la consulta (también por aviso).
- Lecciones: tras un registro de compactación, una lección ya vista vuelve a salir una vez.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- No se toca `advisor-off` ni su protección ni `.projectmem/`. Solo cambian los archivos permitidos. Ninguna llamada a
  APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
