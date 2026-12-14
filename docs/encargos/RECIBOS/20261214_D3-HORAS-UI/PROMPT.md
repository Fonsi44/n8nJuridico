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

# D3-HORAS-UI · Registrar partes y revisar la minuta desde la ficha del asunto

Complejidad: alta (cronómetro restaurable, selección, revisión y descarga privada)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- D3-HORAS integrada en `76ebe25`. Plan 6 `docs/superpowers/plans/2026-12-13-despacho.md:13-29,75-77`, plan de empresa `docs/empresa/plan-de-empresa.md:167` y D7, D27, D34 y D35 en `docs/DECISIONES.md`. Lee `docs/conocimiento/paginas/despacho-normas.md:17-19` y `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'D3-HORAS-UI|minuta por asunto|cronómetro' docs/superpowers/plans/2026-12-13-despacho.md` identifica la separación. `pjm search "D3-HORAS"` sin coincidencias.
- Base `main` (`ea1f9dc`) tras D3-CLIENTES y `web/migraciones/027_c_conflictos.sql`. La página actual `web/app/expedientes/[id]/page.tsx:20-56` obtiene el expediente dentro de `paginaPrivada` y monta `FichaAsunto`, `Conflictos` y `Asunto` en ese orden. `web/pruebas/clientes-conflictos-ui.test.tsx:53-57` protege los tres montajes. No cambies la revisión de conflictos ni los avisos de `web/componentes/clientes/Conflictos.tsx:194-224`. `docs/encargos/RECIBOS/20261213_D3-CLIENTES/REVISION.md:8-9` registró 145 de 146 en su worktree, con el fallo conocido de invitación #0051. No es una ejecución de este encargo.
- `docs/encargos/RECIBOS/20261213_D3-HORAS/REVISION.md:8-19` confirma los partes cifrados y la exportación en céntimos. La 025 ya pertenece a D3-HORAS. PENDIENTE DEL PROPIETARIO: validación fiscal y jurídica antes de uso real. PENDIENTE DEL COORDINADOR: acordar formato con el programa receptor. Solo pruebas sintéticas. No incorpores facturación, impuestos, numeración fiscal, servicios externos ni envío automático.

## Lo que hay que hacer

