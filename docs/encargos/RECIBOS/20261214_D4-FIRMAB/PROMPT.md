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

# D4-FIRMAB · Cancelar la descarga anterior al reabrir y conservar nombre y foco entre destinos

Complejidad: alta (cierre nativo diferido, descarga en curso y estado del selector)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación prioritaria de D4-FIRMA sobre la entrega de `firma-pdf`, base `d3baea1`. Conserva su diff completo en las tres rutas, incluidos los cambios de pruebas. Parte del parche que deje aplicado coordinación. Si solo encuentras la base sin el parche o faltan rutas, documenta el bloqueo en RESULTADO sin reconstruirlo, alterar el índice ni tocar otro árbol. Lee `docs/encargos/RECIBOS/20261214_D4-FIRMA/{ENCARGO.md,RESULTADO.md}` del recibo facilitado por coordinación. Coordinación adelantó los tres hallazgos de la revisión en la orden de reparación del 14/12 y confirmó en Chrome ambos fallos de reapertura con cierre nativo, fetch y blob sintéticos. Coteja también `REVISION.md` del mismo recibo cuando esté disponible.
- Rigen `docs/superpowers/plans/2026-12-13-despacho.md:11-29,85-92`, `docs/empresa/plan-de-empresa.md:169,553,602`, D7, D27, D34 y D35. Sin spec independiente. `rg -ni 'AutoFirma|firma electrónica' docs/` lleva a `docs/conocimiento/paginas/despacho-normas.md:22-23`. `pjm search "D4-FIRMA"` recoge la pasada con conectores sintéticos y la validación externa. `pjm precheck web/componentes/redaccion/Exportar.tsx` sin avisos. Lee `docs/conocimiento/paginas/trampas-encargos.md` y las guías locales de Next sobre componentes cliente. Solo datos sintéticos.
- En la entrega, `web/componentes/Dialogo.tsx:21,33,45-50` delega en el cierre nativo. `web/pruebas/firma.test.tsx:42-48,356-397` emite `close` inmediatamente y oculta el intervalo entre el cierre y el evento. `web/componentes/redaccion/Exportar.tsx:49-108,316-376` liga la vigencia al controlador y a `open`. Al reabrir antes del evento vuelve a ser verdad `open` con el controlador anterior.
- `Exportar.tsx:210-248,325-337,364-374` cambia la clave de todo `Opciones`. Desmonta `Destinos` y `Copia` al cambiar de medio. `web/componentes/integraciones/Destinos.tsx:18-32` ya identifica los radios por servicio. `web/componentes/redaccion/Copia.tsx:48-68,100-106` guarda el nombre en estado local y separa `RevisionSalida` por servicio, nombre, versión y acceso. `web/lib/salidas/contrato.ts:66-73` forma el nombre en destino. `web/recorridos/escrito-nube.spec.ts:45-79` exige conservarlo al cambiar de Google a Word.
- PENDIENTE DEL PROPIETARIO: D4-FIRMA-VALIDACION, firma y validación externas por el abogado en su equipo con el PDF sintético y su certificado propio. Registrar por separado resultado, versión y plataforma de AutoFirma, sin identidad ni material del certificado. Cualquier prestador cualificado exige piloto, D0-FIRMA y aprobación de gasto. Ejecutor y coordinación no intervienen en certificados, llavero, cuentas ni prestadores.

## Lo que hay que hacer

