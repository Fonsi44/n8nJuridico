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

# G-MFA-UI-RECUPERACIONB · Retirar los datos del segundo factor si falta confirmación y observar toda la reentrada

Complejidad: alta (resultado incierto, limpieza antes de navegar y reapertura de dos diálogos)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación prioritaria sobre el índice íntegro de G-MFA-UI-RECUPERACION (A), base original `76d27ac` y SHA-256 del diff binario `745ab192198bd4f3e6939d86318c52051691f0aee895ba445f89127be21b5769`, trasladado al nuevo worktree B con base `0fe8494`. Lee `docs/encargos/RECIBOS/20261214_G-MFA-UI-RECUPERACION/ENCARGO.md`, `RESULTADO.md` y `REVISION.md:8-66` del mismo recibo (NO). SHA-256 respectivos de ENCARGO y REVISION `36e8e7f362f2b18e6853c9a9755db86f1ad9f39071f861c0ebf02c71808c6d09` y `9388124f6a21889a255ee4888edbbfbdd554a60959ca0baffd1ca16c734e99c6`. Atiende los cinco puntos del dictamen y la devolución 062228 retomada a las 14:18:41 del 14/12 (`pjm search "G-MFA-QR"`, `evt_99a5c936c2654bcc8d1e`). Si falta el acumulado, registra el bloqueo sin reconstruir desde main ni tocar índice, otros árboles o recibos.
- Plan 3 `docs/superpowers/plans/2026-12-12-motor-expedientes.md:82-94,98`, `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:240-245` y D7, D27, D33, D35 de `docs/DECISIONES.md`. `rg -ni 'G-MFA-UI-RECUPERACION|G-MFA-REINSCRIPCION' docs/`, `pjm search "G-MFA-UI-RECUPERACION"` y `pjm precheck` sin avisos en las cinco rutas. Relee `docs/conocimiento/paginas/trampas-encargos.md:43-55` y las guías locales de Next de componentes de cliente y navegación. Sin clientes reales, red externa, cambios de controles, servidor ni otras pantallas. No introduzcas QR ni alteres el contrato del alta. No cambies `Acceso.tsx`, `Dialogo.tsx` ni `Invitaciones.tsx`.
- `web/lib/bd/conexion.ts:47-62` confirma la transacción antes de publicar cookies en `web/lib/cuenta/sesion.ts:46-60`. `web/app/api/cuenta/mfa/route.ts:5-15` puede responder 503 después de ese punto. El DELETE cancela también una sesión iniciada (`sesion.ts:63-75`). `web/lib/cuenta/mfa.ts:33-35,177-184`, `web/lib/http.ts:7` y el control de origen fijan los rechazos definidos. No infieras del 503 si se abrió sesión o se consumió la prueba.
- En A, `web/componentes/cuenta/SegundoFactor.tsx:360-435,482-506` usa `respuesta.ok` en `rechazo`, permite repetir con 503 y deja el botón de `:345-355`. `web/pruebas/cuenta-mfa-ui.test.tsx:436-459` exige ese reintento. `web/recorridos/cuenta.spec.ts:54-69` solo cuenta la lista de reentrada después de ocultar el diálogo. En `RESULTADO.md:3,45,59` de A constan 238/238 focales, 552/552 de web y 91,99 % en SegundoFactor y 94,67 % en Equipo. Son los resultados anteriores a esta reparación.

## Lo que hay que hacer

