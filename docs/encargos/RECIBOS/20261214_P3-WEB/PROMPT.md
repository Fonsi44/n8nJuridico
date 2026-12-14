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

# P3-WEB · Cotejar un alquiler desde la portada y llevarse un informe de muestra sin registro

Complejidad: alta (grabación, identidad de la redacción, accesibilidad y descarga)
Carril: E
Skills: superpowers:test-driven-development, accessibility-inclusive-design, superpowers:verification-before-completion

## Antecedentes

- Primera entrega local de P3-WEB. Una compañera recibe el borrador «El contrato dura siempre siete años». Debe poder contrastarlo con la fuente, reconocer qué falta y llevarse el ejemplo. `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:12-25,103-108`, `docs/empresa/plan-de-empresa.md:60,101,107-121,140,223-255,263` y D2, D3, D7, D22, D27, D34 y D35 en `docs/DECISIONES.md`. Conserva el cotejo y la abstención existentes. Se trabaja sobre la muestra pública en español. Sin cuentas, archivos de clientes, seguimiento, acceso al modelo ni gasto.
- `pjm search "P3-WEB"`, `pjm search "portada"`, `pjm search "aria-current"` y `rg -i 'P3-WEB|portada|demo sin registro|grabación|alcance estatal' docs/`. Prechecks de portada y layout con #0084 y cambios recientes. Lee `docs/conocimiento/paginas/trampas-encargos.md`. #0084 (evt_dabd590915f54882aa18) afecta a `web/app/page.tsx:9-13,28-29,66-80` y `web/app/layout.tsx:20-23`. La copia contiene normas estatales y autonómicas. `src/sources/boe/parse.ts:189-195` prioriza un ámbito sin excluir el otro. La presencia de una norma no acredita una cobertura completa ni la vigencia para el caso.
- `web/lib/ejemplo.ts:23-45,48-97` lee las grabaciones, comprueba los pasajes y separa los datos grabados de las versiones y la fecha de copia consultadas. `web/componentes/Ejemplo.tsx:27-53,99-130,161-183,274-301` ya selecciona la frase de persona jurídica, permite comparar, preparar una cita y ver una abstención. `web/lib/boe/normas.ts:41-54` ordena las versiones, `web/lib/boe/articulo.ts:29-56` resuelve su identidad y `web/app/normas/[id]/page.tsx:62-70` trata la pérdida de la redacción fijada. `web/lib/boe/copia.ts:25-34` puede devolver el máximo de la copia en ausencia de un id. No lo presentes como marca del artículo ni como parte de servicio.
- PENDIENTE DEL PROPIETARIO: fórmula y enlace de atribución del BOE para cada uso (evt_09bc8c80d6ae415a8318 y evt_7adfa9ac5be74b41a42a), revisión legal, precios y publicación. `web/config/planes.ts:8-11` no ofrece planes. No actives precios, pilotos, insignias, garantías ni una comparación comercial.
- PENDIENTE DEL COORDINADOR: #0084 en `web/app/normas/page.tsx:121` (A) y `web/app/legal/[pagina]/page.tsx:12,118` (P4-LEGAL). Respeta las rutas de P3-CONFIANZA. #0083 (evt_924735de35f746ad8d1c) requiere reproducir en navegador y lector la indicación de página actual al entrar en `/metodo/confianza` desde la navegación normal y compacta. No cambies `Navegacion` ni cierres estos avisos.

## Lo que hay que hacer

