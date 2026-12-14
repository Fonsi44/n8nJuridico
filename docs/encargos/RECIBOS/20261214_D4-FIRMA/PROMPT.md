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

# D4-FIRMA · Preparar la descarga del escrito para que el abogado lo firme en AutoFirma

Complejidad: media (confirmación ligada al texto, descarga y comprobación con el PDF real)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Lee `docs/superpowers/plans/2026-12-13-despacho.md:11-29,85-96`, sin spec propia, `docs/empresa/plan-de-empresa.md:169,553,602`, D7, D27, D34 y D35. Cotejo prepara el archivo. El abogado lo revisa, firma y valida fuera de la aplicación con su certificado. Solo escritos y consultas sintéticos.
- `rg -ni 'AutoFirma|firma electrónica' docs/` lleva a `docs/conocimiento/paginas/despacho-normas.md:22-23` y `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:208-232`. `pjm search "AutoFirma"` sin coincidencias, `pjm precheck web/componentes/redaccion/Exportar.tsx` sin avisos. Lee `docs/conocimiento/paginas/trampas-encargos.md`, incluida la alerta dentro de su diálogo. Antes de programar consulta las guías locales de Next sobre componentes cliente.
- `web/componentes/redaccion/Redactor.tsx:162-173` ya entrega a `Exportar` el escrito actual, la composición y el contexto de acceso. `web/componentes/redaccion/Exportar.tsx:20-83,85-169` distingue descarga local y copia en nube. `web/lib/redaccion/impresion.ts:14-44` da la vista imprimible con referencias y sin pregunta privada. `web/componentes/redaccion/Copia.tsx:23-45` enseña cómo representarla.
- `web/app/api/expedientes/[id]/exportar/route.ts:9-39` solo admite `pdf` y `docx`. `web/lib/expedientes/api.ts:9-24` comprueba origen y sesión, `web/lib/redaccion/exportar.ts:9-18` exige permiso del expediente y sus citas, `web/lib/redaccion/pdf.ts:32-57` genera el PDF A4. Reutiliza el contrato íntegro. `web/lib/redaccion/borradores.ts:16` atribuye las citas al cargar la ficha. `web/lib/redaccion/exportar.ts:17` y `web/lib/redaccion/atribucion.ts:7-20` vuelven a consultar la fecha de copia al emitir el PDF. Puede cambiar entre ambos momentos.
- PENDIENTE DEL PROPIETARIO: firma y comprobación externas del ejemplo sintético por el abogado en su equipo con su certificado propio. Ejecutores y coordinación no intervienen en certificados, llavero, cuentas ni prestadores. PENDIENTE DEL PROPIETARIO: solo si lo exige un piloto, aprobar el gasto en prestador cualificado tras D0-FIRMA. Fuera de este encargo.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto. Empieza por la prueba roja que busca «Preparar para AutoFirma» en el diálogo «Exportar escrito» y demuestra que ni abrir ni revisar descarga nada. Mantén las props de `Exportar`. Añade ese botón solo en el destino «Descargar» (`medio === "local"`), junto a Word y PDF. Conserva su comportamiento, los bloqueos por escrito vacío, operación en curso y `ocupado`, y la selección de nube. Ningún destino de nube ofrece firma.
2. En el mismo diálogo abre una revisión accesible por teclado con encabezado «PDF sin firmar», texto y referencias de `vistaEscrito(documento)`, incluido lo aún sin guardar. Explica que se excluyen adjuntos, que la descarga sale sin firma y que debe abrir el PDF en AutoFirma, revisarlo, firmarlo con su certificado y validar el resultado antes de entregarlo. Advierte de forma visible que se está revisando el texto y que la fecha de la copia puede cambiar al exportar. Pide comprobar referencias y fecha en el PDF descargado antes de firmarlo. No prometas que la vista coincida con el PDF. Mantén los identificadores públicos del BOE en las referencias. Nunca muestres preguntas, identificadores internos, autor ni ayudas privadas. Ante `ErrorDeImpresion` muestra su mensaje en `role="alert"` y permite volver sin confirmar. Ofrece «Volver» y «Confirmar y descargar PDF sin firmar». Al volver recupera el foco. Conserva Cerrar y Escape. No abras otra aplicación.
3. Extiende internamente `descargar(formato: Formato, paraFirma = false)` y `guardar(datos: Blob, formato: Formato, paraFirma = false)`. Solo la confirmación de la revisión vigente llama a `descargar("pdf", true)`. Una única petición local `POST /api/expedientes/{id}/exportar` con JSON exacto `{ escrito, formato: "pdf" }`. No incluyas `documento`, datos de firma ni campos nuevos. Mantén la exclusión de doble clic con el controlador. Para esta descarga exige 200, tipo base `application/pdf` y cuerpo no vacío. Guarda el mismo blob, sin transformar, como `escrito-para-firmar.pdf`. Mantén `escrito.pdf` en la cabecera del servidor y en PDF ordinario. Anuncia en `role="status"` que se inició la descarga del PDF sin firmar. Retira el enlace y revoca la URL con la demora existente (`Exportar.tsx:20-28`).
4. Cierra la revisión, invalida la confirmación y descarta respuestas tardías al volver, cerrar, desmontar o cambiar de destino, expediente, escrito, contenido imprimible o contexto de acceso (`nube.acceso`, `compartido` y `version`). Haz lo mismo si pasa a `ocupado` o queda sin apartados con contenido. En ambos casos impide la petición antes de confirmar y anula cualquier descarga en curso. Compara valores, no identidad de objetos. Aborta lo pendiente, incluida la espera de `blob()`. Una respuesta anterior nunca puede guardar, anunciar ni desbloquear una solicitud nueva. Conserva el aviso validado del servidor para errores HTTP y usa el error neutro actual ante red, JSON inválido, tipo incorrecto o cuerpo vacío. Permite reintentar mediante otra confirmación. Sin persistencia, telemetría ni registros de datos del escrito. Sin llamadas externas, firma simulada, sello, certificado ni cambios en las rutas o permisos.
5. Amplía el recorrido de exportación existente con el mismo asunto sintético. Separa el nombre sugerido local de la cabecera del servidor. Compara los bytes guardados con los de la respuesta de esa misma petición y lee el PDF con `leerPdf`. Conserva los casos actuales. En RESULTADO deja los pasos reproducibles desde la apertura del diálogo hasta obtener el PDF sintético para la comprobación externa, sin adjuntar datos ni alegar validez jurídica.

