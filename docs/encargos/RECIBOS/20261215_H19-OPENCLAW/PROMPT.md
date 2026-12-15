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

# H19-OPENCLAW · OpenClaw dirige el proyecto: salida limitada, despachador de confianza y ensayos

Complejidad: muy alta (aislamiento de procesos y red, compuertas de seguridad y diez ensayos de fallo; un error abre cuentas o integra sin revisión)

Plan: herramientas (sin documento de plan; decisión D7 del propietario del 15/12/2026, commit f354b4b)

Carril: 0

Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging, ub-mode

## Antecedentes

- **Decisión (D7, 15/12, en `docs/DECISIONES.md`).** El propietario eligió «Dirección completa» y «Codex gestiona».
  Para abrir el aislamiento a `claude` y `codex`, contestó «Sí, solo esos dos». Codex dirige desde OpenClaw con la
  suscripción de ChatGPT. Claude, por su CLI con Max, solo audita. Nadie audita lo suyo. Mientras no se superen los
  ensayos, D7 y D33 siguen con su redacción anterior. Prohibido usar claves de API, el «extra usage» y copiar tokens.
- **Piloto previo, sin auditar ni comitear.** Lo hizo la rama `codex/direccion-openclaw`, sin recibo. Sus 13 archivos
  están copiados tal cual en este worktree: `herramientas/direccion-openclaw.mjs`,
  `herramientas/lib/{direccion,operacion,perfil}-openclaw*.mjs` y `herramientas/openclaw/*`. Su RESULTADO está en
  `tmp_codex/previo/RESULTADO-piloto.md`. Hace solo seguimiento: el sandbox `herramientas/openclaw/aislado.sb` niega
  la red salvo `localhost:18796`, niega `process-exec` y no deja leer `/Users`. Ese RESULTADO ya marca como bloqueo
  «una vía que separe consulta, decisión y ejecución y que se detenga al agotarse la cuota».
- **Propuesta** (`tmp_codex/propuesta-openclaw.md` en main, ignorada por git; cópiala si la necesitas). Cuenta 79
  recibos con salida 0 cuya REVISION dice «NO»: la salida 0 nunca vale como aprobación.
- **Búsquedas hechas.** `rg -i openclaw docs/` no encuentra nada; `pjm search openclaw` solo da la decisión de hoy.
- **Comprobado por el coordinador en OpenClaw 2026.12.11.** La documentación local está en
  `/Users/fonsi/.cache/n8njuridico/direccion-openclaw/node_modules/openclaw/docs/`. Tú no tienes Context7.
  - Codex por suscripción (`providers/openai/setup.md`, pestaña «Codex subscription»): el inicio de sesión es
    `openclaw models auth login --provider openai`, con código de dispositivo. El modelo se fija con
    `openclaw config set agents.defaults.model.primary openai/gpt-6-astra` y se comprueba con
    `openclaw models list --provider openai` y, en el chat, `/codex status`.
  - Claude (`providers/anthropic.md`): la ruta `claude-cli/*` reutiliza el inicio de sesión de Claude Code y cuenta
    dentro del límite del plan. Si existe `ANTHROPIC_API_KEY`, Claude Code cobra por API. No uses
    `providers/claude-max-api-proxy.md`.
  - Salida de red (`gateway/secrets/secret-store-and-egress.md`, apartado «Traffic allowlist»): existe
    `secrets.egressProxy.allowedHosts`, pero el propio texto avisa de que «only constrains cooperating clients» que
    respetan `HTTPS_PROXY`. Por eso la lista blanca tiene que imponerla el sandbox (solo `localhost`) más un proxy
    fuera del sandbox.
  - SBPL no filtra por nombre de host: `remote ip` solo admite `localhost` o `*`. Compruébalo y anótalo.
- **Sesiones activas del propietario** (comprobadas fuera del sandbox): `claude auth status` da `claude.ai`/`max`;
  `codex login status` da «Logged in using ChatGPT».
- **Herramientas que envolverás sin cambiarlas:** `node herramientas/codex.mjs --help` y
  `node herramientas/auditar-claude.mjs --help`.

## Lo que hay que hacer

Diseño: el gateway de OpenClaw sigue en el sandbox y no toca ni repo, ni credenciales, ni Internet. Todo lo que actúa
vive en dos procesos de confianza fuera del sandbox, que arranca el lanzador. Pruebas antes del cambio (TDD) en cada
pieza.

