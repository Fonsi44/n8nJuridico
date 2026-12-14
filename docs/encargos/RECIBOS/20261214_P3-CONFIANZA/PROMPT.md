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

# P3-CONFIANZA · Explicar los controles acreditados y ofrecer una ficha accesible al comité del despacho

Complejidad: alta (web pública, alcance verificable y paridad de la descarga)
Carril: E
Skills: superpowers:test-driven-development, accessibility-inclusive-design, superpowers:verification-before-completion

## Antecedentes

- Primera entrega local. `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:12-25,103-124`, D2, D7, D22, D27, D34 y D35 en `docs/DECISIONES.md` y `docs/empresa/plan-de-empresa.md:60,140,241-255,430,443,461-480,503-511,693-694,716`. Un despacho necesita saber qué se ha comprobado antes de confiar un expediente a la herramienta y llevarse la misma información para revisarla sin conexión. El Plan 8 reserva la revisión legal y la aprobación a P4-LEGAL. Esta entrega no publica ni acredita el cumplimiento de la beta.
- `pjm search "P3-CONFIANZA"` y `pjm search "atribución"`, eventos evt_09bc8c80d6ae415a8318 y evt_7adfa9ac5be74b41a42a. `rg -i 'P3-CONFIANZA|página de seguridad|centro de confianza|accesibilidad' docs/`. Prechecks de método, página pública común y datos de confianza sin avisos. Relee `docs/conocimiento/paginas/trampas-encargos.md:14-18,43-59`. El texto y el fichero descargado tienen que coincidir.
- `web/app/metodo/page.tsx:9-18,64-81` limita el alcance a legislación estatal. La copia contiene también normas autonómicas (plan de empresa, línea 60). `src/indice/proveedor.ts:15-26` exige BOE y correspondencia de marcas. `src/sources/boe/parse.ts:189-195` prioriza estatal sin que eso excluya el resto. `web/componentes/chat/Resultado.tsx:66-70,89-100` ya explicita los límites. `web/lib/boe/copia.ts:25-34` devuelve la marca de la norma o el máximo de la copia, una fecha distinta de la vigencia y de la fecha de esta ficha.
- En `web/app/layout.tsx:20-43` ya hay idioma y salto a contenido. `web/componentes/Publica.tsx:12-41` construye el marco, incluido `main#contenido`, la fecha y el pie con enlaces legales. `web/app/legal/[pagina]/page.tsx:8-17,97-103,123-156` presenta los textos como borradores pendientes. La fórmula de `web/componentes/Fuente.tsx:4-13` y el enlace de atribución del BOE requieren una decisión sobre reproducción o transformación. No la tomes aquí. La revisión de fuentes de F0-FUENTES distingue la atribución para cada supuesto. La fórmula aplicable a cada presentación del sitio corresponde al propietario.
- PENDIENTE DEL PROPIETARIO: identificación y contacto, atribución y enlace del BOE, proveedores, garantías, plazos, revisión legal propia y autorización para publicar. PENDIENTE DEL COORDINADOR: cotejar el inventario con P4-LEGAL, completar las verificaciones de accesibilidad y navegador y mantener abierta P3-CONFIANZA hasta la revisión y aprobación aplicables. No añadir afirmaciones sobre producción sin respaldo, cifras comerciales, sellos, proveedores contratados ni canales ficticios. Sin salir a red, instalar, arrancar servicios compartidos, tratar datos reales o desplegar.

## Lo que hay que hacer

