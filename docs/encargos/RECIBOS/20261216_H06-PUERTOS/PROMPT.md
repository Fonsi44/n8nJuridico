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

# H06-PUERTOS · Separar los puertos de Playwright por carril y mantener los orígenes registrados

Complejidad: alta (coherencia entre Next, grabaciones y recorridos en worktrees paralelos)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- La tabla da H06-PUERTOS como lista tras G-MFA-UI, H13-STRYKER-WEB-PUERTA, P1-INVITACION-UI y P1-INVITACION-UIB. El borrador histórico se aceptó, se corrigió al reabrirlo y se aparcó hasta refrescar. La orden actual de coordinación recupera la tarjeta y no hay recibo de ejecución. Parte del `web/playwright.config.ts` actual y conserva la generación de `WEB_MFA_KEY` y del esquema aislado por ejecución.
- Plan 8 `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:40-54`, diseño aprobado en línea 13, plan paralelo `docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md:39-46,70,113` y D7, D27 y D28 en `docs/DECISIONES.md`. `rg -ni 'H06-PUERTOS' docs/` y `pjm search "puertos"` confirman el carril E y la restricción actual. Lee `docs/conocimiento/paginas/trampas-encargos.md`.
- `web/playwright.config.ts:7,23-32,61` fija 3100 y 3199. El receptor de grabaciones usa `web/recorridos/grabaciones.mjs:43` y el taller abre el estado en `web/recorridos/taller/componentes.ts:28`. El OAuth local (`web/lib/cuenta/retorno.ts:3-13`) y `web/recorridos/acceso.local.ts:4-5` tienen orígenes registrados independientes. No los amplíes. `web/pruebas/escucha.test.ts:4-8` preserva los arranques locales de desarrollo.
- PENDIENTE DEL COORDINADOR: antes de ejecutar el cambio, acreditar la pasada base de recorridos del Plan 8 en entorno aislado con la configuración anterior y sin otros carriles activos. Anotar SHA, orden, rc y fallos previos. La regla web 8g reserva los recorridos con servidores para coordinación. Consigna las dependencias y las ramas activas que toquen la configuración antes de integrar.
- PENDIENTE DEL COORDINADOR: encargar al carril A el consumo de `puertosPrueba` en `web/app/api/chat/route.ts:8-12`, que hoy solo admite 3199 con esquema de prueba. Tramita con la mesa del chat. Debe comparar la URL exacta del carril y mantener la denegación de cualquier otro destino, con prueba en A. No habilitar recorridos paralelos hasta integrar ambas partes y repetir la base. El carril E no modifica esa ruta.

## Lo que hay que hacer

1. Empieza por `web/pruebas/puertos.test.ts`. En `web/lib/puertos.ts` exporta `puertosPrueba(carril:string|undefined):Readonly<{web:number,grabaciones:number,baseURL:string,estado:string,chat:string}>` puro, sin dependencias Next ni lecturas al importar. Solo undefined o `'0'` conservan la pareja histórica 3100/3199. A=3101 (`docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md:42`), B=3102, C=3103, D=3104 y E=3105 (líneas 43-46). Propuesta para grabaciones: conserva la diferencia de 99 entre los puertos históricos y suma el mismo ordinal a 3199, obteniendo 3200 a 3204. Rechaza vacío, espacios, minúsculas, números distintos de 0 y cualquier otro valor. Nunca aceptes un puerto o dirección arbitrarios.
2. Deriva `baseURL` como `http://[::1]:<web>`, `estado` y `chat` como `http://127.0.0.1:<grabaciones>/estado` y `http://127.0.0.1:<grabaciones>/api/chat`. Lee `process.env.WEB_CARRIL` al evaluar la configuración Playwright. Usa las salidas exactas en `use.baseURL`, ambos `webServer.url`, la orden de Next con `-H ::1 -p` y `CHAT_API_URL`. Propaga `WEB_CARRIL` resuelto a ambos procesos. Mantén `reuseExistingServer:false`, esquema y almacén aleatorios, claves de prueba, desactivación de servicios y el resto de parámetros.
3. Usa solo sintaxis borrable en `web/lib/puertos.ts`, sin enums, alias de ruta ni imports, para que Node pueda cargarlo directamente. En `grabaciones.mjs` importa `../lib/puertos.ts` con extensión explícita admitida por Node 24. Escucha solo en 127.0.0.1 con la pareja de `WEB_CARRIL`. En `montar`, `web/recorridos/taller/componentes.ts:28` usa `puertosPrueba(process.env.WEB_CARRIL).estado` como destino de `page.goto`. No cambies el puerto local registrado ni el filtro de origen HTTP, ni el comportamiento de `playwright.acceso.config.ts`.
4. En RESULTADO entrega al carril A el contrato exacto `puertosPrueba(process.env.WEB_CARRIL).chat` dentro de la rama de `WEB_ESQUEMA_PRUEBA` y las órdenes para coordinación. Antes del cambio, `node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test` en la base ya construida y aislada. Tras integrar A y E, repetir con `WEB_CARRIL=C` y `WEB_CARRIL=E` en worktrees distintos. Solo coordinación ejecuta estas pasadas. No arranques servidores en este encargo.

## Comprobación previa

- En `e6e2a9d` repetí `for c in C E; do WEB_CARRIL="$c" node --input-type=module -e 'import config from "./web/playwright.config.ts";console.log(process.env.WEB_CARRIL,config.use.baseURL,config.webServer[0].url,config.webServer[1].env.CHAT_API_URL)'; done`. C y E imprimieron ambos `http://[::1]:3100 http://127.0.0.1:3199/estado http://127.0.0.1:3199/api/chat`. Rojo de configuración reproducido sin abrir sockets.

## Archivos que puedes tocar

`web/lib/puertos.ts`, `web/playwright.config.ts`, `web/recorridos/grabaciones.mjs`, `web/recorridos/taller/componentes.ts`, `web/pruebas/puertos.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Prueba las seis parejas y el caso sin variable, exclusividad de los doce puertos derivados, valores inválidos y URLs completas. Importa la configuración con `vi.resetModules()` y restauración del entorno por caso. Comprueba que cada importación conserva un esquema aleatorio y que el valor se propaga al servidor Next y su almacén. Mantén los casos reales de Postgres para los recorridos de coordinación. No crees directorios. Si la configuración crea carpetas al importarse, extrae el cálculo a un helper puro en `web/lib/puertos.ts` y pruébalo. Verifica hosts, orden de Next, propagación y URL del chat sin volcar el entorno. Intercepta `listen` antes de importar el receptor en Vitest para observar puerto y host sin servidor. Comprueba el destino de `montar` mediante un Page de prueba y compilación local del taller. Mantén las pruebas de escucha y retorno.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` y `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/puertos.ts`. Repite la comprobación previa y ejecuta `WEB_CARRIL=C pnpm -C web exec playwright test --list` y `WEB_CARRIL=E pnpm -C web exec playwright test --list`. No imprimas claves del entorno.

## Aceptación

- Órdenes de Tests a 0 y ≥ 85 % para `puertos.ts` (regla 8g). C da 3103/3202 y E 3105/3204 por la regla del paso 1. Solo archivos permitidos. Ninguna llamada a APIs. Diferencia el descubrimiento de recorridos de la ejecución efectiva y no declares resuelta la concurrencia de extremo a extremo sin el cambio del carril A y la evidencia del coordinador.

## Dudas para el coordinador

¿Se valida la separación de la ruta de chat en un encargo A y la asignación de grabaciones por el mismo desplazamiento que los puertos web?

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
