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

# G-MFA-QR-BASEB · Retirar el reto también al ocultar el componente y desprender sus nodos

Complejidad: alta (URI de autenticación, fidelidad del SVG, alternativa accesible y retirada de datos)
Carril: E
Skills: superpowers:test-driven-development, accessibility-inclusive-design, superpowers:verification-before-completion

## Antecedentes

- Reparación de G-MFA-QR-BASE. El propietario ordenó el 14/12 cerrar lo lanzado y sus reparaciones antes de concentrarse en el chat. La conexión queda aparcada. No modifiques otra pantalla, ni el segundo factor, ni dependencias. Lee `docs/encargos/RECIBOS/20261214_G-MFA-QR-BASE/{RESULTADO,REVISION}.md`, #0111 y #0112. Plan 3, entrega del QR local. Se conserva el contrato íntegro de BASE.
- Trabaja solo en `../n8nJuridico-trabajo/qr-mfa-base-b`, rama `codex/qr-mfa-base-b` desde `02518af`. Las cuatro altas de BASE ya están en el índice. Antes de editar comprueba `git diff --quiet`, `git diff --cached --name-only` y `git diff --cached --binary HEAD | shasum -a 256`, espero `8ff58f8f75d931e01cd32bc4f8f50413b3ac6be75764effdbc3dee37bea2e923`. No cambies el índice. Lee referencias del principal solo donde se indica. No mires datos reales, credenciales, entornos, resultados de otro árbol ni baterías. No uses servicios, red ni modelos.

