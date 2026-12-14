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

# D4-FIRMAC · Conservar la revisión y la descarga de un escrito equivalente al reordenar propiedades

Complejidad: alta (identidad por valor en React y cancelación selectiva de descargas)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación prioritaria de D4-FIRMAB, sobre su diff completo en `firma-pdf`, sin integrar. Lee el recibo `docs/encargos/RECIBOS/20261214_D4-FIRMAB/` que facilita coordinación, en particular `ENCARGO.md:19` y `RESULTADO.md:16-19,83-92`. Coordinación adelantó el único hallazgo en la orden de reparación del 14/12 a las 02:21. Coteja también `REVISION.md` del mismo recibo cuando esté disponible. Conserva el parche de B que te deja aplicado coordinación, incluido el recorrido. Si falta o no corresponde a la entrega, documenta el bloqueo en RESULTADO sin recrearlo, tocar el índice ni cambiar de árbol.
- Rigen `docs/superpowers/plans/2026-12-13-despacho.md:11-29,87-97` (sin spec propia), `docs/empresa/plan-de-empresa.md:169,553,602` y D7, D27, D34 y D35 de `docs/DECISIONES.md`. `rg -ni 'AutoFirma|firma electrónica' docs/`, `docs/conocimiento/paginas/despacho-normas.md:22-23` y `pjm search "D4-FIRMA"` distinguen preparación local y validación externa. `pjm precheck` de componente y prueba sin avisos. Lee `docs/conocimiento/paginas/trampas-encargos.md`, especialmente líneas 44-53, y la guía local de Next sobre componentes cliente. Solo datos sintéticos.
- En B, `web/lib/redaccion/escrito.ts:42-58,62-68,105-116` valida un escrito con título, plantilla y tres apartados. `nuevoEscrito()` crea `plantilla` antes de `titulo` y `escrito.parse` devuelve esas propiedades al revés. En cada tramo importan `texto` y `cita` opcional. En `web/componentes/redaccion/Exportar.tsx:309-320,342-345` la clave de `Local` incluye `JSON.stringify` del escrito tal como se recibió. El orden de inserción cambia la clave, remonta `Local` y aborta la preparación (`Exportar.tsx:54-64,73-112,203-222`). `web/pruebas/firma.test.tsx:133-149` solo clona con el mismo orden.
- La orden de reparación de coordinación del 14/12 acredita en B cierre sin clic tardío en Chromium en ambos puntos de espera, foco y nombre conservados, dos series de exportación 5/5 y suite 146/146. El único incumplimiento reproducido es la copia equivalente en prueba de componente. No se ha observado esa transición en la interfaz real. Son antecedentes de B.
- PENDIENTE DEL PROPIETARIO: D4-FIRMA-VALIDACION. El abogado firma y valida externamente un PDF sintético en su equipo. Registrar por separado resultado, plataforma y versión de AutoFirma, sin identidad ni material del certificado. Un prestador cualificado exige piloto, D0-FIRMA y aprobación de gasto. No uses certificados, cuentas, llavero, datos de clientes ni proveedores.

## Lo que hay que hacer

1. TDD en español y TypeScript estricto. Empieza por el rojo en `web/pruebas/firma.test.tsx` con la entrega B intacta. Reproduce por separado el cambio de orden de propiedades de la raíz y el de un tramo con cita, antes de confirmar y con la descarga ya confirmada. Mantén todas las pruebas existentes, incluidos los negativos.
2. Corrige exclusivamente la identidad del escrito en la clave local de `Opciones` en `Exportar.tsx`. En la posición de `escrito` dentro de la clave, serializa una proyección estable por valores. Por ejemplo, `[escrito.titulo, escrito.plantilla, escrito.apartados.map(a => a.map(t => ({ texto: t.texto, cita: t.cita })))]`. La cita ausente y la propiedad opcional `undefined` se omiten igual que en el JSON del POST. Conserva todos los valores enviados, incluidos los espacios y la secuencia exacta de caracteres, la posición y separación de apartados, y el orden y límites de los tramos. Sin ordenar arrays, aplanar, parsear en render, normalizar, recortar, mutar props ni sustituir valores por referencias de objetos. No uses solo la vista para identificar el escrito.
3. Deja intactos los otros elementos de la clave (`id`, `vista(documento)`, `ocupado`, `nube.acceso`, `nube.compartido`, `nube.version`) y las comprobaciones de contenido, sesión, medio y petición. Usa la proyección solo para identificar `Local`. Mantén el POST con el propio `escrito` y el formato, la autorización humana explícita y los controles de sesión, origen, pertenencia, citas y 404 para lo ajeno. Nada nuevo en almacenamiento, red, registros o interfaz. No cambies props públicas, otros componentes, API, permisos ni configuraciones.
4. Preserva las garantías de B. Una copia equivalente conserva la revisión y cualquier descarga en curso. Un cambio real invalida antes de confirmar y cancela durante la espera. Mantén el aborto inmediato al reabrir, incluso si se difiere `close`. Una petición antigua nunca afecta a la nueva. Cerrar, volver, desmontar o cambiar de destino cancela lo anterior. Conserva foco por teclado, nombre entre nubes, autorización aislada, vuelta a local sin confirmación y bloqueo de doble clic. Mantén «PDF sin firmar», cambios sin guardar, aviso de fecha, referencias públicas, privacidad, gestión de errores y Word y PDF ordinarios. Solo la confirmación vigente prepara `escrito-para-firmar.pdf` con el blob original del PDF válido, revocación del enlace al minuto (`Exportar.tsx:21-45,73-114`). Sin firma simulada.

## Comprobación previa