1. TDD por comportamiento con el rojo antes del cambio. Lee en `web/node_modules/next/dist/docs/app/` las guías instaladas de `api-reference/functions/generate-metadata.md`, `api-reference/functions/cookies.md`, `guides/testing/vitest.md` y `guides/testing/playwright.md`. Mantén la portada y el layout como componentes de servidor. No añadas rutas, dependencias, consultas ni datos persistentes. Conserva los controles de seguridad.
2. En `web/app/page.tsx` y `web/app/layout.tsx` sustituye las descripciones por «Consulte la legislación consolidada disponible en la copia del BOE y compare redacciones de un artículo». En la búsqueda indica que incluye normas estatales y autonómicas, que la cobertura es parcial y que se puede buscar por título, número o año. Conserva el GET a `/normas`, sus límites, los títulos de metadatos, la plantilla, el idioma, las preferencias y el salto a contenido. El único cambio del layout es la descripción.
3. En `web/lib/caso-alquiler.ts` exporta `casoAlquiler(datos: EjemploReal): CasoAlquiler | undefined` y `textoInforme(caso: CasoAlquiler): string`. Importa el tipo de `./ejemplo` sin arrastrar sus lecturas al cliente. Modela una ficha inmutable con `titulo, borrador, cita, referencia, publicacion, vigencia, disposicion, consolidacion, sello, fuente, enlaceBOE, rutaFijada, limite, pendientes`. Usa cadenas, salvo `sello: string | null`, `rutaFijada?: string` y `pendientes: readonly string[]`. Proyecta solo esos campos. No serialices el registro, el resto de la respuesta, el estado del visor, HTML, identificadores de conversación ni datos de la visita.
   - Acota esta muestra a `BOE-A-1994-26003`, bloque `a9`, referencia `2026-12-12` y redacción de `BOE-A-2026-20823` publicada el `2026-10-07` con inicio `2026-10-08`, según la sonda. Toma la única frase de tema «Persona jurídica» de `datos.frases`. Su cita debe ser exactamente el literal observado en la sonda y aparecer una sola vez en `datos.version.text`. Usa el texto de la grabación. Nunca reconstruyas un literal ausente con una constante. Si falla la identidad, falta la frase o hay ambigüedad, devuelve `undefined`.
   - Usa `referenciaVersion(datos.versiones, {redaccion: datos.version.fechaVigencia, fijada: datos.version.idNorma})` y exige igualdad completa con la grabación mediante `indiceVersion([candidata], datos.version) === 0` antes de ofrecer `rutaRedaccion` con esa clave. Con cero o varias candidatas, otro texto o distinta publicación, conserva la muestra como grabada, deja `rutaFijada` ausente y muestra «No se pudo identificar esta redacción en la copia». Nunca sustituyas por la última ni construyas ese enlace a mano. Es una comprobación al cargar la portada. El enlace por fecha y disposición no garantiza la conservación futura del texto.
4. En `web/componentes/CasoAlquiler.tsx` exporta `AvanceAlquiler({caso})` e `InformeAlquiler({caso})`, ambos de servidor y con la misma ficha. En `Portada` lee una sola vez `leerEjemplo` como ahora y obtén la ficha si hay datos. Conserva `Publica`, `Ejemplo`, `#ejemplo`, «Ver un cotejo real», «Sin registro» y «Ver una abstención» cuando proceda.
   - En el primer pantallazo, junto a la acción principal, muestra como texto seleccionable el literal entre comillas, «Alquiler de vivienda · Respuesta grabada», «Artículo 9 de la Ley 29/1994 · BOE» y la fecha de referencia con `time dateTime` y `fecha` de `web/lib/fecha.ts:1-7`. No dupliques `mark`, controles, identificadores ni el rótulo «Fecha de referencia ·» del visor (localizador único en `web/recorridos/portada.spec.ts:71`). Mantén la visibilidad inicial de F1, `mark`, fechas y foto exigida por `web/recorridos/diseno.spec.ts:47-131` y `web/recorridos/grabacion.spec.ts` incluso a 390 × 844. Aprovecha el lugar del texto de apoyo para el avance. Si hay datos sin ficha, mantén el visor y explica que el informe de muestra no está disponible. Si `leerEjemplo` falla o no da datos, conserva «Buscar normas», el aviso accesible de `web/app/page.tsx:83-89` y el formulario. En ambos fallos omite avance, descarga y enlaces del informe. Usa como presentación general «Consulte una norma y compare sus redacciones en la copia del BOE».
   - Tras el visor, ofrece una sección nombrada «Asunto ficticio 024 · Alquiler de vivienda». Separa el borrador del literal, ambos con rótulos propios. Explica «La cita no respalda la palabra “siempre”. Queda por revisar qué régimen corresponde». Distingue la fecha de referencia de las fechas de firma, puesta a disposición, notificación y escrito. Enumera las preguntas pendientes sobre esas fechas y el motivo de la elegida, naturaleza del arrendador, condiciones de prórroga y posible regla transitoria. No inventes hechos, fechas del contrato, conclusiones de vigencia, páginas leídas o recuentos de un escrito.
   - Identifica la norma, el artículo y la disposición. Distingue publicación, inicio de vigencia de la redacción, referencia, consolidación grabada y actualización de la copia de la norma. Si `datos.sello` es nulo usa «Fecha de la copia no disponible». Comprueba también el pie. Cuando hay datos con sello nulo, evita que `Publica` sustituya la fecha de esa norma por el máximo global (`web/componentes/Publica.tsx:13` y `web/pruebas/publica-metodo.test.tsx:151-159`). Distingue la ausencia total de datos, por ejemplo `sello={datos ? datos.sello ?? "" : undefined}`. Mantén el crédito provisional de `web/componentes/Fuente.tsx:4-13`. Enlaza «Consultar el artículo en el BOE» con `enlaceBOE(datos.id) + "#a9"`, diferenciado de «Abrir esta redacción en la copia» si se ha podido fijar. No presentes el enlace general del BOE como instantánea fechada.