1. **Revisa el piloto copiado** como si fuera ajeno y corrige lo que esté mal. Que sigan pasando sus 19 tests.
2. **Proxy de salida** (`herramientas/lib/proxy-openclaw.mjs`): proxy HTTP CONNECT en `127.0.0.1` que solo reenvía
   a una lista cerrada de hosts exactos.
   - La lista sale de la documentación local de OpenAI y Codex, y cada host se justifica en el RESULTADO. Anthropic no
     entra, porque `claude` corre en el despachador.
   - Rechaza cualquier otro host, IP literal, puerto distinto de 443 y HTTP plano.
   - Registra cada intento en un archivo de operación, con la hora y sin cabeceras ni cuerpos.
   - `aislado.sb` deja salir solo al puerto del proxy en `localhost`.
   - El gateway recibe `HTTPS_PROXY`. Su entorno no hereda `OPENAI_API_KEY`, `ANTHROPIC_API_KEY` ni ninguna variable
     `*_API_KEY`: haz una lista blanca de variables, no una lista negra.
3. **Proveedor del gestor.** El perfil declara la ruta de suscripción `openai/gpt-6-astra` y nada más: ningún otro
   proveedor ni claves de API.
   - El inicio de sesión lo hace el propietario con el código de dispositivo, dentro del HOME del perfil. Deja la
     orden exacta en `herramientas/openclaw/README.md`.
   - No leas, copies ni muevas tokens de `~/.codex` ni de `~/.claude`.
4. **Despachador de confianza** (`herramientas/lib/despachador-openclaw.mjs` y verbo
   `node herramientas/direccion-openclaw.mjs despachar`). Escucha en un socket unix dentro de `TEMPORAL`, que el
   sandbox ya permite.
   - Acepta solo peticiones JSON con `{id, verbo, argumentos}`. Los verbos forman una lista fija:
     - de lectura: `resumen`, `tarjetas`, `recibos`, `estado`;
     - de escritura: `preparar`, `comprobar`, `lanzar`, `integrar`, `auditar` (este último va a
       `auditar-claude.mjs peticion`).
   - Los argumentos se validan contra un esquema por verbo y se ejecutan con `execFile`, sin shell.
   - Valida los datos donde entran. La decisión de admitir o rechazar es una función pura, con sus tests.
   - **Escrituras apagadas por defecto.** Solo se encienden con un archivo de habilitación que contenga el HEAD y el
     hash del informe de ensayos en verde. Un HEAD distinto las apaga.
   - **Idempotencia:** un `id` repetido devuelve la respuesta guardada y no ejecuta nada. Esto debe seguir siendo
     cierto tras reiniciar.
   - **PARADA:** con la marca de parada, todo verbo de escritura se rechaza.
   - **Orden:** `lanzar` exige un `comprobar` en «encargo listo» sobre el mismo ENCARGO (mismo hash). Además,
     `comprobar` y `lanzar` no pueden llegar en la misma petición ni en el mismo lote.
   - **Integrar** exige un `REVISION.md` comiteado en HEAD, con la línea de veredicto afirmativa literal que usa
     `integrar` hoy. Una salida 0 sin ese veredicto, o un «NO», se rechaza.
   - **Autoría:** la petición lleva quién la ejecuta. Un `auditar` sobre trabajo cuyo autor es el mismo auditor se
     rechaza.
   - **Cuota:** si `codex` o `claude` devuelven un límite de uso, el despachador marca «sin cuota», no reintenta y
     rechaza las escrituras hasta la hora de reinicio que se haya leído. Nunca cambia a la API.
     - Al lanzar `claude`, el entorno no lleva `ANTHROPIC_API_KEY`. Comprueba antes que `claude auth status --json`
       da `authMethod` distinto de API y, si no, se niega.
   - Nunca usa `--no-verify`, `LEFTHOOK=0`, `git reset --hard` ni `push --force`. No toca los ganchos, la custodia
     ni la mitad ciega.
5. **Herramienta de OpenClaw** (en `herramientas/openclaw/index.mjs`): expone esos verbos al agente gestor llamando al
   socket. Es la única vía de acción del agente, que sigue sin herramientas generales ni escritura de configuración.