1. TDD en español y TypeScript estricto. Antes de tocar la interfaz, corrige en `cuenta-mfa-ui.test.tsx:436-459` la expectativa equivocada de 503 tras enviar código, completa las dos comparaciones exactas de petición indicadas en el paso 2 y añade la matriz de abajo. Acredita los rojos sobre A, incluido el enlace en frío, y el verde tras B. Conserva los 503 de preparación y las pruebas de cierre de sesión separadas.
2. En `SegundoFactor.tsx:33-41` añade `redirect: "error"` al `RequestInit` de **cada** POST con `"codigo" in datos`. Un 307 o 308 se puede seguir antes de observar respuesta. No sigas una redirección ni repitas el POST. Si el transporte rechaza, pasa a incierto. Si llega una respuesta marcada `redirected === true`, aunque su estado final sea 200 o 401, trátala como incierta sin leer el cuerpo. Conserva la negativa al 302 recibido directamente. En `cuenta-mfa-ui.test.tsx:155-166,622-636` añade solo esa propiedad a las expectativas de los envíos con código. Mantén igualdad profunda tras retirar exclusivamente `signal` y comprueba su ciclo por separado. Sin cambio en el inicio de sesión, la preparación y el DELETE, ni siquiera una nueva propiedad con `undefined`.
3. En `SegundoFactor.tsx:388-435` distingue por solicitud y estado, sin usar `ok` como evidencia. Para cualquier envío con `"codigo" in datos`, solo 200 y contrato estricto por operación llevan a `completar` con éxito. Mantén `:9-23,391-409`. En entrada ordinaria y `recuperar` exige exactamente identidad válida (UUID y correo), en alta, `regenerar` y confirmación de sustitución exige además diez cadenas distintas de 20 dígitos hexadecimales en minúsculas. En el primer paso `reinscribir`, con TOTP actual o recuperación, admite solo `{modo:"reinscribir",semilla}` base32 de 32 caracteres y continúa al nuevo TOTP sin dar acceso. Un 200 de forma errónea o JSON ilegible es incierto. Ante una respuesta directa 400 de validación, 401, 403 o 429 conserva el aviso local según estado, campo vacío enfocado y reintento explícito. Para cualquier otro estado, incluido 2xx distinto de 200, redirección recibida, espera del servidor o error 5xx, y ante fallo de transporte o lectura, pasa a `incierto`. Nunca leas mensajes del servidor ni proceses un lote parcial. No extrapoles al POST de preparación sin código ni a la cancelación.
4. En incierto sustituye el formulario por el aviso local en `role="alert"`, explica el retorno y la regeneración. Retira inmediatamente campo, clave, lista, opciones de nueva prueba y cancelación que borra la sesión. Sin éxito, DELETE, reenvío, `alCompletar`, `alCancelar` automático, refresco ni navegación automática. En la página en frío (`web/app/cuenta/mfa/page.tsx:6-11`) deja «Volver a la mesa» como enlace enfocado, activable por teclado y con `href="/mesa"`, como la salida de `fin`. En el diálogo (`web/componentes/cuenta/Acceso.tsx:284`) permite el cierre local y respeta su foco. Mantén un solo envío, invalida respuestas, JSON y portapapeles tardíos al cerrar, perder `open` antes de `close`, pulsar Escape, recibir `pagehide` o desmontar. No reintroduzcas secretos al volver. En preparación sigue habiendo una única petición incluso en StrictMode. Un 503 sin código permite «Reintentar», un 401 en frío vuelve a `/mesa#iniciar-sesion` y en diálogo queda local. Conserva el DELETE solo por cancelación expresa del reto sin concluir.
5. En `SegundoFactor.tsx:368-381,419-435,438-480` liga la vigencia a la apertura concreta y al controlador de esa operación. En un mismo `dialog`, quitar `open` y reponerlo en la misma tarea invalida de manera irreversible la apertura anterior incluso antes del evento `close`. No basta leer `modal.open` al entregar la mutación. Observa con `attributeOldValue: true` y `attributeFilter: ["open"]`. Distingue la transición presente a ausente por el valor anterior del registro siguiente o el valor final si es el último. Considera los registros pendientes antes de usar una respuesta o entregar una continuación (`takeRecords()` con el mismo tratamiento). No confundas añadir por primera vez, volver a escribir el atributo presente o el montaje doble de StrictMode con perderlo. Si eliges otra técnica, demuestra las mismas garantías con las pruebas. Aborta, invalida y limpia inmediatamente al perder la apertura. Una promesa antigua de fetch, JSON o portapapeles no cambia el foco, entrega identidad, recupera un lote ni publica avisos en la nueva apertura. Respeta la apertura inicial legítima y el montaje posterior de un reto nuevo.
6. En `SegundoFactor.tsx:121-131,375-381,482-502` limpia el lote visible y vacía las referencias a elementos retirados **antes** de invocar `alCompletar`, `router.replace` o la continuación de `Acceso.tsx:194-197` que llama a `router.refresh`. No basta programar el cambio de estado. Desde el evento de usuario puedes confirmar el desmontaje con `flushSync` ya importado y la limpieza del efecto de disposición. Nunca durante render. Bloquea una segunda continuación o copia tardía. Prueba también el cierre con el lote ya montado y el acuse marcado. Evita robar foco a la nueva apertura y conserva la salida de página por teclado.
7. Preserva el resto de A. POST con `cache:"no-store"` y cuerpo exacto de cada acción, mensajes y advertencias previas de consumo y sustitución, Intro, cambio y limpieza de modos, copia solo bajo acción expresa con alternativa manual, acuse antes de continuar una única vez y salida ordinaria sin lote. Mantén `Equipo.tsx:175-236`, el restablecimiento solo de miembros por titular y la separación de invitación, canje, retirada y actividad. Conserva los mensajes locales de 403 y 404, sin filtrar pertenencias, y la invalidación si cambia la selección. Los cambios de servidor, membresía múltiple y otros recorridos siguen fuera. No reescribas lo ya correcto en las cinco rutas.
8. En `Equipo.tsx:196-236,259-282` permite que el titular abra **de nuevo al mismo miembro** después de perder `open` sin esperar el `close` anterior. Un booleano que ya vale `true` no distingue dos aperturas. Usa una identidad distinta por apertura también si coincide el miembro, con desmontaje del diálogo anterior, cancelación de su petición local y retorno de foco ligado a la identidad vigente. Que el `close` y la respuesta tardía de la primera no cierren ni alteren la segunda. Mantén la autorización del servidor, el aislamiento entre miembros, la advertencia de que cerrar no detiene la solicitud enviada y la devolución de foco al disparador al cerrar la apertura actual.
9. En `web/recorridos/cuenta.spec.ts:17-71`, solo en reentrada (`alta` presente), instala antes de verificar un observador pasivo del diálogo ya abierto. Comprueba al iniciar y observa `childList` y `subtree` hasta su cierre. Detecta la lista de `SegundoFactor.tsx:156` por el propio nodo añadido o un descendiente (`ol[aria-label="Códigos de recuperación"]`), aun separado del documento al entregar el registro. Acumula un booleano de montaje. Vacía también `takeRecords()` antes de desconectar. Asegura en `finally` la desconexión y la liberación de recursos incluso si falla el envío o la espera. Si no se logra observar todo el intervalo, falla con mensaje local neutro. No basta el recuento final. Sin guardar nodos retirados, contenido, atributos sensibles, material de autenticación ni árbol. Solo cruza al proceso de prueba el booleano o recuento. Mantén en alta (`!alta`) los diez elementos, el acuse y «Continuar» antes del cierre, los dos casos de `pruebaMfa`, permisos, sesión, historial y pregunta móvil intactos. Sin trazas, vídeo, capturas ni volcado del árbol durante el paso, tampoco en errores. No alteres `completarAlta` ni la configuración.

