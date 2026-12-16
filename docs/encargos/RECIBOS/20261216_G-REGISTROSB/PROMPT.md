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

# G-REGISTROSB — Registrar fallos del servidor web con campos permitidos

Complejidad: alta (privacidad y seguridad de los registros del servidor en dos fronteras)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0170 (`pjm search 'web no registra errores'`). La política funcional G-REGISTROS está en el Plan 3, fase G, y se implementó en el núcleo con `815d8a1`. El origen directo de `conCuenta` y de su 503 es `73a2039`, anterior a la tabla. Este encargo aplica esa política en los puntos comunes de la web. Lee la regla de lista permitida de G-REGISTROS en la fase G de `docs/superpowers/plans/2026-12-12-motor-expedientes.md` y D24 y D27 en `docs/DECISIONES.md` y la guía de instrumentación de la versión instalada de Next.js en `node_modules/next/dist/docs/app/api-reference/file-conventions/instrumentation.md`.

Los fallos capturados por `conCuenta` y los manejadores citados terminan en `web/lib/http.ts:7`. Las excepciones que Next.js captura fuera de esa frontera tienen su propio punto de instrumentación. Los dos puntos están dentro del carril E y permiten cubrir las rutas consumidoras desde su entrada existente.

El inventario previo de llamadas directas a `fallo(..., 503)` comprende los manejadores de autenticación, chat web, copia (colección y detalle), invitaciones, MFA (gestión y restablecimiento), despacho, agenda, documentos, escrito, reunión, bloques de normas y sesión. Las rutas que delegan también pasan por `fallo` en `web/lib/expedientes/api.ts` (`conCuenta` y sus consumidores), `web/lib/cuenta/acceso.ts` (`/api/cuenta` y `/api/sesion`), `web/lib/integraciones/importar-documento.ts` (importadores Google Drive y OneDrive) y `web/lib/integraciones/oauth.ts` (gestión de proveedor y selectores cuando fallan dentro de `conCuenta`, y configuración de la conexión). En rojo, verifica las llamadas y los retornos propagados, y deja en el resultado la lista comprobada y cualquier diferencia con este inventario.

## Lo que hay que hacer

1. Añade un registro JSON limitado a eventos de servidor. Para una respuesta de fallo 5xx emitida por `fallo`, registra un nombre fijo de evento y el estado HTTP numérico. Para un error capturado por Next.js, exporta `onRequestError` desde el archivo de instrumentación en la raíz de web y registra un nombre fijo y, si se usa el tipo de ruta en `sitio`, admite solo `render`, `route`, `action` y `proxy`, según los tipos de Next.js instalados. Omite `sitio` con cualquier otro valor, incluido texto que parezca un identificador. Comparte en web la emisión del registro entre ambos puntos. Estos campos permiten distinguir un 503 controlado de un error del servidor capturado por Next.js.
2. Mantén fuera de los registros el error recibido y cualquier dato de la petición o respuesta. En particular, el mensaje, clase sin validar, traza, causa, consulta, ruta concreta, URL, cuerpo, cabeceras, credenciales e identificadores de cuenta o recurso nunca entran en la construcción del registro. Mantén los cuerpos, estados y cabeceras HTTP de los consumidores. Los 4xx previstos quedan fuera del registro 5xx. El registro se emite solo en servidor y una incidencia en él no interrumpe la respuesta.
3. Prueba los dos puntos productivos con valores sintéticos trazables en mensaje, cuerpo, ruta, cabeceras y propiedades del error. Coteja la lista exacta de claves y valores admitidos. Una prueba de ruta con cuenta y expediente de Postgres real, en esquema aleatorio y con timeout propio de 30 s, debe conservar lectura correcta y 404 por recurso fuera del ámbito. Usa una frontera de prueba que haga fallar la operación atendida por `conCuenta` para comprobar 503, `Cache-Control` y un solo evento. Comprueba directamente el callback productivo de Next.js también con un tipo de ruta inesperado. Con un sumidero que lanza, coteja que `fallo` devuelve el mismo estado, cuerpo y cabeceras, y que `onRequestError` termina sin propagar la excepción del sumidero. Conserva el build de web.

## Comprobación previa

Sonda Node de solo lectura sobre `fallo` real transpilada en memoria con un mensaje sintético. Devolvió 503 y `Cache-Control: private, no-store`, con cero llamadas al sumidero de errores frente a una esperada. La búsqueda de entradas de Next.js no encontró `web/instrumentation.ts` ni un callback `onRequestError`.

## Tests

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/errores-web.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/http.ts,lib/registro-servidor.ts`

## Archivos que puedes tocar

- `web/instrumentation.ts`
- `web/lib/http.ts`
- `web/lib/registro-servidor.ts`
- `web/pruebas/errores-web.test.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

La respuesta 503 controlada y la excepción capturada por Next.js producen un evento del servidor con los campos permitidos. Las respuestas HTTP conservan su contrato con el sumidero normal y con uno que lanza. El callback termina sin propagar el fallo del sumidero y el inventario acredita las rutas directas y delegadas. Registra el rojo, el verde y al menos el 85 % de mutación en cada fuente que entra en el patrón vigente. El archivo raíz de instrumentación se comprueba por su callback y el build.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