- `shasum -a 256 docs/encargos/RECIBOS/20261214_D4-FIRMAB/codex.diff` y `git -C /Users/fonsi/Documents/n8nJuridico-wt-firma-pdf diff --cached --binary | shasum -a 256` dieron `8af238126e1257c274f8a36883fdde67f905c4f113c3d7ca01275144c3dc350f`. `git diff --name-status` vacío en la entrega. Base original de B `046eff4` según `INICIO.json`, HEAD observado al contrastar el parche aplicado `10170af`. En `main` `19794c4`, `node herramientas/codex.mjs carriles` dio 2197 rutas y 0 sin asignación única.
- Sonda ejecutada desde `web` de esa entrega con `TSX_DISABLE_CACHE=1 node --import tsx -`, jsdom y Testing Library en memoria, fetch, URL de blob y clic interceptados, rc 0 de observación. Monté `Exportar` con los valores de `firma.test.tsx:85-106` y preparé para AutoFirma. En una ejecución repetí render pasando `escrito.parse(props.escrito)`. En otra construí una cita con `fixtures/chat-respuesta.sse`, `reunirCitas` e `insertar` como en `firma.test.tsx:171-187` y cambié solo `{ texto, cita }` a `{ cita, texto }` en el primer tramo de un clon. Mantuve `documento` y todas las demás props. Repetí cada prueba con confirmación y `fetch` diferido, y con respuesta 200 y `blob()` diferido, acreditando que la llamada correspondiente ya había comenzado.
- En ambos reordenamientos `isDeepStrictEqual` dio verdadero y la igualdad de `JSON.stringify` dio falso. Antes de confirmar desapareció el botón, con cero peticiones. Durante cada espera la única petición se abortó y al resolverla se observaron cero clics. Con `structuredClone` sin reordenar, la revisión se conservó y se obtuvo un clic por operación, sin aborto. Añadir un espacio al final del título sí invalidó en todos los puntos. Sin red, navegador ni descargas reales.

## Archivos que puedes tocar

`web/componentes/redaccion/Exportar.tsx`, `web/pruebas/firma.test.tsx`, `web/recorridos/exportacion.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- `web/pruebas/firma.test.tsx` cubre `Exportar.tsx`. Usa `ejemplo()`, `montar`, `diferir`, `pedir`, `solicitud`, `pdf` y `nombres` de las líneas 36-42 y 85-149. En cada reordenamiento prueba `toStrictEqual` y orden de `Object.keys` distinto justo en el nivel cambiado. Usa `escrito.parse(props.escrito)` para el caso raíz. En el anidado conserva el orden de las claves raíz y cambia solo el de texto y cita. Mantén fija la vista. Tras preparar y repetir render exige revisión, Confirmar utilizable y cero solicitudes o clics. Repite con confirmación antes del nuevo render y en cada espera real, `fetch` o `blob()`. Comprueba misma señal sin aborto, «Preparando PDF…», botón bloqueado, una petición con el cuerpo íntegro y al resolver exactamente una creación de URL y una descarga del blob original con su nombre. Restaura DOM, temporizadores y dobles.
- Conserva `firma.test.tsx:320-404`. Aísla cambios reales con `documento` fijo e invalida por separado título (incluido un espacio), plantilla, texto, identificador de cita, orden de dos tramos distintos con cita dentro de un apartado y orden de dos apartados distintos. Usa tramos citados seguidos del tramo final sin cita, conforme a `escrito.ts:42-57`. Antes de confirmar exige desaparición de Confirmar, sin peticiones. Durante una petición exige aborto, ninguna URL ni clic al resolver tarde y nueva revisión necesaria aunque se vuelva al valor inicial. Mantén casos de cambio de vista y contexto, cierre diferido, bloqueo de solicitudes simultáneas, errores, nombre y foco. Usa `{ timeout: 35_000 }` en cada prueba pesada o asíncrona (`firma.test.tsx:40`). Si usas propiedades, `{ seed: 20261211 }` (`tests/core/propiedades.test.ts:9-10`).
- Conserva `web/recorridos/exportacion.spec.ts` tal como viene en B, incluida la prueba de teclado de las líneas 168-188. La ruta figura porque forma parte de la entrega acumulada. No reescribas recorridos por una transición que se reproduce en la prueba de componente.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/firma.test.tsx pruebas/exportacion.test.ts`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/redaccion/Exportar.tsx` y `pnpm -C web exec playwright test --list`. Solo listado de navegador, sin arrancar servidores ni migrar la base compartida. Comprueba la limpieza de los esquemas aleatorios del proyecto sin imprimir conexiones.
- PENDIENTE DEL COORDINADOR: con compilación vigente, puertos reservados y entorno sintético de `web/playwright.config.ts:5-8,20-65`, ejecutar `PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts`, `PRUEBA_CONEXIONES=1 pnpm -C web exec playwright test recorridos/exportacion.spec.ts recorridos/escrito-nube.spec.ts` y `PRUEBA_CONEXIONES=0 pnpm -C web exec playwright test`. Sin cuentas ni proveedores reales.

## Aceptación

- Las dos permutaciones de propiedades conservan la revisión y la descarga en curso. Cada cambio de valor, de orden de tramos o de orden de apartados la invalida. Conserva los demás contratos de B. Registra en RESULTADO rojos, verdes, órdenes, rc, omitidas, limpieza y límites de las pruebas sintéticas. Distingue las comprobaciones propias, los antecedentes de B, los recorridos pendientes de coordinación y la validación externa del propietario.
- Órdenes a cero, ≥ 85 % de mutación en `Exportar.tsx` sin contar tiempos agotados (D27, regla 8g en `herramientas/lib/codex.mjs:21-23` y `docs/conocimiento/paginas/redactar-encargos.md:24`). Informa por estado y coteja los mutantes si repites. Antes de integrar, coordinación verifica los dos focales de navegador y la suite completa.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