- Orden del propietario de 14/12 a las 14:18:41, `pjm search "G-MFA-QR"` y `pjm search "otpauth"` (`evt_99a5c936c2654bcc8d1e`). En el principal lee `tmp_codex/mesa/COORDINADOR.md:176-192` y `tmp_codex/mesa/respuestas/20261214-141849-G-MFA-UI-RECUPERACIONB.md` de la misma mesa. **Solo cuatro archivos nuevos** y RESULTADO. Esta base no se conecta a ninguna pantalla. La eventual conexión requerirá autorización posterior. No toques `SegundoFactor.tsx`, sus pruebas, rutas, servidor, recorridos, marca global, CSS, dependencias, configuración ni controles.
- Lee Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:82-98`, `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240-245`, `docs/DECISIONES.md` D7, D27, D33 y D35, `docs/conocimiento/paginas/trampas-encargos.md:43-55`. Con `rg -i 'otpauth|código qr|semilla.*base32|clave manual' docs/`, véanse `docs/encargos/RECIBOS/20261213_G-MFA-UI/REVISION.md` y `docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACION/REVISION.md:17-52`. Los cuatro `pjm precheck` sin avisos. Solo personas, correos y semillas inventados. Sin cuentas, sesiones, códigos en uso, red externa, API, secretos, `.env.local` o bases reales.
- Referencia `f636e8e`. `web/lib/cuenta/totp.ts:1-17,21-34,43-49` usa Base32, SHA-1, seis cifras y paso de 30 s. No importes ese módulo de Node en el cliente. `web/lib/cuenta/acceso.ts:10` limita el correo a 254 y aplica `z.email()`. `web/lib/cuenta/mfa.ts:122-134,141-150` conoce la cuenta del reto y devuelve modo y semilla de 20 bytes (32 caracteres Base32), sin correo. `web/componentes/cuenta/SegundoFactor.tsx:38-52` ofrece hoy la clave manual. Mantén su contrato accesible que usan `web/pruebas/cuenta-mfa-ui.test.tsx:285-294` y `web/recorridos/cuenta.spec.ts`. La instancia futura recibirá el correo de la cuenta del reto actual. No lo obtengas de un campo de acceso, sesión previa, URL, almacenamiento o suposición.
- Coordinación ha fijado `uqr` 0.1.3, MIT, sin dependencias, en web en `f636e8e`. En el worktree usa solo `import { encode } from "uqr"`. Si no está la versión verificada declara el bloqueo, sin instalar, descargar ni copiar código de la librería. La copia de control del principal sirve solo para reproducir la comprobación previa.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto sin `any`. Lee desde `web/node_modules/next/dist/docs/app/` las guías `getting-started/server-and-client-components.md:103-129`, `api-reference/directives/use-client.md:10-50` y `guides/testing/vitest.md`. Justifica con `NUEVO-PORQUE:` la separación del constructor puro y la presentación. No cambies el cálculo ni la validación del TOTP de servidor.
2. En `web/lib/cuenta/uri-totp.ts` exporta `esSemillaTotp(valor: unknown): valor is string` y `uriTotp(correo: string, semilla: string): string | null`. Una sola constante de emisor de marca provisional `"Cotejo"` para etiqueta e `issuer`. Nunca la tomes del correo o del navegador. Exige semilla exacta `^[A-Z2-7]{32}$`, sin espacios, relleno ni cambios de caja, y correo válido con Zod `z.string().max(254).pipe(z.email())`. Usa el correo recibido tal cual, sin cambiar la identidad, sin completar valores ni arreglar datos dañados. Devuelve `null` en error sin propagar detalles del validador.
3. Devuelve exactamente `otpauth://totp/<emisor>:<correo>?secret=<semilla>&issuer=<emisor>&algorithm=SHA1&digits=6&period=30`. Codifica emisor y correo separadamente como componentes UTF-8 de URI, conservando solo los caracteres no reservados de RFC 3986. Deja los dos puntos literales como separador, no codifiques el conjunto ni dupliques el escape. Ejemplos `+` → `%2B`, `@` → `%40` y apóstrofo → `%27`. Una sola aparición de cada parámetro, en el orden indicado. La URI solo existe en memoria para el codificador.
4. En `web/componentes/cuenta/ClaveTotp.tsx` exporta el componente de cliente `ClaveTotp({ correo, semilla }: { correo: string; semilla: string })` autónomo. Sin peticiones, navegación ni efectos sobre otros componentes. El montaje futuro vendrá después de preparar el reto en el cliente. El HTML de servidor no incluye semilla, correo, URI ni matriz. La directiva `"use client"` por sí sola no evita el prerenderizado. Mantén la primera representación compatible con hidratación. Puedes crear SVG y `code` en JSX y rellenar el trazado y la clave tras el montaje mediante referencias y `useLayoutEffect`, limpiándolos al salir. No incluyas estas props en un componente de servidor.
5. Con URI válida llama a `encode(uri, { ecc: "M", border: 4 })`. La librería ya incluye el margen blanco en `size` y `data`. No lo añadas otra vez. En SVG React cuadrado, `viewBox="0 0 <size> <size>"`, fondo blanco opaco y un `path` negro sin trazo. Por cada `data[y][x] === true`, en orden por filas, añade `M<x> <y>h1v1h-1z`, sin otra geometría. Mantén las coordenadas enteras, `shapeRendering="crispEdges"`, proporciones, colores negro y blanco también en tema oscuro y zona tranquila intacta. Centra el SVG, da ancho natural de cuatro píxeles por módulo como propuesta de diseño, `maxWidth: "100%"` y alto automático en el contenedor existente (`web/app/cuenta.css:27-57` y `web/app/base.css:116-119`). Sin CSS global, logos, recortes ni inversiones. Sin `dangerouslySetInnerHTML`, URL de datos, imágenes externas, descarga ni `renderSVG`.
6. Antes del QR, «Escanee el código QR para añadir esta cuenta». No dupliques la guía de la pantalla ni la frase que comprueba `web/pruebas/cuenta-mfa-ui.test.tsx:291`. SVG con `role="img"`, `aria-label="Código QR para configurar el segundo factor"` y `focusable="false"`. Debajo «¿No puede escanear? Introduzca esta clave». Conserva `dl.cuenta-campo` con `dt` de texto «Clave de configuración», id único de `useId`, `dd aria-labelledby` enlazado y un solo `code` seleccionable (`userSelect: "all"` y `overflowWrap: "anywhere"`). La definición contiene únicamente la semilla. Es la alternativa manual al QR. Mantén el orden de lectura, sin controles adicionales ni cambios de foco. La futura pantalla conserva guía, advertencias, campo, envío y cancelación.
7. Si la semilla es inválida no muestres clave ni QR y devuelve un aviso local de configuración inválida. Si es válida y falta un correo válido o el codificador falla, conserva la alternativa manual y avisa «No se pudo generar el código QR. Introduzca la clave manualmente». En ese caso oculta QR e instrucciones de escaneo y evita un gráfico vacío con nombre de imagen. Sin reintentos, detalle de la excepción ni URI de sustitución. Estos son estados defensivos del componente. No autorizan inferir una cuenta para el alta en frío.
8. No conserves secretos de un reto tras sustituirlo, retirarlo o desmontar. Comprueba `pagehide` y descarta entonces la representación, sin restaurarla en `pageshow` con el mismo reto. Limpia atributos del dibujo y contenido manual incluso en los nodos retirados. Restaura correctamente el montaje doble de StrictMode y retira escuchas. En un cambio de datos no muestres una matriz obsoleta al lado de la nueva clave ni después de un error. No prometas borrar cadenas de la memoria gestionada por JavaScript. No almacenes la URI, correo, clave ni matriz en atributos auxiliares, texto alternativo, título, URL, mensajes, registros, trazas, almacenamiento, caché persistente ni portapapeles. Solo el `d` del gráfico y el `code` manual pueden representar la credencial en el DOM.