## Comprobación previa

- Comprobé los cinco archivos y la huella citada con `git diff --cached --name-only` y `git diff --cached --binary | shasum -a 256` en A y tras el traslado a `0fe8494` en B. `git diff --name-only` vacío antes de empezar. En el principal, `node herramientas/codex.mjs carriles` dio 2551 rutas y cero sin asignación única. Para cotejar desde la raíz de B, `shasum -a 256 web/componentes/cuenta/{SegundoFactor,Equipo}.tsx web/pruebas/{cuenta-mfa-ui,cuenta-equipo-mfa}.test.tsx web/recorridos/cuenta.spec.ts tmp_codex/salidas/mutacion-A.json` dio, en orden, antes de editar:

```text
74f7537e577f01133bd837a73e46d217110844de2dec00584f249af477b0f9cb
1ca9cffeb4497339e3aba38709d87128465b607c82f185ae421593bdafd9bdfe
1bce808dc3171672329ed191dc007a158f7e955262bd1c0a2444dda899982c0b
09bf684b2b5e556f5bff2f8d01384197c8af96a84da0bfe6982f011c107dbbcd
17a3dd82b78cee6bf67c168d57e2124d620ca83a1da3f4e58a31dfac4e413b72
7ef433d9940dcd309c6454c5fca6b2f86aeb12364bf70490fa9364932aa1b75a
```
- Desde la raíz del worktree, repetida en B con el acumulado de A, sonda de observación rc 0. En cada fila se imprimen vía, estado, acción, número de envíos con código, cinco indicadores (campo, clave, Cancelar, enlace a la mesa y navegación antes de cancelar) y DELETE al pulsar Cancelar si existe. Para 503 en las siete variantes hubo un envío y un DELETE, `11100` en alta y confirmación de sustitución, `10100` en las demás. Alta con 502 también `11100`. En verificación, 302, 408 y 500 dieron `10100`, igual que los rechazos 401 y 429. Con 201 dio `00000`, sin enlace en frío. Todo sintético, sin cookies, red, base ni sesiones reales.