1. TDD en español y TypeScript estricto. Lee `web/AGENTS.md` y las guías instaladas de `web/node_modules/next/dist/docs/app/`, en especial `api-reference/file-conventions/page.md`, `api-reference/file-conventions/route.md`, `api-reference/functions/generate-metadata.md`, `getting-started/css.md` y `guides/testing/vitest.md`. Comienza por un rojo del texto y el enlace existentes y otro del contrato de página y descarga.
2. En `web/app/metodo/page.tsx` corrige el alcance en descripción, primer paso y «Qué queda fuera». Reutiliza el sentido literal de «Legislación consolidada del BOE disponible en la copia local. No incluye jurisprudencia.» Aclara que la fecha del caso determina qué redacción se consulta y que la marca más reciente de la copia no demuestra que todas las normas estén actualizadas. No afirmes exclusividad estatal, exhaustividad ni sincronización en tiempo real. Conserva el carácter informativo de la consolidación, el acceso a la publicación oficial, revisión profesional, ejemplo de alquiler, foto, enlace a normas y `Metricas` sin inventar resultados. Conserva una única mención visible de jurisprudencia y una de informativo en método para `web/recorridos/paginas.spec.ts:7-15` y `web/recorridos/portada.spec.ts:4-13`.
3. En `web/componentes/Publica.tsx` añade al pie, dentro de «Información legal», un enlace nativo o `Link` con `prefetch={false}` rotulado «Centro de confianza» a `/metodo/confianza`. Conserva los demás destinos, el orden relativo, la navegación principal y el manejo de fecha no disponible. No cambies `Fuente`, textos legales, menús, preferencias, cabeceras de seguridad ni accesos a la copia. Ningún acceso adicional al BOE, al chat o a la sesión.
4. En `web/lib/metodo/confianza.ts` exporta una única ficha editorial local `fichaConfianza` y `textoComite(): string`. Exporta también el esquema Zod estricto `esquemaFichaConfianza`. Valida en ejecución `{ titulo, fecha, aviso, apartados }` con fecha ISO de corte y una lista ordenada no vacía de apartados con `id` único, `titulo`, `estado` y `detalle` en español, sin cadenas vacías. Estados visibles «Comprobado en local», «Pendiente de verificar» y «Pendiente de aprobación». Fija como corte de este contraste `2026-12-14`, fecha de la revisión de la mesa y de F4-ALCANCE, independiente del reloj y de la marca del BOE. Encabezado «Centro de confianza» y aviso «Borrador para evaluación. No envíe expedientes ni datos personales.» Mantén la misma fecha, textos y orden en ambos formatos. El contenido debe poder leerse sin saber nada del repositorio. No incluyas instrucciones de trabajo, rutas internas ni terminología de la cola.
5. Cubre los apartados de §20 con estos identificadores y alcance. Da un título y una explicación breve por cada uno, indicando qué falta acreditar y qué debe comprobar el despacho. No conviertas una obligación o un plan en una garantía.
   - `ubicacion`, pendiente de verificar. Distingue consulta de legislación, almacenamiento de documentos e inferencia. Falta acreditar regiones efectivas, transferencias y destino por función.
   - `subencargados` y `entrenamiento`, pendientes de verificar. Faltan la relación contractual y las condiciones por servicio sobre uso de datos, entrenamiento y conservación. No prometas ausencia de entrenamiento ni residencia europea.
   - `cifrado`, pendiente de verificar. Separa tránsito, reposo y copias. `web/lib/integraciones/boveda.ts:11-16` y `cifrado.ts:3-17` solo permiten mencionar de forma acotada el cifrado local de credenciales de integración. No lo extrapoles a expedientes, transporte o respaldos.
   - `acceso`, comprobado en local solo para el segundo factor de la cuenta en el código integrado. `web/lib/cuenta/auth.ts:55-64`, `mfa.ts:76-101` y `sesion.ts:46-61` del mismo directorio. La sesión se abre al confirmar el segundo factor. La verificación del despliegue y el inicio de sesión único del despacho siguen pendientes. El vínculo local de P1-SSOC permite comprobar pruebas de identidad, sin iniciar sesión ni conectar un proveedor. No anuncies SSO activo ni amplíes el alcance de la ficha por ello.
   - `retencion`, `incidentes` y `contacto`, pendientes de aprobación. Diferencia conservación y borrado por clase de dato, procedimiento ante incidentes y canal de contacto. No inventes plazos, correos, direcciones ni formularios.
   - `revision`, pendiente de verificar. Prueba independiente y certificaciones sin acreditar, sin logotipos o afirmaciones de conformidad. `accesibilidad`, pendiente de verificar. Indica WCAG 2.2 AA como objetivo y la revisión manual pendiente. Ofrece navegación por teclado y un fichero de texto utilizable sin conexión.
6. Crea `web/app/metodo/confianza/page.tsx` como componente de servidor. Exporta metadatos propios con título «Centro de confianza», descripción clara de su alcance provisional y `robots: { index: false, follow: false }`. Usa `Publica` una única vez, un artículo con un h1 y secciones con h2 identificadas. Coloca aviso, fecha con `time dateTime` y enlace «Descargar ficha para el comité (TXT)» visibles antes de los apartados. Usa un enlace HTML con `href="/metodo/confianza/comite"` y `download="cotejo-confianza.txt"`. Ofrece enlaces claros a método, aviso, privacidad y condiciones como borradores. Mantén el aviso existente en las tres páginas legales y el rechazo de páginas desconocidas. Ninguna nueva aceptación, consentimiento, analítica, cookie, formulario o envío. No confíes en la directiva de indexación para proteger información.
7. Sirve la descarga con `export function GET(): Response` desde `web/app/metodo/confianza/comite/route.ts`. Respuesta 200 de texto plano UTF-8 con `Content-Type: text/plain; charset=utf-8`, `Content-Disposition: attachment; filename="cotejo-confianza.txt"`, `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store` y `X-Robots-Tag: noindex, nofollow`. Mantén `web/proxy.ts:17-25`. Construye el texto desde la misma ficha, con título, aviso, fecha y por cada apartado su título, estado y explicación en líneas separadas. Un LF final. Sin HTML, scripts, enlace a datos privados ni concatenar contenido de URL, formularios, sesión o cookies. El pie y la navegación de la web quedan fuera de la ficha. No añadas un segundo fichero estático que pueda desactualizarse.
8. Reutiliza `.articulo` de `web/app/publica.css:62-74` y los tokens del proyecto. Limita los estilos nuevos que hagan falta a `web/app/metodo/confianza/confianza.module.css`. Prioriza lectura fluida, enlaces reconocibles y estado explícito en texto. Mantén el orden del documento, contraste AA, foco visible sin ocultación, zoom, lectura sin JavaScript y reflujo en móvil. Sin tablas de ancho fijo, interacciones personalizadas ni indicaciones que dependan solo de color. El lector debe llegar desde el pie, distinguir lo pendiente y descargar con teclado sin solicitar una cuenta.
9. Deja en RESULTADO una tabla de comprobación para coordinación con sección, afirmación, evidencia concreta o ausente, alcance local y validación pendiente. Incluye la divergencia del literal y enlace del BOE, fecha de copia, contacto, inventario de cookies pendiente, estado de los tres textos legales y pasos necesarios para revisar accesibilidad y publicar. No apruebes textos legales ni certificaciones.

