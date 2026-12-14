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

# F4-ALCANCE · Fuentes y fecha de la copia en cada turno y recuento de consultas al abrir el folio móvil

Complejidad: media (semántica de la fecha, abstenciones, respuestas tardías y recorrido móvil)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Lee D5, D7, D20, D27 y D34, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:10-30,85-93`, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:4-6,99-114` y `docs/empresa/plan-de-empresa.md:60,132,152,430`. Se pide alcance visible en cada respuesta y contar las solicitudes a la ruta del chat al abrir y cerrar un folio en móvil. Sin alterar el protocolo, las búsquedas ni las mediciones.
- `rg -ni 'alcance visible|fuentes cubiertas|fecha de la copia|recorrido móvil' docs/`, `pjm search "alcance visible"` y `pjm search "fecha de copia"` (ambas sin coincidencias). `pjm precheck web/componentes/chat/Resultado.tsx` sin avisos. Relee `docs/conocimiento/paginas/trampas-encargos.md` y las guías locales de Next sobre componentes cliente en `node_modules/next/dist/docs/app/`.
- `web/lib/chat/contrato.ts:5-30,65-105,139-143` solo admite `boe` y distingue respuesta y abstención. `web/componentes/Consulta.tsx:221-232` muestra `Resultado` por turno. `web/lib/chat/folios.ts:4-10` descarta la evidencia que no utilizan las frases válidas. Las fechas ya se piden en `web/componentes/chat/Resultado.tsx:45-55,73-84`. `web/componentes/chat/Folios.tsx:80` también usa `FechaCopia`. Conserva las interfaces de ambos componentes.
- `web/lib/boe/copia.ts:21-35` consulta `copy_updated_at` ahora, por id o mediante el máximo global. `web/app/api/copia/route.ts:4-10` y `web/app/api/copia/[id]/route.ts:5-13` devuelven `{fecha}` o error. La fecha de la copia consultada al mostrar el turno puede haber cambiado desde la respuesta original. No la confundas con publicación, actualización de metadatos, vigencia o fecha jurídica de la pregunta.
- `web/app/metodo/page.tsx:18,68-69` dice «estatal», pero el plan de empresa, línea 60, documenta también normas autonómicas en la copia. `src/indice/proveedor.ts:15-26` exige fuente BOE y correspondencia de marcas. `src/sources/boe/parse.ts:191` da prioridad a estatal. Evita prometer exhaustividad o limitar la copia a un ámbito que el contrato no restringe. PENDIENTE DEL COORDINADOR: contrastar el alcance de la página de método en su propio carril, fuera de esta tarjeta.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto. Empieza por el rojo de `Resultado` sobre las grabaciones. En cada `article.turno` muestra una sola sección accesible «Alcance de la consulta» con encabezado visible y el texto «Legislación consolidada del BOE disponible en la copia local. No incluye jurisprudencia.». Vincula la sección con su propio encabezado mediante `aria-labelledby` y un id único por instancia con `useId()`. Aclara que las fechas de copia se consultan al mostrar el turno. Conserva `Avisos` íntegro. `src/pipeline/run.ts:30-34` ya envía «El texto consolidado es informativo. Para fines jurídicos vale el texto del diario oficial.» Solo si ese aviso falta en `resultado.notices` añade ese mismo literal en la sección. Nunca ocultes ni alteres los demás avisos. No la ocultes en un desplegable, en los folios ni detrás de un clic. Usa estilos y estructura de títulos existentes, sin añadir promesas de cobertura, contadores de corpus ni fuentes futuras. No afirmes que hubo búsqueda si el turno se abstuvo antes de buscar.
2. En la sección de una respuesta presenta «Normas citadas» y una entrada por `folio.evidencia.norma.id` distinto, en orden de `foliar(resultado)`, incluido el id público cuando solo haya uno. Asocia cada id a su `<FechaCopia id={id} />`. No uses `version.idNorma` de una modificación ni evidencias sin cita. En la abstención conserva fuera el motivo, mensaje, Reformular y «Qué se buscó» si hubo intentos. Dentro de la sección coloca las «Normas candidatas», enlace actual con `rutaNorma` y `prefetch={false}` y fecha de cada candidata, deduplicadas por id en orden de aparición. No cuentes candidatas como citas. Sin candidatas muestra «Sin norma identificada. La fecha más reciente de la copia del BOE no acredita que todas sus normas estén actualizadas.» junto a `<FechaCopia />` sin id. Mueve las atribuciones actuales sin duplicarlas. Mantén `Avisos`, frases, selección, gasto, hijos y función de reformular. Nada de exponer la causa técnica.
3. En `web/componentes/chat/FechaCopia.tsx:6-20` conserva el GET de `/api/copia` y el de `/api/copia/{id}` codificado. Mantén la espera visible, valida éxito HTTP y `{fecha: z.iso.date().nullable()}`. Reutiliza `Fuente` de `web/componentes/Fuente.tsx:1-16` para atribución, `time` y «Fecha de la copia no disponible» ante null, error HTTP, JSON, fecha inválida o red. Al cambiar id o desmontar aborta y descarta también resoluciones tardías de éxito o de lectura del JSON. Impide que el valor anterior reaparezca al cambiar de A a B y volver a A antes de completar la consulta nueva. Mientras se obtiene un sello no sustituyas la fecha por otra ni repitas la pregunta. Conserva la lectura por norma de los folios.
4. Amplía el recorrido móvil existente en `web/recorridos/chat.spec.ts:74-93`. Antes de navegar instala un observador `page.on("request", ...)`. Cuenta por `new URL(request.url()).pathname === "/api/chat"`, sin incluir `/api/copia`, comparando la lista de métodos con `[]` antes de enviar y `["POST"]` al recibir la respuesta, al abrir y al cerrar el folio con Escape y recuperar el foco. La única solicitud corresponde al envío explícito (`web/lib/chat/enviar.ts:20-31`). No conserves cuerpo, consulta ni cabeceras. Retira el observador en `finally`. Espera al resultado visible con su fecha, al diálogo y a su cierre efectivo, sin esperas fijas. Conserva tamaño, esquema oscuro, movimiento reducido, literal, versión, captura, accesibilidad y foco. Añade comprobaciones de alcance visible en la respuesta de escritorio y en las dos abstenciones de ese archivo.