9. Reproduce los dos fallos antes de cambiar producción. En `ClaveTotp.tsx:42-65` se pierde la escucha cuando se desconectan temporalmente los efectos de React. En StrictMode con una clave ya visible, suspende un hermano de la misma frontera de Suspense, y por separado oculta mediante Activity. Mientras está oculto deben quedar vacíos texto y trazado. Al reanudar sin salida debe volver el contenido del reto vigente. Si durante la pausa hubo `pagehide`, también seguido de `pageshow`, no reaparece ese reto al reactivar, volver a representar ni repetir la pausa. El evento con el contenido visible sigue descartando. Si se presenta una semilla nueva válida tras la retirada, deja funcionar el nuevo reto. Mantén las instancias independientes, sin catálogos globales de datos del reto, sin suscripciones residuales al desmontar ni escuchas duplicadas en modo estricto.
10. En `ClaveTotp.tsx:45-51,61-71` vacía los propios nodos Text y Attr de la clave y la geometría antes de desvincularlos cuando cambian los datos, se invalidan, se oculta la vista, sale la página o se desmonta. La eliminación de texto agregado o del atributo sin limpiar sus hojas es insuficiente. Conserva la coherencia clave/matriz del nuevo reto. Prueba las referencias capturadas antes del cambio y los nodos retirados de un observador de hijos y subárbol sin oldValue. Respeta las comprobaciones anteriores de los elementos, sus atributos y las dos instancias. Una representación sin cambios debe mantener el contenido vigente. Ninguna promesa de borrar cadenas, registros con oldValue o copias ajenas a la interfaz.

## Comprobación previa

Sonda de la reparación, con datos ficticios en memoria. Desde la raíz asignada ejecuta antes y después, tras verificar la huella SHA-256 `2353e7409b551626f289510889a601a1e896b725b098ed0351c501ae94876d6b`. La controlé en este mismo árbol sobre el acumulado intacto. Dio rc 1, seis grupos fallidos.

```sh
sonda=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/qr-mfa/retirada.sh
shasum -a 256 "$sonda"
/bin/zsh -e "$sonda" "$PWD"
```

En cambio, invalidación, desmontaje y salida, las dos hojas antiguas siguen con valor aunque los dos elementos estén vacíos o actualizados. El observador recupera la clave del nodo retirado en tres de cuatro. Patrones `11001,11000,11001,11001`, con control estable `11110`. En Suspense y Activity, tanto con evento como sin él sale `11 00 11`. Con evento debe acabar en `00`, como en el control visible. Espera cero grupos con fallo, rc 0. No dependas de este guion en los archivos de pruebas. Escribe regresiones autónomas rojas para ambos defectos y sus controles verdes antes de reparar. Comprueba expresamente que los nodos viejos queden vacíos, no solo diferentes del valor anterior.

Los dos controles históricos siguientes conservan sus códigos de salida.