```sh
(cd web && env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node --import tsx - <<'NODE'
const w=new (require("jsdom").JSDOM)("",{url:"https://ejemplo.test/cuenta/mfa"}).window;
for(const k of ["window","document","HTMLElement","Node","Event","FormData","MutationObserver","getComputedStyle"])globalThis[k]=w[k];
const {act,cleanup,render,fireEvent,screen}=require("@testing-library/react"),React=require("react");
const {AppRouterContext}=require("next/dist/shared/lib/app-router-context.shared-runtime");
const Pagina=require("./app/cuenta/mfa/page.tsx").default;
let navegar=0;const montar=(C,props={})=>render(React.createElement(AppRouterContext.Provider,{value:{replace:()=>navegar++,refresh:()=>{}}},React.createElement(React.StrictMode,null,React.createElement(C,props))));
(async()=>{

 const click=async(el)=>act(async()=>{fireEvent.click(el)});
 for(const [via,status] of [["alta",503],["alta",502],["reinscribir",503],["verificar",503],["regenerar",503],["recuperar",503],["cambiar",503],["configurar",503],["verificar",401],["verificar",429],["verificar",201],["verificar",302],["verificar",408],["verificar",500]]){
   const modo=["alta","reinscribir"].includes(via)?via:"verificar";
   let envios=0,borrados=0,accion="";navegar=0;
   globalThis.fetch=async(_,op)=>{
     if(op.method==="DELETE"){borrados++;return Response.json({})}
     accion=JSON.parse(op.body).accion;
     if(accion==="preparar")return Response.json(modo==="verificar"?{modo}:{modo,semilla:"A".repeat(32)});
     envios++;return Response.json({message:"sintético"},{status});
   };
   montar(Pagina);await act(async()=>{});
   const selector={regenerar:"Regenerar códigos",cambiar:"Cambiar de dispositivo",recuperar:"Usar un código de recuperación",configurar:"Usar un código de recuperación"}[via];
   if(selector)await click(screen.getByText(selector));
   const campo=document.querySelector("input");
   fireEvent.change(campo,{target:{value:"0".repeat(["recuperar","configurar"].includes(via)?20:6)}});
   if(via==="configurar")await click(screen.getByText("Configurar otro dispositivo"));else await act(async()=>{fireEvent.submit(campo.form)});
   const cancelar=screen.queryByText("Cancelar"),control=[!!document.querySelector("input"),!!document.querySelector("dd code"),!!cancelar,!!document.querySelector('a[href="/mesa"]'),navegar>0].map(Number).join("");
   if(cancelar)await click(cancelar);
   console.log(via,status,accion,envios,control,borrados);cleanup();
 }
 w.close()
})().catch(err=>{console.error(err.name);process.exit(1)});
NODE
)
```

- Segunda orden, rc 1 en el acumulado intacto de B. Solo jsdom y respuestas inventadas. En `red` se muestran estado o rechazo, política de Request, envíos, lecturas, éxito, campo, DELETE tras cancelar y enlace en frío. Política `follow` en los tres. Un 200 simulado con `redirected: true` leyó cuerpo y completó. Un 401 así dejó el campo y permitió un DELETE. El rechazo de transporte retiró el campo pero no dejó enlace. No hubo petición de red.
- En `open` se muestran fase, alta, reapertura, señal abortada antes de liberar, continuaciones y códigos visibles. Cuatro cierres estables abortaron y dieron cero continuaciones y cero códigos. En las cuatro reaperturas del mismo diálogo no se abortó, con dos continuaciones y dos listas de diez. En `lote` tanto en página como en diálogo había diez elementos al entrar en la continuación y cero después del clic. Tras reabrir sin continuar, diez visibles y diez nodos aún con texto. En `equipo`, mismo miembro, peticiones, apertura antes y después del cierre tardío, refrescos y estabilidad del foco. Con el otro miembro dio `0 1 1 1 0 1` y con el mismo `1 1 0 0 0 1`. Son resultados sintéticos, pendientes de contraste en navegador.