## Comprobación previa

En `main` `d3baea1` ejecuté desde la raíz la orden siguiente. Dio `respuesta false true`, `abstencion false true` y `abstencion-auditoria false true`, rc 0. El primer booleano indica ausencia del título de alcance. El segundo confirma que sí había espera por la fecha en las tres vistas estáticas. No se ejecutan efectos ni se prueba un navegador con esta orden.

```sh
(cd web && TSX_DISABLE_CACHE=1 node --import tsx -e 'const {createElement}=require("react"),{renderToStaticMarkup}=require("react-dom/server"),{Resultado}=require("./componentes/chat/Resultado.tsx"),{decodificar}=require("./lib/chat/flujo.ts");for(const n of ["respuesta","abstencion","abstencion-auditoria"]){const resultado=decodificar()(require("node:fs").readFileSync("fixtures/chat-"+n+".sse"));const html=renderToStaticMarkup(createElement(Resultado,{turno:{pregunta:"Prueba",resultado},seleccionar(){}}));console.log(n,html.includes("Alcance de la consulta"),html.includes("Actualizando la fecha de la copia"))}')
```

`sed -n '74,93p' web/recorridos/chat.spec.ts | rg 'request|/api/chat'` dio rc 1, sin coincidencias. Hoy se prueba la navegación y el foco, falta el recuento. `node herramientas/codex.mjs carriles` dio 2113 rutas, 0 sin asignación única.

## Archivos que puedes tocar

`web/componentes/chat/Resultado.tsx`, `web/componentes/chat/FechaCopia.tsx`, `web/pruebas/chat-alcance.test.tsx`, `web/recorridos/chat.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- `chat-alcance.test.tsx` usa jsdom y Testing Library como `web/pruebas/cuenta-mfa-ui.test.tsx:1-4,26-43`. Carga con `decodificar()` de `web/lib/chat/flujo.ts:20-32` las tres grabaciones de `web/fixtures/` sin modificarlas. Prueba `Resultado.tsx` en varios turnos a la vez con `within` por artículo y sección. Cubre orden, ids repetidos y distintos, norma modificadora distinta, referencia retirada y evidencia sin usar, candidatos con y sin intentos, falta de candidatos por presupuesto o fecha, títulos y enlaces exactos, avisos presentes y vacíos, gasto, hijos, selección de folio y reformular con el texto correcto, con y sin callback. Ningún mensaje da por ejecutada una búsqueda sin intentos. Con las tres grabaciones reales comprueba que el literal informativo aparece una sola vez por turno, dentro de Avisos, y se conservan todos los demás mensajes y su orden. Con la lista vacía o con otros avisos sin ese literal, exígelo una sola vez dentro de la sección y conserva los avisos restantes. Cada artículo tiene una sola región «Alcance de la consulta» cuyo `aria-labelledby` resuelve al encabezado visible de ese artículo y ningún id se repite entre turnos. Atribución única por norma y turno dentro de la sección.
- Para `FechaCopia.tsx` usa respuestas HTTP controladas de prueba. Acredita rutas por id y general, espera, fecha visible y atributo `dateTime` distintos de la referencia y la vigencia, null, fecha imposible, 503 aun con fecha aparente, red, JSON mal formado, abortos, desmontaje y carreras A → B → A con resolución desordenada. Cero envíos a `/api/chat` al renderizar, cambiar de folio o fallar una fecha. Restaura DOM y dobles. Usa `{ timeout: 35_000 }` en cada prueba pesada de montaje, promesas y espera (precedente `tests/indice/embeber.test.ts:119`).
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/chat-alcance.test.tsx pruebas/flujo.test.ts pruebas/copia.test.ts`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'componentes/chat/Resultado.tsx,componentes/chat/FechaCopia.tsx'` y `pnpm -C web exec playwright test --list`. No arranques servidores. El listado solo acredita descubrimiento.
- PENDIENTE DEL COORDINADOR: con compilación actual y puertos reservados, ejecutar `pnpm -C web exec playwright test recorridos/chat.spec.ts recorridos/lectura.spec.ts` y `pnpm -C web exec playwright test`. Usa las grabaciones locales de `web/recorridos/grabaciones.mjs:10-22`. Sin BOE en vivo ni proveedor externo.

## Aceptación

Órdenes a cero, ≥ 85 % de mutación por fuente sin contar tiempos agotados (D27, regla 8g, `docs/conocimiento/paginas/redactar-encargos.md:24`). Solo archivos indicados. Cada turno conserva avisos, atribución y fecha de copia o su ausencia explícita. Coordinación acredita la suite completa y un único POST en el recorrido móvil. RESULTADO separa pruebas de componentes, listado y ejecución real. Sin métricas comerciales ni cambios en el núcleo.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