1. Empieza por `web/pruebas/despacho-horas-ui.test.tsx` en jsdom con el patrón de `web/pruebas/expedientes-ficha.test.tsx:1-52`. Prueba el componente y su montaje en la página, registra el rojo y avanza por ciclos. Lee en las guías locales de Next las páginas con parámetros asíncronos y los límites entre componentes de servidor y cliente.
2. En `web/componentes/despacho/HorasAsunto.tsx` exporta el componente cliente `HorasAsunto({expediente}:{expediente:Expediente})` con `import type` de `web/lib/expedientes/contrato.ts:79-85,111-118`. En la página limita el cambio a importar `HorasAsunto` desde `../../../componentes/despacho/HorasAsunto` y añadir `<HorasAsunto key={"horas-" + id} expediente={expediente} />` justo después del cierre de `Asunto` en línea 52 y antes de cerrar el fragmento en 53. Conserva íntegramente `paginaPrivada`, parámetros asíncronos, lecturas, permisos, orden, props y claves de los tres componentes existentes, sin mover controles. No añadas un GET en el servidor. Reutiliza el patrón de sección de `web/componentes/expedientes/FichaAsunto.tsx:195-246`, controles y clases existentes. Botón «Horas y minuta» accesible por teclado con estado de expansión. Al abrir haz GET privado con `cache:"no-store"` a `/api/expedientes/` más el id codificado más `/horas`. Descarta los datos anteriores al cambiar de asunto, acceso o estado compartido. Aísla el estado interno por esos tres valores como en `web/componentes/clientes/Conflictos.tsx:218-224`, sin tocar ese archivo.
3. Valida en zod la respuesta `{accesoEsperado,compartidoEsperado,partes}` y cada parte `{id,version,concepto,fecha,tarifaCentimosHora,modalidad,inicio,fin,segundos}` de `web/lib/despacho/horas.ts:26-56,104-127`. UUID para id, versión y acceso. Distingue `manual` con inicio y fin null y segundos positivos, `cronometro` activo con inicio ISO, fin y segundos null, y `cronometro` cerrado con ambos instantes y segundos positivos. Antes de mostrar o reutilizar cualquier GET validado exige `accesoEsperado === expediente.acceso` y `compartidoEsperado === expediente.compartido` (`web/lib/despacho/horas.ts:122-126`). Si cualquiera difiere, aunque las props sigan iguales, descarta partes, selección, revisión y alcance. Indica «Recargue la ficha del asunto» y bloquea todo POST hasta recargar y obtener un GET concordante. La clave del componente por sí sola no detecta esta divergencia. No clasifiques los manuales como abiertos. Muestra los partes propios de la respuesta en su orden. Indica «Solo se muestran sus horas de este asunto». No importes `horas.ts` en cliente, contiene dependencias de servidor.
4. Cada cambio hace POST JSON a la misma ruta. Incluye siempre `accesoEsperado` y `compartidoEsperado` del último GET validado. No envíes cuenta ni despacho. Sigue la unión estricta de `web/lib/despacho/horas.ts:26-47`. Para «Iniciar cronómetro» envía `{accion:"iniciar",operacionId,concepto,tarifa}` más el alcance. Para «Guardar parte manual» envía `{accion:"manual",operacionId,concepto,tarifa,fecha,segundos}` más el alcance. Genera `operacionId` con `crypto.randomUUID()` por alta. Si hay un error de red y se reintenta la misma alta sin cambios, conserva el id para la deduplicación del servidor (`horas.ts:130-149`). Tras éxito o modificación usa uno nuevo.
5. Etiquetas visibles «Concepto», «Tarifa por hora en euros», «Fecha» y «Duración en segundos». Sin tarifa predeterminada. Tarifa como texto con coma, nunca número decimal. Reutiliza los esquemas públicos `concepto`, `tarifa` y `segundos` de `web/lib/despacho/minuta.ts:5-12` y `dia` de `web/lib/agenda/contrato.ts:3`. Máximo 120 para concepto, tarifa `/^\d{1,7}(,\d{1,2})?$/`, fecha civil válida y segundos enteros positivos. No recortes el concepto antes de enviarlo. Si hay un cronómetro en curso, restáuralo desde `inicio` al abrir, bloquea un segundo inicio y ofrece «Detener cronómetro». Expón el tiempo transcurrido solo como ayuda visual sin importes ni anuncios continuos. Para detener envía `{accion:"detener",id,version}` más el alcance, sin hora ni duración del navegador. Las tres acciones devuelven 200 con `{parte}`. Relee el estado tras éxito. Libera el temporizador al detener, cerrar o desmontar.
6. Selección explícita de partes cerrados mediante casillas etiquetadas. «Revisar minuta» exige al menos uno y envía `{accion:"previsualizar",ids}` más el alcance, sin duplicados. Valida `{lineas,totalCentimos,revision}`, revisión hexadecimal de 64 caracteres, mismas filas seleccionadas y campos de `web/lib/despacho/minuta.ts:19-27,41-54` y `web/lib/despacho/horas.ts:229-250`. Exige correspondencia uno a uno por id entre los partes seleccionados y las líneas sin duplicados. Para cada id deben coincidir exactamente `concepto`, `fecha`, `segundos` y `tarifaCentimosHora` con los del parte seleccionado, con independencia del orden. Sin normalizar, redondear ni recalcular importes de negocio. Ante discrepancia o vista parcial descarta la vista y su revisión, avisa y bloquea la exportación. Presenta fecha, concepto, tiempo, tarifa por hora, importe por línea y suma del servidor en euros con dos decimales, sin recalcular la minuta ni perder céntimos. Texto fijo «Minuta de trabajo. No es una factura». Invalida vista y revisión al cambiar selección, partes, asunto, alcance o tras 409. No conserves autorizaciones de exportación en almacenamiento del navegador.
7. Solo tras revisar, por pulsación expresa de «Confirmar y descargar», envía `{accion:"exportar",ids,revision,confirmada:true}` con el mismo alcance y selección. Acepta únicamente 200 de tipo `text/csv`. Descarga el blob como `minuta.csv` y libera el enlace y su URL temporal como en `web/componentes/redaccion/Exportar.tsx:20-28`. Sin descarga por GET, al previsualizar, por respuesta tardía, por error o tipo inesperado. El contrato de cabeceras está en `web/app/api/expedientes/[id]/horas/route.ts:24-45`.
8. Evita dobles envíos incluso antes del siguiente render. Al cerrar, desmontar o cambiar de asunto invalida solicitudes en curso y descarta respuestas tardías. Errores propios con `role="alert"`, estados de espera y foco accesibles. Al activar un botón de horas por teclado conserva su foco normal. Si la persona vuelve a conflictos durante una petición de horas, no le robes el foco al resolverla. Para 400 indica datos inválidos. Para 401, 403 o 404 retira los datos y la revisión sin revelar asuntos ajenos. Para 409 invalida la vista, pide recargar y revisar de nuevo sin repetir automáticamente la operación. Para 503, fallo de red o respuesta inválida, ofrece reintento explícito sin afirmar éxito. `web/lib/expedientes/api.ts:9-24` y la ruta fijan los estados. Nada de conceptos, datos privados o excepciones en registros, URL o almacenamiento persistente.