5. Presenta «Descargar informe de muestra (TXT)» como enlace nativo `download="asunto-024-alquiler.txt"` con `href` de prefijo fijo `data:text/plain;charset=utf-8,` y `encodeURIComponent(textoInforme(caso))`. UTF-8 sin marcado, apartados rotulados en el orden visible, fechas en español, enlaces legibles (indica que la ruta de la copia es relativa), saltos LF y uno final. El contenido debe coincidir con la ficha, incluidos los límites y los pendientes. Indica junto al enlace que es el ejemplo fijo de la grabación y se mantiene al explorar otras frases, versiones o la abstención. Sin JS adicional, ventanas emergentes, registro, subidas o peticiones de descarga. No relajes `web/proxy.ts:16-23` ni `web/lib/csp.ts`.
6. Añade «Cotejo y su base jurídica» tras el ejemplo. Explica lo comprobable aquí (leer un pasaje y comparar redacciones), la cobertura parcial de la copia y la necesidad de contrastar interpretación y otras fuentes, incluida jurisprudencia. No atribuyas características o carencias a terceros. Con enlaces nativos o `Link` con `prefetch={false}` enlaza «Límites de la demostración» en `/metodo` y «Leer el borrador de privacidad» en `/legal/privacidad`. Conserva acceso al expediente y al buscador. En `web/app/portada.css` limita los cambios a la portada y sus elementos nuevos. Reutiliza tokens y estilos de `.presentacion` y `.titular`, con atención al contraste sobre la foto, foco visible, teclado, aumento de texto, movimiento reducido, temas y reflujo. No recortes el literal ni escondas la fecha en móvil.

## Comprobación previa

En `3459406`, desde la raíz y sin cargar entorno de aplicación, ejecuté esta sonda sobre las grabaciones públicas. La prueba de clave usa listas sintéticas de la versión grabada. No accedí a la base ni al servicio.