1. TDD en español y TypeScript estricto. Demuestra los tres fallos sobre la entrega antes de corregir `Exportar.tsx`. Mantén las props públicas. No cambies `Dialogo`, `Copia`, `Destinos`, `RevisionSalida`, `escrito-nube.spec.ts`, configuraciones, API ni permisos. Conserva todos los casos y garantías de D4-FIRMA. Registra por separado en RESULTADO lo reproducido, las correcciones y las pruebas reservadas a coordinación.
2. En la acción de apertura de «Exportar» invalida sincrónicamente la sesión anterior, aborta la preparación previa incluso en `blob()` y crea una sesión nueva en «Descargar», sin revisión, confirmación, bloqueo ni mensajes heredados. Hazlo aunque `abierta` siga a `true` y los valores del escrito coincidan. No esperes el evento. En `alCerrar` ignora el `close` diferido si `ventana.referencia.current?.open` indica que el diálogo está de nuevo abierto. Un cierre efectivo por Escape, «Cerrar» o fondo debe seguir limpiando y cancelando. Un diálogo cerrado nunca descarga. Respeta la exclusión de una copia de nube en curso.
3. Distingue la sesión y la petición vigente por identidad. Comprueba su vigencia tras cada espera y antes de guardar o publicar errores y estados. Una resolución o rechazo anterior, incluido su `finally`, nunca descarga, crea URL, muestra avisos ni libera o aborta la petición nueva. Conserva la cancelación al volver, cerrar, desmontar, cambiar de medio o variar por valor el id, escrito, vista imprimible, acceso, compartición o versión. Lo mismo al pasar a ocupado o quedar sin contenido, antes de confirmar y durante la operación. Una copia equivalente de las props conserva la revisión. Mantén el bloqueo de doble clic y el reintento por nueva confirmación.
4. Mantén montado el selector durante los cambios de medio y la misma instancia de `Copia` entre nubes dentro de la apertura. Limita la invalidación por cambios de contexto a la preparación local. Si usas una clave de sesión, cámbiala solo al abrir. Conserva el mismo nodo del radio seleccionado sin forzar el foco después del cambio. Google Docs → Word en OneDrive debe conservar el nombre editado y aplicar la extensión del destino. Mantén aislada la autorización de cada destino. Una revisión de nube no autoriza otra, y al volver a «Descargar» se exige volver a preparar y confirmar. Sin persistencia añadida.
5. Conserva «Preparar para AutoFirma» solo en local, la revisión «PDF sin firmar» con `vistaEscrito(documento)`, texto aún sin guardar y referencias públicas del BOE. Sin adjuntos, preguntas ni identificadores internos. Mantén el aviso de que la fecha de copia puede cambiar y deben comprobarse referencias y fecha en el PDF emitido (`web/lib/redaccion/borradores.ts:16`, `exportar.ts:17` y `atribucion.ts:7-20` del mismo directorio). Mantén `ErrorDeImpresion` en alerta sin confirmación, «Volver» con recuperación del foco y las instrucciones de revisión, firma y validación externas. No prometas igualdad de la vista con el PDF.
6. Solo «Confirmar y descargar PDF sin firmar» vigente llama a `descargar("pdf", true)`. Un único `POST /api/expedientes/{id}/exportar` con `{ escrito, formato: "pdf" }`. Mantén `guardar(datos: Blob, formato: Formato, paraFirma = false)` y la validación de 200, tipo base `application/pdf` y cuerpo no vacío. Mismo blob sin transformar como `escrito-para-firmar.pdf`, cabecera `escrito.pdf`, enlace retirado, revocación al minuto y aviso de inicio de descarga (`Exportar.tsx:21-45,76-101`). Mantén Word y PDF ordinarios, los errores HTTP validados y el aviso neutro para fallos de red, JSON inválido, tipo o cuerpo inesperados. Respeta sesión, origen, pertenencia y citas, con 404 para lo ajeno. Sin registro de datos, envíos externos, firma simulada ni apertura de otra aplicación.

## Comprobación previa

- Ejecuté `shasum -a 256 docs/encargos/RECIBOS/20261214_D4-FIRMA/codex.diff` y `git -C /Users/fonsi/Documents/n8nJuridico-wt-firma-pdf diff --cached --binary | shasum -a 256`. Ambas dieron `d2609509cd42e8e96c8309e16bd842f446fad186a22f799619520b2d6807ebc1`. `git diff --name-status` vacío en la entrega. `node herramientas/codex.mjs carriles` dio 2143 rutas, 0 sin asignación única en `main` `c2113fd`.
- Rojo observado desde `web` de la entrega con `TSX_DISABLE_CACHE=1 node --import tsx -` en memoria, jsdom y Testing Library, `nuevoEscrito` y `componer` de `firma.test.tsx:62-72`, `Copia` real con contexto de router sintético, fetch y clic interceptados. Para cada espera (`fetch` y `blob`), confirmar, «Cerrar» con `this.open = false` y `setTimeout(() => this.dispatchEvent(new Event("close")), 0)`, reabrir sin avanzar reloj, resolver lo anterior y entregar el evento. En ambas, `abortada: false` al reabrir, un clic de `escrito-para-firmar.pdf` y diálogo abierto con cero radios. El sondeo imprime observaciones, rc 0. No se descargó ningún archivo real.
- En ese montaje con dos editores y versión, enfocar y seleccionar Google Docs, escribir «Informe de consulta», enfocar y seleccionar Word web y luego Descargar. En la entrega, `isConnected=false` y `document.activeElement.tagName=BODY` para los tres radios. Word mostró «Escrito.docx». Repetí con `git show d3baea1:web/componentes/redaccion/Exportar.tsx` transpilado en memoria. Tres radios conectados, foco `INPUT` y «Informe de consulta.docx».
- Registros de coordinación en `tmp_codex/salidas/coord-e2e.LkyYUh/` de la entrega, leídos con `rg -n 'escrito-nube.spec.ts:64|Informe de consulta.docx|Escrito.docx|[0-9]+ (failed|passed)' {foco,nubes,completa}.log` y `cat codigos.txt` en esa carpeta. Focal sin conexiones 5/5, rc 0. Con conexiones simuladas 4/5, rc 1, `nubes.log:21-54` confirma el nombre perdido. La primera suite completa dio 144 correctas y 2 fallidas (`completa.log:166-222`, expedientes y visor, rc 1). Consígnalas por separado sin atribuirles causa ni modificar esos archivos. La mesa no arrancó servidores ni ejecutó Playwright.

