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

# P1-INVITACION-UI · Mostrar la invitación una sola vez y permitir que la acepte el destinatario

Complejidad: alta (dos cuentas, contrato de uso único, estado de interfaz y recorridos compartidos)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Plan 8 `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:55-59,86-88`, diseño aprobado en línea 13, D7, D27 y D35 en `docs/DECISIONES.md`. `rg -ni 'P1-INVITACION-UI|invitación' docs/`, `pjm search "invitación"` y `docs/encargos/RECIBOS/20261213_A13-AUDITORIA/REVISION.md:13` explican #0035. Lee `docs/conocimiento/paginas/trampas-encargos.md`.
- El plan ya refleja el contrato de producción. El titular **emite** con `PATCH /api/despacho` (`web/app/api/despacho/route.ts:5-14`, `web/lib/cuenta/despacho.ts:89-97,126-135`). El destinatario **canjea** con `POST /api/cuenta/invitaciones` (`web/app/api/cuenta/invitaciones/route.ts:6-21`, `despacho.ts:139-163`). `web/recorridos/asignaciones.spec.ts:5-13` ya usa ambos en ese orden. No hace falta modificar ese recorrido. El código caduca en 24 horas (`web/migraciones/022_e_cuentas_verificadas.sql:15`).
- `web/componentes/cuenta/Equipo.tsx:14-40,54-58,127-130` pierde la respuesta de éxito y anuncia incorporación. `web/app/despacho/page.tsx:65-82` ya monta Equipo y muestra colaboraciones. Conserva rutas, permisos y contratos. Base del refresco `main` (`0ad5ca6`). G-MFA, G-MFA-RECUPERACION y G-MFA-UI integradas. La orden de coordinación del 14/12 adelanta esta interfaz a la de recuperación. Parte de `Equipo.tsx` tal cual, sin controles de restablecimiento. `docs/encargos/RECIBOS/20261213_G-MFA-UI/REVISION.md:8-10` documenta 145 de 146 recorridos en el worktree de esa revisión. Solo falló `expedientes.spec.ts:48` (#0051).
- `docs/encargos/RECIBOS/20261213_P1-INVITACION-RECORRIDOS/REVISION.md:8-19` acredita cinco de los seis recorridos de #0051 tras `7b2e7c0`. Quedó el caso de la pantalla en `web/recorridos/expedientes.spec.ts:48-78`. `web/recorridos/utiles.ts:31-65` ya completa el segundo factor con `conCuenta`, devolviendo solo la identidad al dar el correo. En `utiles.ts:67-84` ya existe `invitarYAceptar(titular,invitado,correo,invitarDesdePantalla?)`, que comprueba ambos estados 200 y canjea por API. No dupliques el ayudante.

## Lo que hay que hacer

1. Empieza por `web/pruebas/cuenta-invitaciones-ui.test.tsx` en jsdom. Copia el patrón de `web/pruebas/cuenta-mfa-ui.test.tsx:22-43`. Crea `const pedir = vi.fn<typeof fetch>()`. En `beforeEach` limpia los mocks, reinicia `pedir` y usa `vi.stubGlobal('fetch',pedir)`. Copia los dos métodos de las líneas 32-38.

```ts
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};
```

   En `afterEach` ejecuta `cleanup()` y `vi.unstubAllGlobals()`. Monta `Equipo` y exige que al pulsar «Crear invitación» se envíe `{accion:'incorporar',correo}` mediante PATCH al despacho. No presupongas que el destinatario ya está registrado.
2. En `Equipo.tsx` separa el resultado de `solicitar` por acción. Solo en incorporar acepta exactamente 200 y el objeto estricto `{message:codigo}` con `/^[A-Za-z0-9_-]{43}$/` (`route.ts:6` de invitaciones). Entrega el valor al componente de invitación, nunca al mensaje general ni al historial. Elimina `anunciar("Miembro añadido al equipo.")` de `Equipo.tsx:57`. Aplaza `formulario.reset()` hasta tener el código validado. Si falta o hay error conserva el correo. Conserva renombrado y retirada. Si la respuesta de incorporación es inválida o no es 200, usa un mensaje local sin interpolar el cuerpo. Evita el refresco automático de `useCambio` para esta acción. Sustituye la ayuda de `Equipo.tsx:127-130` por «Se genera un código de un solo uso para que la persona lo acepte con su cuenta». No actualices la lista como si el destinatario hubiera aceptado.
3. En `web/componentes/cuenta/Invitaciones.tsx` exporta `InvitacionCreada` con props `{codigo:string,alCerrar:()=>void}` y `CanjearInvitacion` sin props. Presenta el código una vez en el diálogo «Invitación creada», en un campo de solo lectura «Código para compartir» con selección manual y botón «Copiar código» solo por acción explícita. Explica «Comparta el código con la persona invitada. Caduca en 24 horas. Crear otra invitación para el mismo correo anula la anterior». No simules envío de correo. Al cerrar, pulsar Esc, comenzar otra emisión o desmontar, descarta el código y restaura el foco. No lo incluyas en URL, almacenamiento, actividad, logs, errores, nombres accesibles de botones ni capturas.
4. Monta también el canje en Equipo. Campo «Código de invitación» con `autoComplete="off"`, botón «Aceptar invitación». Recorta espacios exteriores y valida el mismo formato antes de hacer POST JSON solo con `{codigo}` bajo la sesión del destinatario. Con 200 y el objeto estricto `{message:"Se ha incorporado al despacho."}` limpia, anuncia y refresca con `router.refresh()`. Al fallar no anuncies incorporación. Para 403 o cualquier otro estado distinto de 200 y 400, incluido 401 o 503, muestra solo «No se pudo aceptar la invitación. Inténtelo más tarde.». Usa el mismo mensaje para un 200 mal formado o fallo de red. El canje responde 400 para código mal formado, caducado o usado. Usa «La invitación no es válida o ha caducado.» en todos esos casos, también en la validación local y para un destinatario distinto. Nunca muestres texto de error libre de la respuesta. Descarta datos tras completar o cancelar, controla doble clic, fallo de red y respuesta tardía. Mantén mensajes de estado accesibles y etiqueta de formulario.
5. En `web/recorridos/expedientes.spec.ts:48-78` conserva el nombre del caso y el renombrado. Usa `page` para el titular y `browser.newContext({baseURL})` con otra página para la persona invitada, cierra el segundo contexto en `finally`. Haz `conCuenta(page)` y `conCuenta(otra,correo)`. Abre «Mi despacho» con las dos sesiones. En este caso sustituye `invitarYAceptar` y la lectura del cuerpo del PATCH por la emisión y el canje reales en pantalla. El titular escribe en «Correo del miembro», pulsa «Crear invitación» y obtiene el código visible de «Código para compartir». Comprueba solo el formato mediante un booleano y cierra el diálogo. Antes de aceptar, recarga y comprueba ausencia del correo en `.miembros-despacho`, no en la actividad, que sí registra el destinatario. Con la otra cuenta canjea en «Código de invitación». Comprueba la colaboración «Estudio del Prado». Conserva el código en una variable de la prueba, nunca en una aserción ni en un mensaje. Vuelve a escribirlo en «Código de invitación», pulsa «Aceptar invitación» y espera `role=alert` con «La invitación no es válida o ha caducado.». Tras recargar en la cuenta del titular comprueba el nuevo miembro. Mantén las pruebas de accesibilidad y retirada y comprueba que al recargar la otra cuenta desaparece la colaboración.
6. Aplica al caso sensible el patrón de `web/recorridos/cuenta.spec.ts:17-32` para evitar captura automática, vídeo, traza y volcado accesible incluso al fallar, sin afectar a los otros casos ni importar un spec. Mantén el código solo en memoria de la prueba, sin interpolarlo en errores o aserciones. Conserva `captura(page,"despacho")` y `accesible(page)` una vez cerrada la invitación y vaciado el campo de canje. No cambies los casos por API de `clientes.spec.ts:132`, `correos.spec.ts:112`, `documentos.spec.ts:73`, `expedientes.spec.ts:92` y `redaccion.spec.ts:115` ni los 404 y la asignación explícita de asuntos. No se elimina ni se debilita ninguna aserción de `.miembros-despacho`, de retirada ni de acceso por permisos.

## Comprobación previa

- Ejecuté en `0ad5ca6` (rc 0).

```text
node herramientas/codex.mjs carriles
2044 rutas, 0 sin asignación única
```

- `carriles` comprueba rutas versionadas. Además crucé `git worktree list --porcelain -z` con el último `INICIO.json` por `creado_utc` de cada worktree existente y apliqué `archivosDe` al `ENCARGO.md` correspondiente, según `herramientas/codex.mjs:52-59,152-168`. Ningún otro worktree vivo lista `web/recorridos/expedientes.spec.ts`. Siete comprobados, ninguno sin recibo, incluidos A11-AUDITORIA, A12-AUDITORIA, A13-AUDITORIA, A14-AUDITORIA, D3-CLIENTES, F2-COMPARADOR y G-PROXY. `comprobarEncargo` con las reservas devolvió `[]`.
- En `main` (`0ad5ca6`) ejecuté `rg -n 'api/cuenta/invitaciones|Canjear' web/componentes/cuenta`, rc 1. `rg -n 'Añadir miembro|Miembro añadido al equipo|Incorporar una cuenta|Correo del miembro' web/pruebas web/recorridos` encontró solo `expedientes.spec.ts:58,66`. `rg -n 'invitarYAceptar' web/recorridos` confirmó los cinco consumidores y la llamada de pantalla de línea 59. La primera comprobación de interfaz exige mostrar el código y conservar la lista previa. El fallo observado es estructural, sin iniciar navegador ni abrir cuentas.

## Archivos que puedes tocar

`web/componentes/cuenta/Equipo.tsx`, `web/componentes/cuenta/Invitaciones.tsx`, `web/pruebas/cuenta-invitaciones-ui.test.tsx`, `web/recorridos/expedientes.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Vitest para Equipo y ambos componentes con los contratos HTTP exactos, resultado mal formado, estado de lista, copia rechazada, cierre con teclado, sustitución y olvido del código, error de red, 400, 401, 403, 503, envío único y refresco. En una prueba exige la ausencia de «Miembro añadido» y «El acceso se activa al añadirla», que el correo no se borra antes de recibir un código válido y que el diálogo emite el evento de cierre y descarta el código. Prueba que un cuerpo con un marcador sintético de error no llega a la interfaz, tampoco con 403. Regresión de renombrar y retirar. Ejecuta las pruebas reales existentes de `cuenta-invitaciones.test.ts` junto con la suite completa.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-invitaciones.test.ts pruebas/cuenta-recuperacion.test.ts` (sin editar las dos regresiones del servidor), `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/Equipo.tsx,componentes/cuenta/Invitaciones.tsx` y `pnpm -C web exec playwright test clientes.spec.ts correos.spec.ts documentos.spec.ts expedientes.spec.ts redaccion.spec.ts -g 'las fichas siguen los permisos|la asignación al expediente rige|el acceso al contenido depende|el titular puede incorporar|se comprueba el permiso al compartir|el borrador sigue privado' --list`. El listado debe enumerar los seis casos de #0051. Ejecuta también `pnpm -C web exec playwright test --list` para contrastar el total sin lanzar servidores.
- PENDIENTE DEL COORDINADOR: con la build actual y los puertos reservados, ejecuta `pnpm -C web exec playwright test clientes.spec.ts correos.spec.ts documentos.spec.ts expedientes.spec.ts redaccion.spec.ts -g 'las fichas siguen los permisos|la asignación al expediente rige|el acceso al contenido depende|el titular puede incorporar|se comprueba el permiso al compartir|el borrador sigue privado'` y verifica los seis, incluidos clientes y documentos. A continuación ejecuta la suite completa con `pnpm -C web exec playwright test`. Si el total difiere del recibo, identifica los casos nuevos o ausentes sin retirar ningún caso.

## Aceptación

- Órdenes a 0 y ≥ 85 % por componente (regla 8g). Nada en el historial o almacenamiento con el código. Canje antes de incorporar, permisos del asunto independientes. Solo archivos permitidos. Sin proveedores externos ni servidores. En RESULTADO distingue recorridos enumerados y ejecutados. Coordinación acredita en navegador la lectura del código visible, el canje por la otra cuenta, la retirada y 146 de 146 recorridos antes de cerrar #0051. El listado y el recibo histórico no acreditan el resultado actual.
- No partas la tarjeta. Si se agota el margen, entrega primero `Invitaciones.tsx` con su prueba y dilo en RESULTADO, indicando qué falta sin declarar la aceptación.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
