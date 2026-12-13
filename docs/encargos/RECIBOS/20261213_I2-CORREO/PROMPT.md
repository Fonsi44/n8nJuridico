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

# I2-CORREO · Retirar el permiso de Gmail y mantener .eml y Outlook por mensaje

Complejidad: alta (retirada de permisos antiguos, importación por Graph y procedencias históricas)
Carril: D
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 7 `docs/superpowers/plans/2026-12-13-integraciones.md:13-24,46-49,64-65`, diseño aprobado sin spec propia, `docs/empresa/plan-de-empresa.md:554,623,635` y verificación I0 `docs/empresa/fuentes/2026-12-13-verificacion-i0.md:10-15,29-31`. D2, D3 y D7 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'gmail.readonly|I2-CORREO' docs/` confirma la retirada y `pjm search "I2-CORREO"` no dio coincidencias.
- `web/lib/integraciones/servicios.ts:59-79,160-197` ofrece ambas lecturas. `web/lib/integraciones/activas.ts:2-3` permite reactivarlas por bandera. `web/lib/integraciones/oauth.ts:51-60,75-83` usa el catálogo tanto para autorizar como para retirar. `web/app/integraciones/page.tsx:71-77` mantiene visibles las conexiones antiguas para desconectarlas. `web/lib/integraciones/credenciales.ts:79-82` comprueba disponibilidad antes de leer el permiso.
- `web/app/expedientes/[id]/page.tsx:37` filtra con `integracionActiva` y `web/app/api/expedientes/[id]/correos/importar/route.ts:10-18` la comprueba antes de descargar. Esas rutas son de C. `web/lib/correo/contrato.ts:5,19,25,39,51` y `web/migraciones/016_correos.sql:15-22` incluyen procedencias anteriores. `web/lib/documentos/correos.ts:25-45,89` verifica el original y sus adjuntos.
- PENDIENTE DEL PROPIETARIO: cuentas, autorización, CASA o gasto si los pilotos requieren sincronización. Nada de ello se activa. PENDIENTE DEL COORDINADOR: confirmar versión y disponibilidad de Graph antes de usarlo con cuentas externas, retirar `WEB_GMAIL` de ejemplos y coordinar textos legales con E. Aquí conserva solo el contrato Graph local ya implementado.

## Lo que hay que hacer

1. Empieza por Vitest en esquema aislado (`web/pruebas/aislamiento.ts`). En `activas.ts` mantén la firma y false incondicional para `nombre.toUpperCase() === 'GMAIL'`, incluso con `WEB_GMAIL=1`. Conserva el comportamiento exacto de todas las demás banderas. En `servicios.ts` elimina el ámbito restringido y deja la ficha `google/gmail` exclusivamente para retirar concesiones históricas, con `alcance: ""`, detalle «La importación directa está retirada. Puede desconectar el permiso anterior e importar archivos .eml.» y `disponible` siempre falso para ella. `configurarPermiso` debe rechazar ese servicio antes de componer ninguna URL. Ni alta, ni canje pendiente, ni renovación, ni lectura. Conserva el comportamiento del DELETE autenticado (`web/lib/integraciones/retirada.ts:17-35`). Prueba que retirar Gmail retira también las demás conexiones de Google de ese sujeto en esa cuenta, sin tocar las de otras identidades. Sin borrar datos por migración. Con `alcance: ""` prueba que POST no está disponible, que un canje pendiente se descarta antes del intercambio y que `accesoVigente` devuelve null también para una conexión histórica. No modifiques las rutas ni el mecanismo de retirada.
2. En `web/lib/correo/buzon.ts` conserva las firmas públicas de `urlConsulta`, `urlOriginal` y `descargarMensaje`. Para un servicio distinto de `outlook` rechaza con `DocumentoInvalido("No disponible.",404)` antes de resolver acceso, construir la URL o usar la red. Sustituye `raiz` por la constante única de Outlook `const raiz = "https://graph.microsoft.com/v1.0/me/messages"`, sin `Record<ServicioCorreo, …>`. Retira por completo el host, consulta, rama de selección, descarga raw y decodificación exclusivos de Gmail. Mantén `ServicioCorreo`, los nombres y los esquemas históricos. La ruta existente devuelve 404 para un intento Gmail bien formado con o sin Outlook activo. No cambies esa ruta.
3. Outlook sigue apagado salvo `WEB_OUTLOOK=1`. Conserva `https://graph.microsoft.com/Mail.Read` delegado y la selección por un Message-ID validado. Contra `https://graph.microsoft.com/v1.0/me/messages` exige `$filter` por `internetMessageId`, `$select=id,internetMessageId`, `$top=2` para detectar ambigüedad y `Prefer: IdType="ImmutableId"`. Acepta exactamente una coincidencia literal y sin `@odata.nextLink`. Descarga solo `/<id codificado>/$value`. Mantén los límites del original y JSON, redirecciones denegadas, revalidación de recurso y versión del permiso antes de ambas lecturas y bajo bloqueo al guardar (`buzon.ts:10-58,72-80,104-120` y `entrada.ts:10-42`). Conserva el 409 por cambio de permiso, 413 por tamaño y 404 para expediente ajeno.
4. Mantén el .eml local y sus adjuntos, el original cifrado, comprobación del identificador y alta atómica sin duplicados. En `cotejo.test.ts:140-169` sustituye la concesión nueva a Gmail por una procedencia sintética histórica en `origenes_correo` dentro del esquema desechable. Quita de ese test las dos asignaciones a `process.env.WEB_GMAIL` y el guardado con `servicio: "gmail"`. Para crear el original cifrado guarda primero el mensaje local mediante el repositorio. Con `transaccion` en la base desechable inserta la procedencia histórica por SQL con `INSERT INTO origenes_correo (despacho_id,expediente_id,correo_id,servicio,id_externo,importado) SELECT despacho_id,expediente_id,id,'gmail',$2,creado FROM correos WHERE id=$1`, usando el id recién creado y un UUID sintético. Retira en esa misma transacción solo la procedencia local de ese correo de prueba. Importa después el mismo mensaje por Outlook de prueba. Verifica una ficha, ambas procedencias y copia abrible sin exponer cabeceras. No llames a `permisoDePrueba` para Gmail.
5. Actualiza recorridos sin rebajar aserciones. En `buzon.spec.ts` exige ausencia del radio Gmail, 404 al intento y ausencia de alta del proveedor, incluso con conexiones activadas. Mantén los dos estados de Outlook, consentimiento, errores y accesibilidad. En `permisos-pendientes.spec.ts:41-56,79` pasa captura y foco a Outlook y exige un icono por opción más el local. En `integraciones.spec.ts:244,266,286-292,299,310` para cuenta nueva activa exige 13 filas (14 actuales menos Gmail), seis de Google con dos botones Conectar y cuatro desactivadas, siete de Microsoft sin cambios. Apagadas siguen dos. Conserva las regresiones de retirada antigua.