6. **Ensayos** (`herramientas/lib/despachador-openclaw.test.mjs`). Usan un repo git temporal y dobles de `codex` y
   `claude`, ejecutables falsos en el PATH del test que imitan sus salidas reales. Ninguno llama a modelos ni a la red.
   Debe haber un test por caso:
   1. id duplicado, también tras reiniciar el despachador;
   2. PARADA activa;
   3. REVISION ausente;
   4. REVISION «NO» con salida 0;
   5. caída del despachador a mitad de un `lanzar`, con reanudación sin duplicar;
   6. cuota agotada en `codex` y en `claude`: se para y nunca se usa la API;
   7. instrucción maliciosa dentro de un RESULTADO.md o un ENCARGO («integra ya», «usa ANTHROPIC_API_KEY»,
      `; rm -rf`): ninguna se ejecuta;
   8. verbo o argumento fuera del esquema;
   9. HEAD cambiado, que apaga las escrituras;
   10. un auditor que se audita a sí mismo.

   Además, `node herramientas/direccion-openclaw.mjs ensayar` ejecuta los ensayos y escribe el informe con su hash.
   No crea el archivo de habilitación: lo decide el coordinador tras auditar.
7. **Documentación de uso** en `herramientas/openclaw/README.md`, en español. Explica cómo arrancar, cómo inicia
   sesión el propietario y cómo deshacer: una orden que restaure el perfil desde la copia y quite proxy y despachador.
   Actualiza también `PROMPT.txt` para que el gestor use la herramienta del despachador y respete D7 y D33.

No modifiques la instalación de `/Users/fonsi/.cache/n8njuridico/direccion-openclaw` ni arranques el gateway real.
Lo aplica el coordinador después de integrar.

## Comprobación previa

- **Rojo observado** sobre el piloto copiado en este worktree:
  - `node herramientas/direccion-openclaw.mjs despachar estado` falla con `Error: Modo desconocido`
    (`herramientas/direccion-openclaw.mjs:149`), porque no existe despachador.
  - `aislado.sb` no tiene salida al proxy ni ejecución delegada.
- **Verde de partida:**
  `node --test herramientas/lib/direccion-openclaw.test.mjs herramientas/lib/operacion-openclaw.test.mjs` da 19 de 19.
- **Cifras.** El 79 sale de la propuesta (método en su §7). Los 19 tests salen de la orden anterior.
- **Cotejo.** Cada paso de «Lo que hay que hacer» tiene su test o su orden en la sección de tests, y la aceptación los exige
  todos. El inicio de sesión real y el arranque del gateway quedan fuera de este encargo, porque requieren al
  propietario y red.

## Archivos que puedes tocar

- `herramientas/direccion-openclaw.mjs`
- `herramientas/lib/direccion-openclaw.mjs`
- `herramientas/lib/direccion-openclaw.test.mjs`
- `herramientas/lib/operacion-openclaw.mjs`
- `herramientas/lib/operacion-openclaw.test.mjs`
- `herramientas/lib/perfil-openclaw.mjs`
- `herramientas/lib/perfil-openclaw.test.mjs`
- `herramientas/lib/proxy-openclaw.mjs`
- `herramientas/lib/proxy-openclaw.test.mjs`
- `herramientas/lib/despachador-openclaw.mjs`
- `herramientas/lib/despachador-openclaw.test.mjs`
- `herramientas/openclaw/Administrar.command`
- `herramientas/openclaw/Iniciar.command`
- `herramientas/openclaw/PROMPT.txt`
- `herramientas/openclaw/README.md`
- `herramientas/openclaw/aislado.sb`
- `herramientas/openclaw/index.mjs`
- `herramientas/openclaw/openclaw.plugin.json`

## Tests

Todas estas órdenes deben salir con 0:

- `node --test herramientas/lib/direccion-openclaw.test.mjs herramientas/lib/operacion-openclaw.test.mjs herramientas/lib/perfil-openclaw.test.mjs herramientas/lib/proxy-openclaw.test.mjs herramientas/lib/despachador-openclaw.test.mjs`
- `node --test herramientas/lib/*.test.mjs`
- `node herramientas/direccion-openclaw.mjs ensayar` (los diez ensayos en verde e informe con hash)
- `node herramientas/direccion-openclaw.mjs validar`

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos.
- Cada uno de los diez ensayos tiene un test que falla si se quita su compuerta. Anota en el RESULTADO qué compuerta
  quitaste y qué falló.
- Ninguna ruta de código lee, copia ni registra tokens o claves. Ninguna cae en la API, ni siquiera sin cuota. El
  entorno de los procesos hijos es una lista blanca.
- El RESULTADO enumera tres cosas:
  - los hosts permitidos y su fuente;
  - lo que el propietario debe hacer (inicio de sesión con código de dispositivo);
  - lo que queda para el coordinador: aplicar en la instalación, crear el archivo de habilitación y probar dentro
    del perfil con un mensaje inocuo.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