En la raíz del principal `0fe8494` con StrictMode, jsdom y un único doble de transporte local, esta orden dio rc 1, `preparaciones: 1, otros: 0, manual: true, qr: 0, svg: 0`. El alta en frío es manual. Esta sonda seguirá mostrando esa situación hasta la tarjeta de conexión. Las exportaciones ya existen en BASEB. El rojo de esta tarjeta es el de la retirada.

```sh
(cd web && env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node --import tsx - <<'NODE'
const w=new (require("jsdom").JSDOM)("",{url:"https://ejemplo.test/cuenta/mfa"}).window;
for(const k of ["window","document","HTMLElement","Node","Event","FormData","MutationObserver","getComputedStyle"])globalThis[k]=w[k];
const {act,cleanup,render,fireEvent,screen}=require("@testing-library/react"),React=require("react");
const {AppRouterContext}=require("next/dist/shared/lib/app-router-context.shared-runtime");
const Pagina=require("./app/cuenta/mfa/page.tsx").default;
const h=React.createElement,semilla="AZ27".repeat(8);let preparaciones=0,otros=0;
globalThis.fetch=async(url,o)=>{
 if(url==="/api/cuenta/mfa"&&o.method==="POST"&&o.body===JSON.stringify({accion:"preparar"}))preparaciones++;else otros++;
 return Response.json({modo:"alta",semilla})
};
(async()=>{
 render(h(AppRouterContext.Provider,{value:{}},h(React.StrictMode,null,h(Pagina))));
 await act(async()=>{});
 const manual=screen.queryByLabelText("Clave de configuración")?.textContent===semilla;
 const qr=screen.queryAllByRole("img",{name:/QR/i}).length,svg=document.querySelectorAll("svg").length;
 const salida={preparaciones,otros,manual,qr,svg};cleanup();w.close();console.log(salida);
 if(preparaciones!==1||otros||!manual)process.exitCode=2;else if(!qr)process.exitCode=1
})().catch(e=>{console.error(e.name);process.exit(2)});
NODE
)
```