```sh
(cd web && env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node --import tsx - <<'NODE'
const w=new (require("jsdom").JSDOM)("",{url:"https://ejemplo.test/cuenta/mfa"}).window;
for(const k of ["window","document","HTMLElement","Node","Event","FormData","MutationObserver","getComputedStyle"])globalThis[k]=w[k];
const {act,cleanup,render,fireEvent,screen}=require("@testing-library/react"),React=require("react");
const {AppRouterContext}=require("next/dist/shared/lib/app-router-context.shared-runtime");
const Pagina=require("./app/cuenta/mfa/page.tsx").default;
const {SegundoFactor}=require("./componentes/cuenta/SegundoFactor.tsx"),{Equipo}=require("./componentes/cuenta/Equipo.tsx");
const h=React.createElement, q=s=>document.querySelector(s), lista=()=>document.querySelectorAll("ol li code").length;
const u=i=>({id:i+"0000000-0000-4000-8000-000000000001",correo:"t"+i+"@example.invalid"});
const ok=alta=>alta?{...u(1),codigosRecuperacion:Array.from({length:10},(_,i)=>String(i).repeat(20))}:u(1);
let exito,cuantos,errores=0;
function continuar(){exito++;cuantos.push(lista())}
function montar(n){exito=0;cuantos=[];
 return render(h(AppRouterContext.Provider,{value:{replace:continuar,refresh:continuar}},h(React.StrictMode,null,n)))}
function modal(){montar(h("dialog",{open:true},h(SegundoFactor,{alCompletar:continuar,alCancelar:continuar})))}
const prep=a=>Response.json(a?{modo:"alta",semilla:"A".repeat(32)}:{modo:"verificar"});
async function enviar(){
 await act(async()=>{});const e=q("input");fireEvent.change(e,{target:{value:"0".repeat(6)}});
 await act(async()=>{fireEvent.submit(e.form)})}
const pulso=n=>fireEvent.click(screen.getByText(n));
(async()=>{
 for(const st of [200,401,"error"]){
   let politica,post=0,del=0,leido=0;
   globalThis.fetch=async(r,op)=>{
     if(op.method==="DELETE"){del++;return Response.json({})}
     if(JSON.parse(op.body).accion==="preparar")return prep(false);
     post++;politica=new Request(new URL(r,w.location.href),op).redirect;
     if(st==="error")throw TypeError();
     return {status:st,ok:st===200,redirected:true,json:async()=>{leido++;return ok(false)}}};
   montar(h(Pagina));await enviar();
   const c=screen.queryByText("Cancelar"),campo=!!q("input"),enlace=!!q('a[href="/mesa"]'),hecho=exito;
   if(c)await act(async()=>{fireEvent.click(c)});
   console.log("red",st,politica,post,leido,hecho,+campo,del,+enlace);
   if(politica!=="error"||post!==1||leido||hecho||campo||del||!enlace)errores++;
   cleanup()
 }
 for(const via of ["fetch","json"])for(const alta of [false,true])for(const abre of [false,true]){
   const t=Promise.withResolvers();let s,lecturas=0;
   globalThis.fetch=async(_,op)=>{
     if(JSON.parse(op.body).accion==="preparar")return prep(alta);
     s=op.signal;return via==="fetch"?t.promise:{status:200,json(){lecturas++;return t.promise}}};
   modal();await enviar();const d=q("dialog");
   if(!s||s.aborted||lecturas!==Number(via==="json"))throw Error();
   await act(async()=>{d.open=false;if(abre)d.open=true;await Promise.resolve()});
   const corto=s.aborted;
   await act(async()=>{t.resolve(via==="fetch"?Response.json(ok(alta)):ok(alta))});
   console.log("open",via,+alta,+abre,+corto,exito,lista());
   if(!corto||exito||lista())errores++;cleanup()
 }
 for(const modo of ["pagina","dialogo","reabrir"]){
   globalThis.fetch=async(_,op)=>JSON.parse(op.body).accion==="preparar"?prep(true):Response.json(ok(true));
   if(modo==="pagina")montar(h(Pagina));else modal();await enviar();
   if(lista()!==10)throw Error();
   const nodos=[...document.querySelectorAll("ol li code")];
   if(modo==="reabrir"){const d=q("dialog");await act(async()=>{d.open=false;d.open=true;await Promise.resolve()})}
   else{fireEvent.click(q("input"));pulso("Continuar")}
   const quedan=nodos.filter(e=>e.textContent).length;
   console.log("lote",modo,cuantos,lista(),quedan);
   if(cuantos.some(Boolean)||lista()||quedan)errores++;cleanup()
 }
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new Event("close"))};
 const integrantes=[{...u(1),rol:"titular"},{...u(2),rol:"miembro"},{...u(3),rol:"miembro"}];
 for(const mismo of [false,true]){
   const t=Promise.withResolvers();let envios=0;
   globalThis.fetch=async()=>{envios++;return t.promise};
   montar(h(Equipo,{nombre:"Prueba",integrantes}));
   const abrir=i=>{const b=q('button[aria-label^="Restablecer segundo factor de t'+i+'@"]');b.focus();fireEvent.click(b)};
   abrir(2);const d=q("dialog[open]");fireEvent.click(d.querySelector(".primario"));
   d.open=false;abrir(mismo?2:3);const n=q("dialog[open]"),f=document.activeElement;
   await act(async()=>{t.resolve(Response.json({message:"Segundo factor restablecido."}))});
   fireEvent(d,new Event("close"));
   console.log("equipo",+mismo,envios,+!!n,+!!q("dialog[open]"),exito,+(document.activeElement===f));
   if(!n||!n.open||exito||document.activeElement!==f)errores++;cleanup()
 }
 w.close();if(errores)process.exitCode=1;
})().catch(err=>{console.error(err.name,err.stack.split("\n").filter(l=>l.includes("[stdin]")).slice(0,2));process.exit(2)});
NODE
)
```