```sh
cd web && env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import fs from 'node:fs'
import {referenciaVersion,indiceVersion,rutaRedaccion} from './lib/boe/articulo.ts'
import {decodificar} from './lib/chat/flujo.ts'
import {foliar,citasDe} from './lib/chat/folios.ts'
for(const fichero of ['app/page.tsx','app/layout.tsx']){
 const s=fs.readFileSync(fichero,'utf8')
 console.log(fichero, (s.match(/legislación estatal/giu)||[]).length)
}
console.log('soportes', ['lib/caso-alquiler.ts','componentes/CasoAlquiler.tsx'].map(p=>fs.existsSync(p)))
const a=decodificar()(fs.readFileSync('fixtures/chat-respuesta.sse'))
const b=decodificar()(fs.readFileSync('fixtures/chat-abstencion-auditoria.sse'))
if(a?.kind!=='answer')throw Error('Grabación no disponible')
const folios=foliar(a),e=folios[0].evidencia
console.log({registro:a.kind,otro:b?.kind,folios:folios.length,id:e.norma.id,bloque:e.block.blockId,titulo:e.block.titulo,refDate:e.refDate,publicada:e.version.fechaPublicacion,desde:e.version.fechaVigencia,disposicion:e.version.idNorma,actualizada:e.norma.fechaActualizacion,frases:a.audit.sentences.length})
const citas=a.audit.sentences.flatMap(x=>x.kind==='ok'?citasDe(x,folios).map(y=>y.cita):[])
console.log('únicas',citas.filter(c=>c&&e.version.text.split(c).length===2).length,citas[2])
const f={redaccion:e.version.fechaVigencia,fijada:e.version.idNorma}
const v=referenciaVersion([e.version],f)
console.log(rutaRedaccion(e.norma.id,e.block.blockId,f),v&&indiceVersion([v],e.version),referenciaVersion([e.version,e.version],f))
JS
```

Observé `3` menciones de «legislación estatal» en la portada y `1` en el layout, `soportes [ false, false ]`. La descripción restrictiva y la ausencia de los soportes del informe son el rojo de partida. La sonda dio `answer` y `abstention`, un folio de `BOE-A-1994-26003`, `a9`, «Artículo 9», las fechas e id del paso 3, marca `20261113T084105Z` y cuatro frases con citas únicas. La tercera fue «o de siete años si el arrendador fuese persona jurídica». La ruta resultó `/normas/BOE-A-1994-26003?bloque=a9&redaccion=2026-10-08&fijada=BOE-A-2026-20823#articulo`, índice `0` en el caso único y `undefined` con duplicado. El número 024 y el borrador proceden de §4 del plan de empresa.

## Archivos que puedes tocar