## Comprobación previa

En `main` `76d9e67` ejecuté `rg -ni 'autofirma|firma electrónica|prepararFirma|para firmar' web/{lib,componentes,app,pruebas,recorridos}`, rc 1, sin coincidencias. En `Exportar.tsx:143-160` solo hay Word y PDF. `node herramientas/codex.mjs carriles` dio 2105 rutas, 0 sin asignación única. El generador ya funciona. Esta orden desde la raíz dio `%PDF- 1 true`, rc 0 (cabecera, páginas y texto recuperado), sin guardar nada ni probar firma alguna.

```sh
(cd web && TSX_DISABLE_CACHE=1 node --import tsx -e 'const {nuevoEscrito,componer}=require("./lib/redaccion/escrito.ts"),{crearPdf}=require("./lib/redaccion/pdf.ts"),{leerPdf}=require("./pruebas/exportados.ts");const e=nuevoEscrito();e.titulo="Caso ficticio";e.apartados[0][0].texto="Prueba de firma local";crearPdf(componer(e,[])).then(async b=>{const p=await leerPdf(b);console.log(b.subarray(0,5).toString(),p.length,p.flat().some(x=>x.texto.includes("Prueba de firma local")))})')
```

## Archivos que puedes tocar

`web/componentes/redaccion/Exportar.tsx`, `web/pruebas/firma.test.tsx`, `web/recorridos/exportacion.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Coordinación ya ha instalado las dependencias con `pnpm install --frozen-lockfile --offline`. No reinstales, no descargues nada y no uses red externa.
- `firma.test.tsx` prueba `Exportar.tsx` con jsdom, diálogo y fetch de prueba como `web/pruebas/cuenta-mfa-ui.test.tsx:26-43`. Usa `nuevoEscrito` y `componer` reales, con y sin notas. Cubre vacío, ocupado, varios apartados, contadores, cambios sin guardar, datos privados ausentes, revisión fallida, volver, foco, cierre y reapertura, cambio a nube y regreso, Word y PDF ordinarios. Comprueba URL, cuerpo, método, señal, un solo POST tras doble clic, blob intacto, nombre, revocación y ausencia de otros envíos. Comprueba el aviso sobre referencias y fecha, el id público BOE y la ausencia del interno. Cambia a ocupado y a escrito vacío por separado con la revisión abierta antes de confirmar (cero peticiones) y durante la petición (abortada y sin descarga). Cierra tanto durante `fetch` como durante `blob()`, reabre y confirma otra solicitud. Fuerza la resolución de la anterior sin que su `finally` habilite la nueva mientras sigue pendiente. Prueba respuestas diferidas incluso tras abortar y cambio de contexto, errores 400/401/403/404/422, respuesta inesperada, cuerpo vacío, fallo de red y reintento. Acota alertas y estados al diálogo. Restaura DOM, temporizadores y dobles. Usa `{ timeout: 35_000 }` en cada prueba pesada de montaje, espera y descarga (precedente `tests/indice/embeber.test.ts:119`).
- `exportacion.spec.ts:49-149` prueba `Exportar.tsx` contra servidor real con cuenta, título, cita, identificador público y fecha de copia de la nota en el PDF emitido (sin exigir coincidencia con el día de la vista) y conclusión, sin adjunto ni nombre de expediente. Añade teclado, comprobación accesible y ausencia de desbordamiento en los anchos ya usados en las líneas 100-104. Conserva no-store, autorización con 404 para ajeno, origen, rechazo de citas ajenas y el aviso de cambios sin guardar. `web/pruebas/exportacion.test.ts:51-103` y `web/pruebas/exportados.ts:25-48` son referencia para contenido y lectura del PDF.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/firma.test.tsx pruebas/exportacion.test.ts`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/redaccion/Exportar.tsx` y `pnpm -C web exec playwright test --list`. Solo listado de navegador, sin arrancar servidores.
- PENDIENTE DEL COORDINADOR: con compilación actual y puertos reservados, `pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts` y `pnpm -C web exec playwright test`.
- PENDIENTES DEL PROPIETARIO: registrar por separado la firma y la comprobación externas por el abogado, con versión y plataforma de AutoFirma, sin identidad ni material del certificado.

## Aceptación

Órdenes a cero, ≥ 85 % de mutación en `Exportar.tsx` sin contar tiempos agotados (D27, regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`). Solo archivos indicados. Coordinación verifica ambos recorridos y suite completa antes de integrar. La descarga local queda diferenciada de una firma. La prueba del plan de empresa sigue abierta hasta constatar firma y validación externas sobre el PDF preparado.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