- Tercera orden, rc 0. En jsdom la inspección final contó cero siempre. El observador registró `0,1,1,1`, respectivamente sin lista, con lista transitoria, con descendiente en sección retirada y con lista inicial. Acredita sensibilidad de la aserción. No demuestra una exposición real.

```sh
(cd web && env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent NODE_DISABLE_COMPILE_CACHE=1 node - <<'NODE'
const w=new (require("jsdom").JSDOM)("<dialog open></dialog>").window;
const d=w.document.querySelector("dialog"),s='ol[aria-label="Códigos de recuperación"]';
for(const modo of ["vacio","directo","seccion","inicial"]){
  const lista=w.document.createElement("ol");lista.setAttribute("aria-label","Códigos de recuperación");
  const padre=modo==="seccion"?w.document.createElement("section"):lista;
  if(padre!==lista)padre.append(lista);
  if(modo==="inicial")d.append(padre);
  let visto=!!d.querySelector(s);
  function leer(rs){for(const r of rs)for(const e of r.addedNodes)if(e.nodeType===1&&(e.matches(s)||e.querySelector(s)))visto=true}
  const o=new w.MutationObserver(leer);o.observe(d,{childList:true,subtree:true});
  if(modo!=="vacio"&&modo!=="inicial")d.append(padre);
  padre.remove();d.open=false;leer(o.takeRecords());o.disconnect();
  console.log(modo,d.querySelectorAll(s).length,+visto);d.open=true
}
w.close();
NODE
)
```

## Archivos que puedes tocar