Contraste sintético independiente. Desde el principal, solo esta sonda y sin escribir nada allí. Usé el módulo local de control, SHA-256 de `dist/index.mjs` `7f0e61c2f13bb3724edee7bfb876e13c54ac9ee4fcfa283c9fa93cfb1241c325`. Véanse `dist/index.mjs:597-655` y `dist/index.d.ts:5-43,60-82` de `uqr` 0.1.3. Resultado rc 0. Con correos de longitudes 23, 21 y 254, obtuve respectivamente versiones 8, 8 y 15, lados 57, 57 y 85 y módulos negros 1248, 1270 y 2950. Borde y reconstrucción exactos. Tanto las opciones por defecto como L con borde 4 cambian la matriz. Son controles de los ejemplos, no constantes del componente ni una decodificación.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node --input-type=module <<'JS'
import {encode} from "./tmp_codex/salidas/coord-relevo/qr-mfa/control/node_modules/uqr/dist/index.mjs"
import {createRequire} from "node:module"
const z=createRequire(new URL("./web/package.json",import.meta.url))("zod").z
const correo="ana+uno@example.invalid",semilla="AZ27".repeat(8),emisor="Cotejo"
const uri=c=>"otpauth://totp/"+encodeURIComponent(emisor)+":"+encodeURIComponent(c).replaceAll("'","%27")+"?secret="+semilla+"&issuer="+encodeURIComponent(emisor)+"&algorithm=SHA1&digits=6&period=30"
const exacta="otpauth://totp/Cotejo:ana%2Buno%40example.invalid?secret="+semilla+"&issuer=Cotejo&algorithm=SHA1&digits=6&period=30"
if(uri(correo)!==exacta||!uri("l'ana@example.invalid").includes("l%27ana%40example.invalid?"))throw Error()
for(const c of [correo,"l'ana@example.invalid","a".repeat(64)+"@"+"b".repeat(62)+"."+"c".repeat(62)+"."+"d".repeat(58)+".test"]){
 const valida=z.string().max(254).pipe(z.email()).safeParse(c).success
 const s=uri(c), m=encode(s,{ecc:"M",border:4}),sin=encode(s,{ecc:"M",border:0})
 const borde=m.size===sin.size+8&&m.data.every((r,y)=>r.every((v,x)=>v===(sin.data[y-4]?.[x-4]??false)))
 const negro=m.data.flat().filter(Boolean).length
 const d=m.data.map((r,y)=>r.map((v,x)=>v?'M'+x+' '+y+'h1v1h-1z':'').join('')).join('')
 const a=Array.from({length:m.size},()=>Array(m.size).fill(false))
 const rx=/M(\d+) (\d+)h1v1h-1z/g
 const piezas=[...d.matchAll(rx)];if(piezas.map(x=>x[0]).join('')!==d)throw Error()
 for(const [,x,y] of piezas){if(+x>=m.size||+y>=m.size||a[+y][+x])throw Error();a[+y][+x]=true}
 const reconstruida=JSON.stringify(a)===JSON.stringify(m.data)
 if(!reconstruida)throw Error()
 const cambia=(q)=>q.size!==m.size||q.data.some((r,y)=>r.some((v,x)=>v!==m.data[y][x]))
 console.log({largo:c.length,valida,version:m.version,lado:m.size,negro,borde,reconstruida,defecto:cambia(encode(s)),otra:cambia(encode(s,{ecc:"L",border:4}))})
 if(!valida||!borde||!negro)process.exitCode=1
}
JS
```

## Archivos que puedes tocar

- `web/lib/cuenta/uri-totp.ts`
- `web/componentes/cuenta/ClaveTotp.tsx`
- `web/pruebas/cuenta-uri-totp.test.ts`
- `web/pruebas/cuenta-clave-totp.test.tsx`
- `tmp_codex/RESULTADO.md`

## Tests

- Amplía las pruebas jsdom de `web/pruebas/cuenta-clave-totp.test.tsx` en torno a las líneas 400-482 con los dos grupos de aceptación de los puntos 9 y 10 y sus respectivos controles. Conserva las de URI. Asegura que la limpieza no dependa de leer el texto del nuevo reto y que una segunda instancia no reciba los efectos del descarte local de la primera. Si ambas están montadas, pagehide sí afecta a ambas.
- La espera en cola cuenta para el límite. Ante cualquier orden costosa utiliza `timeout -k 8 280 env GIT_DIR=/nonexistent N8N_LIVE=0` seguido de la orden (sin duplicar la asignación inicial). Mide el tiempo, preserva el rc y distingue espera, ejecución y limpieza. Un 124, 137 o JSON viejo no acredita la prueba. Si quedan esquemas propios informa de ellos sin borrar recursos ajenos. Registra en RESULTADO las órdenes conforme avanzas.

- `web/pruebas/cuenta-uri-totp.test.ts`. Comprueba igualdad completa con una cadena independiente construida como `exacta` en la sonda. Analiza protocolo, host, etiqueta, separador, orden, nombres, unicidad y valores de los cinco parámetros. Incluye correo con punto, suma y apóstrofo y el límite 254 frente a 255. Prueba que se conserva la identidad de entrada. Rechaza ausencia de correo, campo vacío, espacios, control o salto final, dos puntos, barra, fragmento, parámetro añadido, arroba doble y escape ya escrito. En semilla, prueba 31, 32, 33, caracteres 2 y 7 válidos, 0, 1, 8, minúscula, espacio, salto final, `=` y tipo distinto. Sin normalización ni recorte accidental. Una URI inválida no llega al codificador.
- `web/pruebas/cuenta-clave-totp.test.tsx` con `// @vitest-environment jsdom`, Testing Library y StrictMode. Usa `encode` real del paquete instalado para el control y una URI esperada independiente. Reconstruye desde el atributo `d` todo el mapa de módulos, por coordenada, con el método de la sonda. Exige coincidencia de tamaño, orientación y de cada celda. Verifica sintaxis completa, coordenadas dentro de la vista, ninguna repetida, color, fondo y borde blanco exacto respecto al control sin margen. Prueba los tres casos anteriores, y diferencia respecto al mismo dato sin opciones, L con borde 4 y una segunda semilla válida. Esta comparación protege contra transposición, doble margen o matriz fija. No sustituyas la matriz por un recuento o una instantánea del DOM.
- Comprueba roles, nombres, asociación de cada clave manual en dos instancias simultáneas, lectura en orden, estilo de selección, ausencia de foco robado y nombre sin datos sensibles. Cambia primero solo correo y después solo semilla. Cubre datos válidos, inválidos, retorno a válido y fallo del codificador con excepción marcada de prueba. Aísla ese único doble de los controles reales. Verifica la alternativa correcta y que no quede gráfico anterior ni aparezca el detalle del error. Con `renderToStaticMarkup` de `react-dom/server` comprueba que no hay datos ni trazado sensible en el HTML inicial. En el cliente contrasta la limpieza al desmontar y con `pagehide` seguido de `pageshow`, conservando solo referencias para verificar que se vacían. Comprueba eliminación de escuchas y que una nueva instancia autorizada funciona.
- Falla ante llamadas de red, escritura en almacenamiento, cambio de ubicación, copia o registros de la interfaz. Comprueba que ninguna cadena privada aparezca donde no corresponde, tampoco en rutas de error. Aserciones booleanas, mensajes neutros, ningún valor de fixture en títulos, fallos, informes ni salidas. Evita volcados automáticos de Testing Library (precedente de `docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACION/codex.diff:853-871` de A, `configure` con `getElementError` neutro). Restaura configuración, nodos y dobles. No guardes capturas ni trazas.
- Ejecuta desde la raíz del worktree, sin instalar dependencias ni iniciar servidores. Cola de pesados, cinco minutos como máximo por orden. La suite general usa los esquemas temporales propios de web. No migres, arranques servidores ni uses datos reales.