## Comprobación previa

Sonda de solo lectura ejecutada en `0927946`, sin cambios en estos archivos hasta `9b8b398`. El segundo ámbito es una variante sintética para comprobar el orden de `rankNormas`. El dato de cobertura histórica procede del plan de empresa, línea 60.

```sh
GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx -e '
const fs=require("node:fs")
const {parseMetadata,rankNormas}=require("./src/sources/boe/parse.ts")
const original=parseMetadata(JSON.parse(fs.readFileSync("tests/fixtures/boe/lau-metadatos.json","utf8")))
const otra={...original,ambito:"Autonómico",id:"sintetica"}
console.log("orden",rankNormas([otra,original]).map(n=>n.ambito))
const metodo=fs.readFileSync("web/app/metodo/page.tsx","utf8")
const pie=fs.readFileSync("web/componentes/Publica.tsx","utf8")
const legales=fs.readFileSync("web/app/legal/[pagina]/page.tsx","utf8")
const estatal=metodo.split("\n").flatMap((linea,i)=>/estatal/i.test(linea)?[i+1]:[])
const enlace=pie.includes("/metodo/confianza")
const faltan=["web/app/metodo/confianza/page.tsx","web/app/metodo/confianza/comite/route.ts","web/lib/metodo/confianza.ts"].filter(p=>!fs.existsSync(p))
console.log("estatal",estatal,"enlace",enlace,"faltan",faltan.length,"borrador",legales.includes("Borrador pendiente de revisión del propietario"))
if(estatal.length||!enlace||faltan.length)process.exitCode=1'
```

Salida 1. `orden [ 'Estatal', 'Autonómico' ]`, `estatal [ 12, 18, 69 ] enlace false faltan 3 borrador true`. La sonda acredita el orden y el estado de los archivos. No prueba cómo se ve la página, la totalidad de la copia ni el estado de producción.

## Archivos que puedes tocar