`web/componentes/cuenta/SegundoFactor.tsx`, `web/componentes/cuenta/Equipo.tsx`, `web/pruebas/cuenta-mfa-ui.test.tsx`, `web/pruebas/cuenta-equipo-mfa.test.tsx`, `web/recorridos/cuenta.spec.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- `web/pruebas/cuenta-mfa-ui.test.tsx` prueba `SegundoFactor.tsx` bajo StrictMode, tanto en `PaginaMfa` en frío como desde el diálogo tras el 202. Matriz sintética explícita. Filas de alta, verificar, confirmar la sustitución, regenerar, recuperar, abrir sustitución con TOTP y abrirla con recuperación. En todas cruza los rechazos definidos (400, 401, 403, 429), los inciertos 201, 204, 302, 307, 308, 408, 500, 502, 503 y 504, transporte, 200 con JSON ilegible, contrato ajeno al modo y éxito válido. Usa cuerpo nulo para 204. Distingue la ausencia de respuesta de un estado HTTP. Sin hacer red, construye `new Request(new URL(ruta, location.href), init)` y verifica `redirect === "error"` para cada POST con código y `follow` por defecto en preparación y cancelación. Simula el rechazo de transporte por redirección y también los dos resultados finales con `redirected: true` 200 y 401. Una sola solicitud con código, ninguna lectura de cuerpo ni éxito y salida incierta sin reintento ni DELETE. Ningún doble debe publicar el cuerpo en fallos. Declara los casos con datos fijos y aserciones de efecto, sin reconstruir el resultado esperado con la lógica probada. Comprueba en ambos montajes al menos cada vía con 503, las ramas de preparación 401 y 503 y los controles positivos de rechazo y éxito. Mantén `:372-414,462-507,787-864,919-1006,1071-1167`. Para hacer viable Stryker concentra los cruces exhaustivos en página y evita montajes duplicados que no aportan cobertura.
- Cuenta peticiones, método, cuerpo y foco, ningún DELETE en incierto ni al abandonar, ninguna navegación ni aviso tardío, ningún secreto ni posibilidad de volver a enviar, salida explícita en frío, aviso local y sin leer cuerpo en los estados distintos de 200. Usa promesas diferidas de fetch y JSON con cierre y reapertura, pérdida de `open` antes de `close`, desmontaje y `pagehide`. Revisa los supervivientes de A en `tmp_codex/salidas/mutacion-A.json` del worktree, con el SHA indicado. Cotejé los dos campos `source` contra los archivos antes de cambios. En A, 264 muertos y 23 supervivientes en SegundoFactor, 160 muertos, 8 supervivientes y 1 sin cobertura en Equipo. Reserva `web/reports/mutation/mutation.json` a las pasadas de B. 593 y 594 alteran la guarda `enCurso.current || !vigente()` de `:420`. Fuerza dos envíos del formulario en el mismo turno antes del repintado y el intento sobre un diálogo ya cerrado. El 607 cambia el retorno del rechazo de lectura de JSON de `null` a `undefined` en `:429`. Prueba JSON rechazado y contrato inválido con los efectos observables. El 663 fuerza `true` en `:465`. Comprueba la apertura inicial legítima y cambiar un valor de `open` presente sin retirarlo. Si alguno es equivalente, explica por qué con su línea, mutación y prueba, sin cambiar controles ni excluirlo del informe.
- En StrictMode cruza verificación y alta, fetch y JSON de 200 pendientes y cierre estable o `d.open=false; d.open=true` en el **mismo diálogo y turno**, antes de despachar el `close` antiguo. Espera una microtarea, comprueba el aborto y libera el valor válido. Exige cero lecturas si el fetch llega tarde, ningún lote, clave, aviso, continuación, navegación o desplazamiento del foco nuevo. Incluye la resolución de JSON encolada antes de entregar las mutaciones y la copia pendiente. Luego un reto nuevo sí debe funcionar. Con el lote ya montado comprueba cero textos también en los nodos retirados. Mide dentro de cada callback o doble de router, además de al terminar el clic. Ambos caminos exigen acuse, una sola continuación y cero filas antes de salir. No guardes su contenido.
- `cuenta-equipo-mfa.test.tsx` prueba `Equipo.tsx` con titular y dos miembros de UUID distintos. Prueba selección, cambio de integrantes, solo miembros, confirmación única, cuerpo y ruta, 400/401/403/404/503, 200 malformado, fallo de red, cancelación, respuesta tardía, foco, anuncio y refresco. En `:179-200` conserva el caso de miembro distinto y añade mismo miembro antes de `close`. Retén fetch y luego en otro test la lectura JSON. En cada uno quita `open`, vuelve a pulsar el disparador del mismo miembro, entrega el cierre y el resultado antiguos en ambos órdenes y comprueba un único diálogo vigente, foco en Cancelar, botón habilitado, sin anuncio, alerta ni refresco anterior. Confirma la segunda apertura con una sola petición nueva y un único refresco de éxito. Abre sucesivamente invitación creada, retirada y restablecimiento, también con promesas diferidas. Ningún mensaje, código, foco o resultado cruza de operación. Comprueba el canje en su formulario, renombrar y retirada. Acota estados y alertas al diálogo o formulario correspondiente. Mantén íntegros `web/pruebas/cuenta-invitaciones-ui.test.tsx:69-128,167-208,233-263,342-451` y `web/recorridos/expedientes.spec.ts`.
- Solo datos sintéticos. Compara por booleanos, estructura o recuentos que no vuelquen material sensible tampoco al fallar, sin nombres de prueba con valores. Usa `{ timeout: 35_000 }` por prueba pesada de montaje, espera, red simulada y temporizadores (precedente `web/pruebas/cuenta-invitaciones-ui.test.tsx:208`). Restaura DOM, temporizadores y dobles.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-mfa-ui.test.tsx pruebas/cuenta-equipo-mfa.test.tsx pruebas/cuenta-invitaciones-ui.test.tsx pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate 'componentes/cuenta/SegundoFactor.tsx,componentes/cuenta/Equipo.tsx'`, `pnpm -C web exec playwright test cuenta.spec.ts --list -g 'el alta abre una sesión|en móvil el acceso desde el compositor'` y `pnpm -C web exec playwright test --list`. Solo listado, sin servidores.
- PENDIENTE DEL COORDINADOR: con compilación actual y puertos reservados en el worktree, `pnpm -C web exec playwright test cuenta.spec.ts -g 'el alta abre una sesión|en móvil el acceso desde el compositor'` y después `pnpm -C web exec playwright test`. Contrasta en Chrome la retirada y reposición inmediata de `open` con promesas controladas, el lote al continuar y la reapertura del mismo integrante antes de `close`. Comprueba también la entrada directa en frío de `/cuenta/mfa` con solo la cookie de reto sintético y sin sesión previa. Ninguna captura, traza, vídeo, árbol accesible o transcripción de material sensible. El listado solo acredita descubrimiento.
- Conserva la cola de pesados, el límite de cinco minutos por orden y el aislamiento de A. Solo Postgres local de pruebas en esquemas temporales propios. Compara los nombres de esquemas temporales antes y después sin volcar conexiones. Si se agota la orden conjunta de mutación, conserva el intento y distingue espera en cola de instrumentación. Repite por fuente como en `RESULTADO.md:54-59` de A con `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'componentes/cuenta/SegundoFactor.tsx'` y `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar --exclusivo -- pnpm -C web mutar --mutate 'componentes/cuenta/Equipo.tsx'`. Antes de sobrescribir cada informe comprueba la fuente exacta y conserva en `tmp_codex/salidas/` sus cifras y estados por línea sin datos de autenticación.

## Aceptación

- Repite la sonda de página. La segunda orden debe dar rc 0 y la tercera conservar las cuatro observaciones. Para los inciertos exige `00010` y cero DELETE, los rechazos definidos conservan su reintento. Los controles de alta y reentrada detectan respectivamente entrega con acuse y cualquier montaje indebido aun transitorio. Ningún código, clave, identidad de prueba ni lote en almacenamiento, URL, registros, trazas, capturas, errores ni RESULTADO.
- Órdenes a cero, ≥ 85 % de mutación por componente sin contar tiempos agotados (D27, regla 8g en `herramientas/lib/codex.mjs:21-23` y `docs/conocimiento/paginas/redactar-encargos.md:24`). En `tmp_codex/RESULTADO.md` incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas. Acredita los resultados de B, con rojos y verdes, rc, huellas, cobertura de estados, supervivientes por fuente y limpieza. Separa el listado del navegador real. Los dos recorridos, el acceso en frío y la suite de navegador completa deben pasar por coordinación antes de integrar.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