## Comprobación previa

- En `main` (`ea1f9dc`) ejecuté `rg -n 'HorasAsunto|/horas|[Cc]ronómetro|[Mm]inuta' 'web/app/expedientes/[id]/page.tsx' web/componentes` y obtuve rc 1. `node -e 'const fs=require("fs");for (const f of ["web/componentes/despacho/HorasAsunto.tsx","web/pruebas/despacho-horas-ui.test.tsx","web/app/api/expedientes/[id]/horas/route.ts"]) console.log(f, fs.existsSync(f))'` devolvió false, false y true. El servicio integrado no tiene panel en el expediente.

## Archivos que puedes tocar

`web/componentes/despacho/HorasAsunto.tsx`, `web/app/expedientes/[id]/page.tsx`, `web/pruebas/despacho-horas-ui.test.tsx`, `tmp_codex/RESULTADO.md`.

## Tests

- Coordinación ya ha instalado las dependencias con `pnpm install --frozen-lockfile --offline`. No reinstales, no descargues nada y no uses red externa.
- `despacho-horas-ui.test.tsx` prueba página con parámetros prometidos, montaje del componente con el expediente autorizado y conservación de paneles anteriores. Verifica una sola instancia de horas tras los tres montajes originales, sus cuatro claves distintas, ausencia de GET de horas con el panel cerrado y que abrirlo y cerrarlo no cambia avisos ni formularios de conflictos. Prueba el foco normal del botón activado por teclado y el caso de volver a un campo de conflictos antes de resolver una petición diferida de horas. Al resolverla el foco debe seguir en ese campo. Comprueba el descarte de una respuesta del mismo id al variar `acceso` o `compartido`. Con las props originales intactas prueba por separado un GET con solo `accesoEsperado` distinto y otro con solo `compartidoEsperado` distinto. Exige en ambos casos la petición de recargar, ausencia de partes y revisión y cero POST. No cambies las regresiones de conflictos. Cubre teclado, etiquetas, foco y alertas. Comprueba GET y los cinco POST con sus claves exactas, reintento de un alta, doble clic, temporizador con reloj de prueba, recuperación al abrir, cierre manual con fin null, rechazo de tarifa con punto y tres decimales y aceptación de `12,30` como texto. Prueba respuesta mal formada, red, 400, 401, 403, 404, 409 y 503, cambio de expediente con petición pendiente, limpieza y ausencia de persistencia.
- Verifica selección sin abiertos, minutos y segundos, importes de céntimos sin redondeo del cliente, vista sin descarga, revisión inválida o incompleta, cambio de selección y datos, exportación tras confirmar, tipo de contenido, nombre de archivo, liberación del blob y cero descargas en errores o respuestas tardías. Conserva los mismos ids en la respuesta de vista previa y cambia una sola propiedad por caso (`concepto`, `fecha`, `segundos` o `tarifaCentimosHora`). Exige que no se pueda confirmar ni enviar `exportar` y que no se descargue ningún fichero. Como control, acepta filas reordenadas con los cuatro valores intactos por id. Mantén intactas las pruebas del servidor.
- Añade `{ timeout: 35_000 }` a cada prueba pesada de montaje, espera, temporizador, promesas diferidas y descarga, con margen para el arranque en seco de Stryker (precedente de `tests/indice/embeber.test.ts:119`). Restaura reloj, temporizadores, peticiones, DOM y URLs de prueba en `finally` o `afterEach` aun ante fallo. Sin cambiar tiempos globales ni esperar cronómetros reales.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts pruebas/expedientes-ficha.test.tsx pruebas/clientes-conflictos-ui.test.tsx`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx` y `pnpm -C web exec playwright test --list`. No arranques servidores. El listado solo acredita descubrimiento.
- PENDIENTE DEL COORDINADOR: ejecutar en el worktree la suite completa `pnpm -C web exec playwright test` con compilación actual y puertos reservados. Registrar el resultado completo y diferenciar un fallo previo reproducido de una regresión nueva.

## Aceptación

- Órdenes a cero, ≥ 85 % de mutación en el componente sin contar tiempos agotados (regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`), página probada en jsdom y compilada. Coordinación verifica la suite completa de navegador antes de integrar. RESULTADO separa el listado de la ejecución efectiva. Sin cambios del servicio o migraciones, sin descargas automáticas ni datos reales. Solo archivos permitidos. RESULTADO distingue la vista y descarga local de la integración con un programa receptor, que sigue pendiente.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