```sh
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-uri-totp.test.ts pruebas/cuenta-clave-totp.test.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web build
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/uri-totp.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/cuenta/ClaveTotp.tsx
```

- Guarda salidas voluminosas en `tmp_codex/salidas/`. Antes de sobrescribir cada `web/reports/mutation/mutation.json` coteja `source` con los bytes finales y conserva por fuente su resumen de estados y ubicaciones. Indica los siete estados de `herramientas/lib/mutacion-web.mjs:13-25` y tasa `100 × Killed / (Killed + Survived + NoCoverage)`. Informa también la tasa si los agotados y errores de ejecución solo sumaran al denominador. Si la cola impide terminar, separa tiempos de espera y ejecución y repite en exclusiva con `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate <fuente>`, sustituyendo por cada ruta relativa anterior. No mezcles pasadas de una misma fuente. Informa de los supervivientes por línea y mutador.

## Aceptación

- Se obtienen la URI exacta y el SVG legible con la clave manual seleccionable, sin emitir correo, semilla, URI ni matriz fuera de su representación prevista. Componentes independientes de las pantallas actuales, datos solo de prueba y limpieza verificada. Las cuatro rutas nuevas y RESULTADO son todo el alcance.
- Órdenes del ejecutor a cero y ≥ 85 % de mutación por fuente excluyendo agotados (D27, `web/stryker.config.json:14-28` y regla 8g en `herramientas/lib/codex.mjs:20-23`). Sin archivos omitidos ni informes vacíos. En `tmp_codex/RESULTADO.md` deja Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, versión, rojos y verdes, comprobación de matriz, limpieza, rc y límites. No presentes la comparación con el codificador como una lectura de un autenticador ni como alta ya integrada.

## Dudas para el coordinador

- PENDIENTE DEL COORDINADOR: cotejar `uqr` instalado y decodificar el SVG resultante por una vía independiente y local con datos ficticios. Comparar en memoria y retener solo el veredicto, sin captura, trazas ni volcado. Si se autoriza retomar la conexión tras ambas reparaciones, resolver por separado cómo entregar al cliente el correo autenticado del reto también en frío, sin inferirlo ni exponer datos de una cuenta ajena. La conexión está aparcada.
- PENDIENTE DEL COORDINADOR: en la conexión contrastar claro y oscuro, móvil, foco, ampliación, clave manual, alta en frío y diálogo, reinscripción según el contrato aprobado y verificación ordinaria sin QR. Repetir con el servidor de pruebas aislado `pnpm -C web exec playwright test cuenta.spec.ts -g 'el alta abre una sesión|en móvil el acceso desde el compositor'` y la suite vigente sin registrar credenciales. PENDIENTE DEL PROPIETARIO: marca definitiva. Por ahora «Cotejo» en la única constante.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