## Archivos que puedes tocar

`web/componentes/redaccion/Exportar.tsx`, `web/pruebas/firma.test.tsx`, `web/recorridos/exportacion.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- `firma.test.tsx` prueba `Exportar.tsx`. Conserva el cierre inmediato y añade cierre diferido con temporizadores falsos en ambos puntos de espera. Asegura que la primera operación sí llegó a cada espera. Reabre antes del evento, exige aborto inmediato, revisión descartada, cero clics y opciones utilizables tras el evento. Repite con una nueva preparación confirmada aún pendiente. Resuelve o rechaza la antigua incluso tras aborto y entrega su `close`. El botón sigue bloqueado, el estado «Preparando PDF…» y la señal nueva intactos. Solo la segunda descarga una vez al resolver. Sin reapertura, verifica cierre efectivo y cancelación. Restaura DOM, temporizadores y dobles.
- Sustituye la marca estática de `firma.test.tsx:10-12` por una prueba que detecte el desmontaje. Si el alias `@/` impide importar `Copia` en Vitest (`RESULTADO.md` de D4-FIRMA, Encontrado), usa un doble local con `useState("Escrito")`, campo editable, nombre por destino y estado de revisión aislado por servicio. No guardes el nombre fuera del componente. Usa `Destinos` real, versión presente y dos editores. Comprueba nombre y extensión, ausencia de autorización arrastrada y de peticiones, vuelta a local sin confirmación, radio original conectado, marcado y con foco después de enfocarlo y seleccionarlo. La comprobación de `Copia` real la hace también el recorrido intacto. Conserva errores, cancelaciones, privacidad y descargas anteriores. Acota estados y alertas al diálogo. Cada prueba pesada usa `{ timeout: 35_000 }` (`firma.test.tsx:17`).
- Amplía `exportacion.spec.ts:94-188` con teclado real cuando `PRUEBA_CONEXIONES=1`. Desde «Descargar» enfocado, pulsa `ArrowRight` a Google Docs, `ArrowRight` a Word en OneDrive y dos veces `ArrowLeft` para regresar (`web/lib/salidas/escrito.ts:25-33` y `web/lib/integraciones/servicios.ts:81-94`). Comprueba selección y foco tras cada paso, sin volver a enfocar por código. Al salir de la revisión local y volver, no queda confirmación. Sin conexiones, conserva el flujo local. Mantén Tab, Intro, Escape, Cerrar, accesibilidad y ausencia de desbordamiento en los tres anchos, cambios sin guardar, cotejo de bytes de la misma respuesta, nombre y cabecera, lectura del PDF, fecha de copia emitida, BOE, privacidad, no-store, origen, permisos y citas.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/firma.test.tsx pruebas/exportacion.test.ts`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/redaccion/Exportar.tsx` y `pnpm -C web exec playwright test --list`. Solo listado de navegador, sin arrancar servidores.
- PENDIENTE DEL COORDINADOR: con compilación vigente, puertos reservados y entorno sintético de `web/playwright.config.ts:5-8,20-65` (grabaciones locales y `WEB_MOTOR=0`), ejecutar `PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts`, `PRUEBA_CONEXIONES=1 pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts` y `PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test`. Sin cuentas ni proveedores reales.

## Aceptación

Órdenes del ejecutor a cero y ≥ 85 % de mutación en `Exportar.tsx` sin contar tiempos agotados (D27, regla 8g en `herramientas/lib/codex.mjs:21-23` y `docs/conocimiento/paginas/redactar-encargos.md:24`). Solo las rutas indicadas. Antes de integrar, coordinación verifica los dos focales y la suite de navegador completa. Registra en RESULTADO los rojos y verdes, los límites del doble si se usa y los pasos para obtener el ejemplo sintético. Sigue abierta la validación externa del propietario.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