`web/app/metodo/page.tsx`, `web/componentes/Publica.tsx`, `web/lib/metodo/confianza.ts`, `web/app/metodo/confianza/page.tsx`, `web/app/metodo/confianza/confianza.module.css`, `web/app/metodo/confianza/comite/route.ts`, `web/pruebas/publica-metodo.test.tsx`, `web/pruebas/confianza.test.tsx`, `web/pruebas/confianza-comite.test.ts`, `web/recorridos/confianza.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- `web/pruebas/publica-metodo.test.tsx` cubre `web/app/metodo/page.tsx` y `web/componentes/Publica.tsx`. Exige descripción, primer paso y alcance coherentes con F4-ALCANCE, incluida la advertencia sobre la fecha. Comprueba nombre y destino exactos del nuevo enlace en el pie, orden y conservación de los existentes, cabecera y un único `main#contenido` como destino del salto del layout. Prueba el enlace de salto real en el navegador. Prueba sello explícito sin consulta, ausencia, éxito y fallo de `actualizacion` con dependencia local controlada. Sin conexiones. Para componentes de servidor asíncronos prueba valores y composición aislando solo las fronteras necesarias. Deja el montaje real de Next al recorrido. No sustituyas por dobles los propios componentes bajo prueba.
- `web/pruebas/confianza.test.tsx` cubre `web/app/metodo/confianza/page.tsx` y `web/lib/metodo/confianza.ts`. Comprueba metadatos, título, aviso, fecha ISO y texto visible, enlaces, jerarquía, los diez identificadores en orden y cada estado esperado con una tabla independiente. Verifica que los detalles mantienen los límites concretos, sin prometer disponibilidad, certificaciones, región, entrenamiento, auditoría superada o aprobación. Contrasta los datos visibles con la ficha. Incluye esquema inválido, apartado duplicado, fecha inexistente, estado desconocido y campos de más. Usa las pruebas de tokens para los estilos y el recorrido del navegador para foco y presentación.
- `web/pruebas/confianza-comite.test.ts` cubre el GET real de `web/app/metodo/confianza/comite/route.ts` y `textoComite`. Comprueba estado, todas las cabeceras, nombre, bytes UTF-8, tildes, saltos y que el contenido no depende de la hora ni de datos de una visita. Compara los títulos, estados y detalles, incluidos los pendientes, con un resultado esperado independiente. Una diferencia, omisión o permutación en la página o en la descarga debe romper una prueba aunque ambas usen la misma ficha.
- En `web/recorridos/confianza.spec.ts` usa `accesible` y `captura` de `web/recorridos/utiles.ts:6-26` en 1440, 1024, 390 y 320 píxeles (`web/recorridos/acceso.local.ts:77-78` y `paginas.spec.ts:4-15`), en tema claro y oscuro. Prueba sin cuenta el camino desde método y su pie, navegación por teclado con foco visible y orden lógico, título de documento, idioma, salto a contenido, aviso, alcance y estados por texto, enlaces a los tres borradores y rechazo de un documento desconocido. Con `page.waitForEvent("download")` antes de activar el enlace por teclado, comprueba el nombre sugerido y los bytes reales frente al texto visible. Verifica que no hay desbordamiento horizontal ni solicitudes al chat o terceros. Incluye lectura y descarga con JavaScript desactivado en un contexto nuevo. No dependas de sesión o proveedor.
- Acredita los controles automáticos sin omitir infracciones ni cambiar reglas, configuración o estilos globales. En RESULTADO deja los pasos manuales y resultados comprobables para recorrido de teclado, foco no tapado, contraste, ampliación al 200 % (plan de empresa:140), reflujo, colores forzados y lectura de título, regiones, secciones, estados y descarga con lector de pantalla. Señala cada comprobación no realizada. No deduzcas conformidad WCAG de una pasada de axe.
- Desde la raíz y con dependencias ya disponibles, máximo cinco minutos por orden. Para pruebas pesadas o asíncronas usa `{ timeout: 35_000 }` (`web/pruebas/cuenta-recuperacion.test.ts:962-965` y `web/playwright.config.ts:14`). Base local de pruebas solo mediante sus esquemas aleatorios. Comprueba su limpieza sin mostrar conexiones. Nada de `db:migrar`, `dev`, `start` o lectura manual de ficheros de entorno. Guarda salidas largas y cada informe de mutación antes del siguiente en `tmp_codex/salidas/`.

```sh
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/publica-metodo.test.tsx pruebas/confianza.test.tsx pruebas/confianza-comite.test.ts pruebas/tokens.test.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/metodo/page.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/Publica.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/metodo/confianza.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/metodo/confianza/page.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/metodo/confianza/comite/route.ts
```

- PENDIENTE DEL COORDINADOR: tras la compilación, con puertos propios y sin servidor reutilizado, `pnpm -C web exec playwright test confianza.spec.ts paginas.spec.ts portada.spec.ts` y después `pnpm -C web exec playwright test`. `web/playwright.config.ts:23-35` arranca Next. El ejecutor no lo inicia. Contrastar vistas, nombres accesibles, contraste, teclado, descarga del archivo y controles manuales sobre el resultado servido. Indicar navegador, tema, ancho y resultado, sin atribuirse pruebas de terceros.

Coordinación confirmó el primer corte local en `/metodo/confianza`, la ficha TXT sin conexión y el enlace desde el pie común. Quedan por cotejar el inventario de cookies, el texto de atribución del BOE y las páginas legales revisadas por sus responsables antes de publicar. La propuesta mantiene los borradores y los hace identificables.

## Aceptación

- Repite la sonda. Debe conservar ambos ámbitos de la prueba, sin la restricción estatal en método, con enlace y tres piezas presentes y rótulo de borrador conservado. El comité puede leer y descargar la misma ficha provisional. No cambia la navegación principal ni se presentan planes, obligaciones o controles locales como garantías del servicio.
- Órdenes del ejecutor a cero y ≥ 85 % de mutación en cada una de las cinco fuentes por separado sin contar agotados, con datos correspondientes a los bytes finales (Plan 8:19-23, `web/stryker.config.json:14-28` y regla 8g, `herramientas/lib/codex.mjs:20-23`). Informa por archivo y estado, omitidas, supervivientes, tiempos, rc y limpieza. Una ruta sin datos no acredita el corte. En RESULTADO separa implementación local, pruebas del navegador y revisión manual, legal y del propietario pendientes. Ningún despliegue o cierre editorial en esta entrega.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
