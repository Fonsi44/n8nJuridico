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

# H16-GANCHOSB · El cerrojo de integrar no queda huérfano ni apaga D33

Complejidad: media (dos cerrojos y sus lectores en tres archivos; el diseño está fijado aquí)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging
Plan: herramientas (sin documento de plan; reparación de H16-GANCHOS, 1f553cb)

## Antecedentes

- #0161 (auditoría completa de Claude, 14/12), confirmado también por A19. `integrar` (`herramientas/codex.mjs:598-611`)
  crea `.git/n8n-integrando` con `wx` y el PID, y solo lo borra en `finally` o en `process.once("exit")`. Node no
  emite `exit` con SIGINT, SIGTERM ni SIGHUP por defecto, y SIGKILL tampoco. `integrarTarjetas` crea además el
  directorio `tmp_codex/salidas/.integrar.lock` con `mkdirSync` (`codex.mjs:627-633`), que tampoco se libera.
- Mientras exista `.git/n8n-integrando`: el gancho Stop no exige D33 (`herramientas/gancho.mjs:296`,
  `herramientas/lib/ganchos.mjs:68`), `auditar` se niega (`codex.mjs:92`) y el siguiente `integrar` falla con EEXIST.
  Nadie comprueba si el PID guardado sigue vivo. Un Ctrl‑C o un cierre de terminal en mitad de `integrar` deja D33
  apagado hasta que alguien borra el archivo a mano.
- `docs/conocimiento/paginas/ganchos.md:56` documenta el cerrojo: «Mientras `integrar` mantiene su PID en
  `.git/n8n-integrando`, Stop omite la petición y `auditar` se niega».
- Búsquedas: `rg -i "n8n-integrando|integrar.lock" docs/` → solo ganchos.md:56. `pjm search "cerrojo"` → #0161.
- Sin librerías nuevas: solo Node (`process.kill(pid, 0)`, señales).

## Lo que hay que hacer

1. En `herramientas/lib/auditoria.mjs`, añade y exporta una función pura
   `estadoCerrojo(contenido, vivo)` → `"libre" | "activo" | "huerfano"`:
   `contenido` es el texto del archivo o `null` si no existe; `vivo(pid)` dice si el PID existe.
   `null` → `"libre"`; un entero positivo con `vivo(pid) === true` → `"activo"`; cualquier otro caso (PID muerto,
   vacío, basura) → `"huerfano"`.
   Exporta también `pidVivo(pid)` basado en `process.kill(pid, 0)`: `true` si no lanza o lanza `EPERM`, `false` con
   `ESRCH`.
   Y `integracionActiva(raiz, vivo = pidVivo)`: lee `bloqueoIntegracion(raiz)` y devuelve `true` solo si el estado es
   `"activo"`.
2. `herramientas/gancho.mjs:296` y `herramientas/codex.mjs:92` usan `integracionActiva(RAIZ)` en vez de
   `fs.existsSync(bloqueoIntegracion(RAIZ))`. Un cerrojo huérfano ya no apaga D33 ni bloquea `auditar`.
3. En `integrar` (`codex.mjs:598-611`): antes de crear el cerrojo, si existe y su estado es `"huerfano"`, bórralo y
   escribe en stderr `cerrojo huérfano de integrar (PID <n>) retirado`. Si es `"activo"`, falla como hoy.
   Instala manejadores de SIGINT, SIGTERM y SIGHUP que liberen el cerrojo y el directorio `.integrar.lock` y terminen con
   `128 + número de señal` (130, 143, 129). Quítalos en el `finally`.
   La retirada de un huérfano no puede borrar un cerrojo recién tomado por otro proceso: tras el `wx`, relee el archivo
   y comprueba que contiene tu PID (o retira el huérfano con un `rename` atómico a un nombre propio antes de borrarlo).
   Di en RESULTADO dónde espera `integrar` la verificación (si es `spawnSync`, el manejador no corre hasta que vuelve el
   hijo) y qué pasa con los hijos vivos al liberar por señal.
4. En `integrarTarjetas` (`codex.mjs:627-633`), que solo se llama desde `integrar` (línea 606) y por tanto ya tiene
   `n8n-integrando` tomado: un `.integrar.lock` existente es siempre un resto de una ejecución cortada. Bórralo con
   aviso en stderr y créalo de nuevo. No escribas nada dentro: es el temporal que recibe `integrarLote`.
5. Actualiza `docs/conocimiento/paginas/ganchos.md:56`: el cerrojo solo cuenta si su PID vive; un huérfano se retira
   con aviso; las señales lo liberan.

## Comprobación previa

Rojo observado por un auditor de Claude (14/12) reproduciendo el patrón de `codex.mjs:600-609` en un script aparte:
tras `kill -TERM` y tras `kill -INT` el archivo queda, y un segundo arranque sale con rc 1 (EEXIST). Claude leyó
`codex.mjs:598-611`, `627-633`, `gancho.mjs:292-302` y `lib/ganchos.mjs:62-72` y confirma que ninguno comprueba el
PID. Cotejo: los cinco archivos permitidos cubren los dos cerrojos, sus dos lectores, las pruebas y la página; las
órdenes de «## Tests» son las de la aceptación.

## Archivos que puedes tocar

herramientas/codex.mjs
herramientas/gancho.mjs
herramientas/lib/auditoria.mjs
herramientas/lib/auditoria.test.mjs
docs/conocimiento/paginas/ganchos.md

## Tests

- `herramientas/lib/auditoria.test.mjs`:
  - `estadoCerrojo`: `null` → libre; `"123"` con vivo verdadero → activo; `"123"` con vivo falso → huerfano;
    `""`, `"abc"`, `"-4"` → huerfano.
  - `integracionActiva` con un repo git temporal (sin heredar `GIT_DIR`; quita las variables `GIT_*` del entorno de
    los hijos como hace la fixture de `herramientas/lib/codex.test.mjs:159`): sin archivo → false; con el PID del
    propio proceso → true; con un PID que no existe (lanza un `node -e ""`, espera a que termine y usa su PID) → false.
  - Prueba de señales con un proceso real: un script hijo que importa de `auditoria.mjs` lo necesario y reproduce la
    toma y liberación del paso 3 (o, mejor, una función exportada `tomarCerrojoIntegracion(ruta)` que use `integrar`)
    toma el cerrojo en un directorio temporal y espera; el padre le envía SIGTERM y comprueba que el archivo ya no
    existe y que el código de salida es 143. Repite con SIGINT (130).
- Órdenes que deben salir a 0: `node --test herramientas/lib/auditoria.test.mjs`, `node --test herramientas/lib/*.test.mjs`
  (todas; hoy 352) y `node herramientas/saber.mjs lint`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Solo cambian los archivos permitidos.
- Un cerrojo con PID muerto ya no apaga D33 (`gancho.mjs`), no bloquea `auditar` y lo retira el siguiente `integrar`
  con aviso; SIGINT, SIGTERM y SIGHUP liberan los dos cerrojos.
- Ninguna prueba existente se modifica para que pase; si alguna tiene que cambiar, explícalo en RESULTADO.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
