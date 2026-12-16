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

# H16-GANCHOSN — Acreditar el rescate y el diagnóstico en el arnés de #0153

Complejidad: alta (ciclo de vida de procesos y pruebas concurrentes)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Usa el `codex.diff` de `docs/encargos/RECIBOS/20261215_H16-GANCHOSL/`, SHA256 `28a7e2f4b8e36eddcce0c2f2e4780925761914309556a93831fb5dace4ad6127`. Coteja su recibo y comprueba la huella antes de aplicarlo en tu worktree. El diff pasó `git apply --check` sobre `fd8f36c`. Usa la regla aceptada `tmp_codex/mesa-resto/regla-corpus-0153-arnes-l.md`, SHA256 `f0375da7fdf510f37b8db5bd665bbc884a7409cdb428b4794e7d2d8021e5388a`, y los tres archivos de apoyo en `tmp_codex/salidas/`. Coordinación los copia al worktree.

- `resto-l-revision.md` · `2ee26f56c5715ecaff93af7d00d8e22517d26f848ffecbdf430c11678015cdf1`
- `coord-alta.mjs` · `52f04cd4a36aeb693fd50685d11e28d1ff0a7e481c54e6d6e725c6b24110f046`
- `coord-alta.log` · `72f4d9857747c48d84cbd86c20d10e87176a54516d3c3d209b064f74df147380`

## Lo que hay que hacer

Aplica L como base. Deja `herramientas/gancho.mjs` y `docs/conocimiento/paginas/ganchos.md` idénticos al resultado de aplicar su diff. Corrige exclusivamente el arnés de `gancho-pretool.test.mjs` y conserva el corpus de L, la cancelación de sus barreras y los presupuestos vigentes.

1. **Muerte antes del alta.** Acredita que el registro del grupo precede a la primera creación de auxiliares y al cuerpo instrumentado, con una barrera observable antes del alta. El EOF del descriptor puede indicar muerte, error o cierre normal. Exige una confirmación que sobreviva a la muerte del supervisor y limita la vida del líder que todavía no está registrado. El observador independiente acredita la ausencia de alta, de auxiliares creados en ese intervalo y la desaparición del líder y del grupo antes de la salvaguarda externa. Si se termina al líder para forzar el EOF, registra ese estímulo aparte y comprueba por separado la salida acotada del tramo anterior al alta.
2. **Muerte después del alta.** Permite crear el auxiliar tras acreditar el alta. Corta al supervisor mientras siguen vivos el grupo y el auxiliar. El rescate debe recogerlos usando su propio inventario, incluso con el canal ya cerrado. Verifica desde el observador su extinción antes de declarar fin, con el centinela vivo y retirada de los temporales tras recoger las tareas. Usa los límites de L.
3. **Primer envío a un PGID extinguido.** Conserva el historial y retira del inventario activo el grupo cuya extinción se acreditó antes del rescate. Solo ESRCH al sondear acredita ausencia. Mantén otro grupo propio o un descriptor pendiente para forzar la iteración de rescate y simula la reutilización del PGID extinguido con un doble que registra llamadas. Exige cero intentos de señal al identificador retirado. Conserva la deduplicación de `enviados` y acredita que el otro grupo elegible sí se trata. El caso simulado utiliza identificadores y señales registrados por el doble.
4. **Diagnóstico con stderr saturada.** Acredita EAGAIN justo al lanzar el diagnóstico y, mediante observaciones propias de esa fase, su arranque, vencimiento y desaparición. Correlaciona las tres observaciones con el mismo grupo y separa el evaluador. Usa un canal de observación del arnés que siga disponible con stderr saturada y reloj monótono. Conserva código 2 e hitos de 8 s internos, 10 s del cliente y 12 s para el rescate. Demuestra que un rastro con solo la fase del evaluador sería insuficiente, aun si aparecen únicamente caracteres de relleno en stderr.

El observador proporciona evidencia y la salvaguarda externa recoge residuos al fallar una prueba. La finalización del rescate se acredita con observaciones previas a esa salvaguarda. Registra el alcance de cada rojo reproducido sobre L y de su verde sobre N, los grupos observados, los tiempos y la intervención de cualquier salvaguarda.

## Comprobación previa

Registra commit base, huellas y `git apply --check` de L. Aplica en el worktree de N sin modificar el recibo, la rama ni el worktree de L. Coteja antes y después la identidad del contenido de producción y documentación respecto al resultado de aplicar L. No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.

## Archivos que puedes tocar

- `herramientas/gancho.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `herramientas/lib/gancho-pretool.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs`, primero con los casos afectados y después con el archivo completo.
- `GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs`.
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`.
- `node herramientas/saber.mjs lint`.
- `pnpm verificar --sin-mutantes` por la cola vigente. Aplica a cada ejecución el límite de cinco minutos del encargo.

## Aceptación

Los cuatro casos aportan evidencia de orden de alta, recogida antes de la salvaguarda, ausencia de primer envío al PGID extinguido y fase de diagnóstico identificada. Se documentan el centinela, las tareas recogidas y los tiempos conforme al contrato de L. Las dos rutas de producción y documentación coinciden byte a byte con L. El cambio incremental queda en el arnés y el resultado.