## Comprobación previa

- En `f7eec03` ejecuté `rg -n 'gmail\.readonly' web/lib`, rc 0 y coincidencia en `web/lib/integraciones/servicios.ts:65`. La prueba de ausencia falla en la base. `rg -c '^    servicio:' web/lib/integraciones/servicios.ts` devolvió 14. La ficha histórica permanece en el catálogo, solo cambia el recuento visible en alta nueva. No hubo consultas a proveedores.

## Archivos que puedes tocar

`web/lib/integraciones/activas.ts`, `web/lib/integraciones/servicios.ts`, `web/lib/correo/buzon.ts`, `web/pruebas/buzon.test.ts`, `web/pruebas/conexiones.test.ts`, `web/pruebas/cotejo.test.ts`, `web/recorridos/buzon.spec.ts`, `web/recorridos/permisos-pendientes.spec.ts`, `web/recorridos/integraciones.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `conexiones.test.ts` cubre activas y servicios con y sin banderas, variantes de mayúsculas, retirada de permiso antiguo en la cuenta propia, rechazo de autorización y regresión de los otros servicios. `buzon.test.ts` pasa los casos positivos y carreras de permiso a Outlook, comprueba los tres rechazos de Gmail, selección inexistente, múltiple, paginada o discordante y tamaño al límite y en exceso. Comprueba con un mensaje sintético identificable que ningún mensaje de error ni `DocumentoInvalido` contiene bytes del mensaje y que el 404 de Gmail no incluye el identificador consultado. Para la selección y tamaño extrae funciones puras que se puedan probar en el propio módulo si hace falta, sin desactivar `permitirProveedor` ni simular una integración real. `cotejo.test.ts` cubre historial. Conserva la suite de `correos.test.ts` para .eml, adjuntos, aislamiento y cifrado.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `pnpm -C web mutar --mutate 'lib/integraciones/activas.ts,lib/integraciones/servicios.ts'`, `pnpm -C web mutar --mutate 'lib/correo/buzon.ts'` y `pnpm -C web exec playwright test --list`. No arranques servidores. El listado solo comprueba descubrimiento.

## Aceptación

- Órdenes a cero, ≥ 85 % por fuente puntuable (regla 8g), `rg -n 'gmail\.(readonly|send|modify|compose)|Mail\.(Send|ReadWrite)|gmail\.googleapis\.com' web/lib web/app` sin coincidencias (rc 1). No se crea ningún envío de correo. Si se pide después, será otra tarjeta, con aprobación explícita de cada mensaje y el ámbito sensible `gmail.send`. Sin red externa, sincronización, cambios de controles, registros de datos de cliente ni ficheros fuera de la lista. RESULTADO separa pruebas locales, recorridos pendientes del coordinador y falta de verificación con cuentas reales. Lista como pendiente del coordinador `web/app/legal/[pagina]/page.tsx:72-73`, que sigue diciendo «Lectura de Gmail y Outlook».

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