- `web/app/page.tsx`
- `web/app/layout.tsx`
- `web/app/portada.css`
- `web/lib/caso-alquiler.ts`
- `web/componentes/CasoAlquiler.tsx`
- `web/pruebas/caso-alquiler.test.ts`
- `web/pruebas/portada-publica.test.tsx`
- `web/recorridos/portada-alquiler.spec.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `web/pruebas/caso-alquiler.test.ts` prueba las dos funciones de `web/lib/caso-alquiler.ts`. Parte de las grabaciones reales con `leerEjemplo`, aislando solo el acceso a la copia. Cambia de uno en uno id, bloque, referencia, disposición, publicación, vigencia, tema, literal (vacío, cambiado, ausente, repetido) y número de candidatas a frase. Comprueba orden distinto de las versiones, ausencia, duplicación incluso idéntica, texto distinto con la misma clave, publicación cambiada y versión posterior añadida. Debe mantenerse el pasaje grabado sin enlace si solo falla la correspondencia con la copia. Verifica una ruta válida exacta y un sello nulo. Exige texto UTF-8 frente a un resultado esperado independiente, con signos, tildes, saltos, atribución, cada fecha con su rótulo y todos los pendientes. Ningún campo ajeno de la grabación debe llegar al fichero.
- `web/pruebas/portada-publica.test.tsx` cubre `web/app/page.tsx`, `web/app/layout.tsx` y `web/componentes/CasoAlquiler.tsx`. Prueba las funciones asíncronas por sus valores y composición. Aísla solo fronteras como fuentes de Next, cookies y copia. Comprueba metadatos exactos, idioma, plantilla de título, tema ausente, inválido y elegido, clases, salto y contenido hijo. Exige una lectura del ejemplo, sello, acción y búsqueda, límites, privacidad, orden del visor e informe y comparativa. Incluye grabación ausente, rechazo de lectura, ficha inválida, ruta no fijable, sello ausente y alternativa sin perder el buscador. Si la ficha carece de sello, comprueba el pie con una fecha global distinta disponible. En la vista real de los componentes síncronos coteja textos, regiones, destinos, valores ISO, fecha visible, nombre del fichero, prefijo y bytes decodificados contra expectativas independientes. Un cambio en un dato de la ficha o en una pregunta de la descarga debe romper una prueba aunque las dos salidas compartan generador.
- `web/pruebas/tokens.test.ts` y `web/recorridos/portada-alquiler.spec.ts` cubren `web/app/portada.css`. Usa `accesible` y `captura` como en `web/recorridos/portada.spec.ts:1-66,101-123`. En escritorio y móvil de 360 × 800 (línea 40) comprueba antes de desplazar la página que se ven el literal completo, fuente, fecha, acción y «Sin registro». Prueba teclado y foco, oscuro y claro, movimiento reducido, reflujo sin desbordamiento, selector de texto y descarga. Coteja bytes descargados y nombre con la muestra tras cambiar frase, versión y abstención. Verifica también la lectura y la descarga en un contexto sin JavaScript. No hagas peticiones al BOE. Comprueba el destino sin navegar fuera. Ningún POST, chat, dato privado ni solicitud a terceros. No suprimas fallos de accesibilidad.
- Desde la raíz, dependencias ya disponibles, máximo cinco minutos por orden. Solo base de pruebas y sus esquemas aleatorios, comprueba los nombres antes y después sin imprimir conexiones. #0082 obliga a informar de residuos, sin retirar esquemas ajenos. Nunca leas manualmente archivos de entorno ni ejecutes `db:migrar`, `dev` o `start`. Guarda las salidas largas y cada informe antes del siguiente en `tmp_codex/salidas/`.

```sh
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx pruebas/tokens.test.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/caso-alquiler.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/CasoAlquiler.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/page.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/layout.tsx
```

- PENDIENTE DEL COORDINADOR: tras compilar, con puertos propios y sin servidor reutilizado, `pnpm -C web exec playwright test portada-alquiler.spec.ts portada.spec.ts diseno.spec.ts grabacion.spec.ts paginas.spec.ts normas.spec.ts` y luego `pnpm -C web exec playwright test`. `web/playwright.config.ts:23-35` arranca Next. El ejecutor no lo inicia. Verifica manualmente teclado, lector, foco, contraste, colores forzados, ampliación al 200 % (plan de empresa:140), cabecera y descarga. Anota navegador y resultado por vista. Axe por sí solo no acredita WCAG.

## Delimitación del coordinador

Se reserva al carril A resolver «qué decía este artículo en esta fecha» para norma y fecha libres. La integración pública del formulario se queda en E. La copia ordenada y una clave de redacción no resuelven por sí solas vigencia, huecos ni derogaciones. Quedan por concretar la integración de esa herramienta, elección y motivo de fecha, relevo real a la compañera y Word, coste total tras P2-PLANES, y fuente operativa de sincronizaciones e incidencias con historial. Mantén P3-WEB abierta. La medición es P3-MEDICION tras F6-PUBLICAR.

## Aceptación

- Repite la sonda. Esperados cero menciones restrictivas en ambas fuentes, ambos soportes presentes y las grabaciones y su identidad intactas. En la muestra válida el visitante ve el pasaje con fecha y procedencia, abre el cotejo, distingue el borrador de la fuente y descarga la misma ficha con sus dudas. Los fallos dejan una salida útil sin fabricar evidencia, precios ni estado del servicio.
- Órdenes del ejecutor a cero y ≥ 85 % de mutación por separado en las cuatro fuentes TypeScript, incluidos los dos TSX de `app` por ruta expresa, con los bytes finales y sin contar agotados (Plan 8:19-23, `web/stryker.config.json:14-28` y regla 8g en `herramientas/lib/codex.mjs:20-23`). Indica mutantes por estado, omitidos, supervivientes, tiempos, rc y limpieza. Una fuente sin mutantes puntuables queda bloqueada. En RESULTADO distingue lo ejecutado, lo delegado y lo pendiente de verificación, decisión o publicación.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
