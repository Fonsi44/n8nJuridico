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

# P1-INVITACION-RECORRIDOS · Canjear las invitaciones en los seis recorridos de incorporación de #0051

Complejidad: media (dos cuentas de prueba, un formulario y cinco invitaciones directas)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Desglose del coordinador del 13/12/2026, #0051. Plan 8 `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:52-57`, D7, D22 y D33 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/trampas-encargos.md` y `docs/conocimiento/paginas/encargos-codex.md:29-35`. `rg -ni 'P1-INVITACION-UI|#0051' docs/` y `pjm search "invitaciones"` (#0035) distinguen la entrega del código de su canje.
- `web/lib/cuenta/despacho.ts:89-97,133-160` solo inserta al miembro cuando este acepta. `web/app/api/despacho/route.ts:5-13` entrega el código en `message` y `web/app/api/cuenta/invitaciones/route.ts:6-18` exige al destinatario autenticado. `web/recorridos/asignaciones.spec.ts:5-23` ya sigue esa secuencia. `web/recorridos/utiles.ts:31-65` termina el segundo factor en el contexto de cada cuenta.
- `docs/encargos/RECIBOS/20261213_G-MFA/REVISION.md:13-16` documenta los seis fallos de invitaciones anteriores a G-MFA y los dos de acceso que corresponden a G-MFA-UI. Esta tarjeta cambia solo recorridos. La pantalla de invitaciones sigue en P1-INVITACION-UI.

## Lo que hay que hacer

1. Conserva los seis casos rojos y todas sus aserciones de negocio. Primero sustituye la preparación incompleta de cada uno por la llamada al ayudante aún ausente. Registra el rojo de `typecheck` y luego implementa la función. Cada titular usa `await conCuenta(page)` o el alta del recorrido existente. Cada invitado conserva su única llamada a `await conCuenta({ request }, correo)` y la identidad devuelta donde se usa. No compartas contextos ni repitas altas.
2. En `web/recorridos/utiles.ts` exporta `invitarYAceptar(titular: APIRequestContext, invitado: APIRequestContext, correo: string, invitarDesdePantalla?: () => Promise<Pick<APIResponse, "status" | "json">>): Promise<void>`. Importa el tipo de Playwright. Sin callback, ejecuta `titular.patch("/api/despacho", { data: { accion: "incorporar", correo } })`. Con callback, usa la respuesta que devuelve y no repitas el PATCH, que invalidaría el primer código. Exige 200 y `message` de tipo string que cumpla `/^[A-Za-z0-9_-]{43}$/` (ruta de canje, línea 6). Canjea una sola vez con `invitado.post("/api/cuenta/invitaciones", { data: { codigo: message } })` y exige 200 antes de continuar. No imprimas el código ni los cuerpos de respuesta. Usa diagnósticos de estado y validez sin incluir su valor.
3. En `clientes.spec.ts:125-132`, `correos.spec.ts:105-114`, `documentos.spec.ts:63-73`, `expedientes.spec.ts:70-84` y `redaccion.spec.ts:97-115` importa el ayudante y sustituye el PATCH de incorporación y su comprobación por `await invitarYAceptar(page.request, request, correo)` en el mismo sitio. Conserva las comprobaciones de 401 antes de identificar al invitado, 404 sin permiso, acceso al compartir o asignar, privacidad del borrador, conflictos y retirada de acceso en los casos donde ya existen. No muevas la incorporación antes de las comprobaciones de acceso ajeno.
4. En `expedientes.spec.ts:48-68` conserva el cambio de nombre y el formulario de `web/componentes/cuenta/Equipo.tsx:45-94`. Tras rellenar el correo, llama al mismo ayudante con un cuarto argumento asíncrono que primero arme `page.waitForResponse` para el método PATCH y el pathname exacto `/api/despacho` con `accion === "incorporar"`, pulse «Añadir miembro» y devuelva esa respuesta. Tras el canje espera `page.reload()` para leer los miembros actuales. Verifica correo y rol, conserva captura, accesibilidad y retirada por diálogo. No tomes como evidencia de alta el aviso del formulario.

## Comprobación previa

- En `main` (`9f5a9dc`) ejecuté `rg -n 'invitarYAceptar|/api/cuenta/invitaciones' web/recorridos/{utiles.ts,clientes.spec.ts,correos.spec.ts,documentos.spec.ts,expedientes.spec.ts,redaccion.spec.ts}`, rc 1. Al separar por `test(` con Node y buscar `accion: "incorporar"` o «Añadir miembro», los seis casos dieron falso para el canje. Empiezan en las líneas 125, 105, 63, 48, 70 y 97 respectivamente, en el orden de los cinco ficheros. La línea 72 está dentro del segundo caso de expedientes. El fallo en navegador consta en el recibo de G-MFA, sin nueva ejecución de navegador en esta comprobación.

## Archivos que puedes tocar

`web/recorridos/utiles.ts`, `web/recorridos/clientes.spec.ts`, `web/recorridos/correos.spec.ts`, `web/recorridos/documentos.spec.ts`, `web/recorridos/expedientes.spec.ts`, `web/recorridos/redaccion.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `pnpm -C web typecheck`, `pnpm -C web lint`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`. Solo cambian ficheros de recorridos, sin fuente de producto puntuable. Las dos ramas del ayudante se prueban en los cinco casos directos y el del formulario.
- `pnpm -C web exec playwright test --list -g 'las fichas siguen los permisos|la asignación al expediente rige el correo|el acceso al contenido depende del expediente|el titular puede incorporar una cuenta|se comprueba el permiso al compartir|el borrador sigue privado al compartir'` debe descubrir exactamente seis. El listado comprueba el descubrimiento. El ejecutor no arranca servidores (regla 8g).
- PENDIENTE DEL COORDINADOR: con los puertos de Playwright reservados para un único carril y el build actual, ejecutar `pnpm -C web exec playwright test -g 'las fichas siguen los permisos|la asignación al expediente rige el correo|el acceso al contenido depende del expediente|el titular puede incorporar una cuenta|se comprueba el permiso al compartir|el borrador sigue privado al compartir'`. Registrar resultado por caso.

## Aceptación

- Las órdenes del ejecutor terminan a cero y el coordinador confirma seis de seis aprobados en navegador, sin omisiones ni cambios de producto, permisos, configuración o controles. El RESULTADO separa el listado de la pasada real. Sin cuentas reales, red externa ni secretos en evidencias.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
