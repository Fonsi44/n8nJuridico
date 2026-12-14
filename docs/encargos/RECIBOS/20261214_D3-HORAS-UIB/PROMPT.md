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

# D3-HORAS-UIB · Conservar el foco al releer horas y limitar la revisión a minutas exportables

Complejidad: alta (continuidad del foco entre solicitudes, alcance y tamaño de los dos mensajes)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Reparación prioritaria de la entrega de `D3-HORAS-UI` en `horas-ui`, base `d3baea1`. Parte del parche aplicado por coordinación, conserva sus tres rutas y todas las garantías del original. Lee `docs/encargos/RECIBOS/20261214_D3-HORAS-UI/{ENCARGO.md,RESULTADO.md}` del recibo facilitado. Los dos hallazgos de la revisión se adelantaron en la orden de reparación del 14/12. Coteja también `REVISION.md` del mismo recibo cuando esté disponible. Si falta la entrega, registra el bloqueo sin reconstruir el parche, tocar otro árbol ni manipular el índice.
- Plan 6 `docs/superpowers/plans/2026-12-13-despacho.md:13-29,75-77`, plan de empresa `docs/empresa/plan-de-empresa.md:167` y D7, D27, D34 y D35 en `docs/DECISIONES.md`. Sin spec independiente. Lee `docs/conocimiento/paginas/despacho-normas.md:17-19` y `docs/conocimiento/paginas/trampas-encargos.md`. `rg -ni 'D3-HORAS|cronómetro' docs/superpowers/plans/2026-12-13-despacho.md` identifica la separación. `pjm search "D3-HORAS-UI"` pide comprobar 9007192438617860 céntimos. `pjm precheck web/componentes/despacho/HorasAsunto.tsx` sin avisos. Relee la guía local de Next sobre componentes servidor y cliente y parámetros asíncronos.
- En la entrega `web/componentes/despacho/HorasAsunto.tsx:275-293,296-309,362-383`, la relectura tras un POST correcto ejecuta `retirar()`, desmonta `Altas` y elimina los botones con foco. `web/pruebas/despacho-horas-ui.test.tsx:93-147,334-346` conserva el foco de conflictos durante el GET inicial y comprueba el botón antes del fallo de red. Falta el éxito con relectura diferida.
- `web/lib/http.ts:11-24,33-39` fija 16 384 bytes por defecto y `web/app/api/expedientes/[id]/horas/route.ts:12-14,24-32` usa `cuerpo(req, accionHoras)` y devuelve 400 si falla. `web/lib/despacho/horas.ts:26-47` exige UUID, alcance y, al exportar, revisión hexadecimal de 64 caracteres y confirmación. `HorasAsunto.tsx:168-181,296-305,345-348,400-420` permite revisar en cuanto hay selección. No comprueba si cabrá la exportación.
- PENDIENTE DEL PROPIETARIO: validación fiscal y jurídica antes de uso real. PENDIENTE DEL COORDINADOR: acordar formato con el programa receptor. Solo ejemplos sintéticos. Sin facturación, impuestos, numeración fiscal, cuentas externas ni envío automático.

## Lo que hay que hacer

1. TDD, español y TypeScript estricto. Empieza por dos regresiones sobre la entrega en `web/pruebas/despacho-horas-ui.test.tsx`. Reproduce el foco perdido con POST correcto y GET diferido y la revisión que no se puede exportar. No hagas cambios adicionales en `web/app/expedientes/[id]/page.tsx:15-16,35-54`. Conserva el import y el montaje de `<HorasAsunto key={"horas-" + id} expediente={expediente} />` después de `FichaAsunto`, `Conflictos` y `Asunto` con sus claves, props, controles y permisos originales. Ningún GET nuevo en servidor. Limita la reparación al componente y su prueba.
2. En «Guardar parte manual», «Iniciar cronómetro» y «Detener cronómetro», conserva el foco en el botón activado por teclado mientras siga disponible. Al releer tras éxito, si el control desaparece o queda inhabilitado, mantén un destino estable y operable del panel, por ejemplo «Horas y minuta». Tras el GET correcto deja el foco en una acción útil, por ejemplo guardar, detener tras iniciar o iniciar tras detener, o en ese destino estable. Nunca en `BODY`, un nodo desmontado ni un control deshabilitado. Mantén un aviso de espera accesible y la exclusión de dobles envíos.
3. Comprueba el foco real antes de retirar controles y de cualquier restauración. Si la persona eligió otro destino durante el POST o durante el GET, conserva su nueva decisión, incluso si es un campo de conflictos. Una respuesta cancelada o de otra instancia jamás mueve el foco. No prolongues la exposición de datos para retenerlo. Retira inmediatamente selección, revisión, partes y alcance anteriores al releer, sin acciones con datos obsoletos. Si el GET falla, discrepa o se cierra el panel, no expongas información desactualizada ni repitas el POST automáticamente. Mantén reintento explícito de lectura y cancelación al cerrar, desmontar o cambiar de contexto.
4. En cliente, antes de ofrecer o ejecutar «Revisar minuta», exige selección no vacía de partes cerrados distintos y que quepan ambos JSON completos con el mismo alcance validado. Para UUID canónicos y el contrato actual el máximo conjunto es 414 partes en ambos estados de compartición, según la medición inferior. Puedes usar ese máximo documentado o medir los cuerpos UTF-8 compactos con `TextEncoder` y `JSON.stringify`, usando para estimar la revisión 64 dígitos hexadecimales solo en memoria. Nunca envíes una revisión inventada. Usa siempre la real al confirmar. En el límite admite los 414 ids completos.
5. Con 415 o más, conserva todas las casillas y la selección, invalida vista y revisión y explica en el panel «Seleccione menos partes para revisar y descargar la minuta (máximo 414)». Bloquea tanto el control de revisión como la ejecución de la acción. No debe existir confirmación ni enviarse `previsualizar` o `exportar`. Al desmarcar hasta 414 retira el aviso de límite y permite una revisión nueva de la selección exacta, nunca recuperar una anterior. No trocees ni omitas ids, no envíes parcialmente ni modifiques límites, contratos, rutas, servidor o migraciones.
6. Conserva `HorasAsunto({expediente}:{expediente:Expediente})` y la clave por id, acceso y compartición. Mantén GET privado `cache:"no-store"` a `/api/expedientes/{id codificado}/horas` al abrir y tras altas o parada. Valida alcance y partes con zod como en `HorasAsunto.tsx:9-38,281-294`. Si el acceso o la compartición difieren de la ficha, incluso con las mismas props, descarta los datos, pide «Recargue la ficha del asunto» y bloquea todo POST hasta recargar y obtener un GET concordante. Conserva «Solo se muestran sus horas de este asunto», orden de partes, etiquetas, reloj del servidor y limpieza de intervalos. Respeta las diferencias entre manual, cronómetro activo y detenido. Sin importar módulos de servidor al cliente.
7. Respeta los cinco POST estrictos de `web/lib/despacho/horas.ts:26-47` con `accesoEsperado` y `compartidoEsperado` del GET vigente. Para alta, `crypto.randomUUID()` por operación. Mismo UUID al reintentar sin cambios tras fallo de red, nuevo tras editar o completar. Conserva concepto sin recortar, tarifa textual en euros con coma, fecha civil y duración positiva según `web/lib/despacho/minuta.ts:5-12`. Para detener solo id y versión además de acción y alcance. No dupliques el cronómetro ni uses hora o duración del navegador para pararlo.
8. En `previsualizar` conserva la correspondencia exacta por id, concepto, fecha, segundos y tarifa, sin duplicados ni filas ausentes (`HorasAsunto.tsx:184-201`). Mantén importes enteros del servidor representados en euros con dos decimales sin recalcular ni perder céntimos, «Minuta de trabajo. No es una factura» y revisión válida. Solo «Confirmar y descargar» tras vista vigente genera `exportar` con los mismos ids, revisión y `confirmada:true`. Solo 200 `text/csv` produce `minuta.csv` y libera enlace y URL. Respeta los errores 400, 401, 403, 404, 409, 503, red y respuesta inválida, la retirada de datos ante pérdida de permiso, el 404 ajeno y la invalidación ante 409. Ninguna descarga por error o respuesta tardía. Sin datos privados ni excepciones en registros, URL o almacenamiento persistente.

## Comprobación previa

- `shasum -a 256 docs/encargos/RECIBOS/20261214_D3-HORAS-UI/codex.diff` y `git -C /Users/fonsi/Documents/n8nJuridico-wt-horas-ui diff --cached --binary | shasum -a 256` dieron `f47123bb8f33955d34d3187d23b77b41a6ba7ec68cb7ae9c9c70e90245cc5d0c`. `git diff --name-status` vacío en la entrega. `node herramientas/codex.mjs carriles` dio 2143 rutas, 0 sin asignación única en `main` `c2113fd`.
- Monté el TSX entregado en jsdom con `TSX_DISABLE_CACHE=1 node --import tsx -` desde `web`. Con los datos sintéticos del patrón de `despacho-horas-ui.test.tsx:149-186`, enfoqué cada botón, emití `keydown` de Intro y el clic de activación en jsdom. Para manual, inicio y parada obtuve `GET, POST, GET`. Mientras esperaba el POST, `isConnected=true` y foco `BUTTON`. Tras resolver 200 `{parte}` con GET pendiente y luego válido, `isConnected=false` y `BODY` en ambos momentos para las tres acciones. El ensayo imprime estados, rc 0. No acredita teclado en navegador.
- Segundo montaje en memoria con 415 manuales distintos, marcados uno a uno. En el doble de fetch pasé cada cuerpo real al lector `cuerpo` y devolví vista válida o 400 simulado si lo rechazaba. La vista pasó, «Confirmar y descargar» apareció, el lector rechazó la exportación, salió «Datos inválidos. Revise los campos del parte.» y la confirmación siguió disponible. Sin red, base ni descarga. Esta orden desde la raíz de la entrega, rc 0, aísla el límite del lector sin validar el contrato de negocio.

```sh
(cd web && TSX_DISABLE_CACHE=1 node --import tsx - <<'NODE'
const {cuerpo}=require("./lib/http.ts"),{z}=require("zod");
(async()=>{
  for(const compartidoEsperado of [false,true])for(const n of [414,415,416,417,418]){
    const ids=Array.from({length:n},()=>crypto.randomUUID());
    const alcance={accesoEsperado:crypto.randomUUID(),compartidoEsperado};
    const valores=[];
    for(const accion of [{accion:"previsualizar",ids},{accion:"exportar",ids,revision:"a".repeat(64),confirmada:true}]){
      const body=JSON.stringify({...accion,...alcance});
      const req=new Request("https://ejemplo.test/",{method:"POST",headers:{"Content-Type":"application/json"},body});
      valores.push([Buffer.byteLength(body),(await cuerpo(req,z.unknown()))!==undefined]);
    }
    console.log(compartidoEsperado,n,...valores);
  }
})();
NODE
)
```

- Con `false`, tamaños de vista/exportación en bytes para 414, 415, 416, 417 y 418 respectivamente, `16263/16354`, `16302/16393`, `16341/16432`, `16380/16471` y `16419/16510`. Con `true` resta uno en cada tamaño. Ambos cuerpos admitidos con 414, solo la vista entre 415 y 417, ninguno con 418.

## Archivos que puedes tocar

`web/componentes/despacho/HorasAsunto.tsx`, `web/app/expedientes/[id]/page.tsx`, `web/pruebas/despacho-horas-ui.test.tsx`, `tmp_codex/RESULTADO.md`.

## Tests

- No reinstales ni descargues dependencias, paquetes ni navegadores. Coordinación deja las dependencias listas sin red.
- En `despacho-horas-ui.test.tsx` conserva las pruebas de la página y `HorasAsunto.tsx`. Añade manual, inicio y parada con botón enfocado y activación de teclado, simulando también el clic nativo en jsdom. Separa las promesas del POST 200 y del GET válido. Comprueba foco conectado y útil antes, durante y después, datos retirados, revisión descartada, solo una mutación y una relectura. En casos independientes mueve el foco a «Nombre» de conflictos antes de resolver el POST y antes de resolver el GET. Verifica que permanece allí en cada transición. Incluye fallo de relectura, cambio de contexto y cierre con respuesta tardía. Acota alertas y estados al panel.
- Prueba los dos valores de compartición y las fronteras de 414 a 418 ids únicos con cuerpos completos. Cubre el aviso visible, cero peticiones de minuta al exceder el límite, invalidación de una vista previa, conservación de casillas y recuperación al reducir. Con 414, comprueba los 414 ids, alcance y revisión real en cada envío aplicable, ninguna descarga automática y una sola tras nueva confirmación. Evita repetir cientos de renders por cada cifra. Puedes aislar la decisión de tamaño en una función pura del mismo archivo y cubrir el comportamiento de los controles con la selección completa. Conserva los casos de `despacho-horas-ui.test.tsx:465-466,540-541` para `90071924386178,60 €` y `90071924386178,61 €`.
- `despacho-horas-ui.test.tsx` prueba página con parámetros prometidos, montaje del componente con el expediente autorizado y conservación de paneles anteriores. Verifica una sola instancia de horas tras los tres montajes originales, sus cuatro claves distintas, ausencia de GET de horas con el panel cerrado y que abrirlo y cerrarlo no cambia avisos ni formularios de conflictos. Prueba el foco normal del botón activado por teclado y el caso de volver a un campo de conflictos antes de resolver una petición diferida de horas. Al resolverla el foco debe seguir en ese campo. Comprueba el descarte de una respuesta del mismo id al variar `acceso` o `compartido`. Con las props originales intactas prueba por separado un GET con solo `accesoEsperado` distinto y otro con solo `compartidoEsperado` distinto. Exige en ambos casos la petición de recargar, ausencia de partes y revisión y cero POST. No cambies las regresiones de conflictos. Cubre teclado, etiquetas, foco y alertas. Comprueba GET y los cinco POST con sus claves exactas, reintento de un alta, doble clic, temporizador con reloj de prueba, recuperación al abrir, cierre manual con fin null, rechazo de tarifa con punto y tres decimales y aceptación de `12,30` como texto. Prueba respuesta mal formada, red, 400, 401, 403, 404, 409 y 503, cambio de expediente con petición pendiente, limpieza y ausencia de persistencia.
- Verifica selección sin abiertos, minutos y segundos, importes de céntimos sin redondeo del cliente, vista sin descarga, revisión inválida o incompleta, cambio de selección y datos, exportación tras confirmar, tipo de contenido, nombre de archivo, liberación del blob y cero descargas en errores o respuestas tardías. Conserva los mismos ids en la respuesta de vista previa y cambia una sola propiedad por caso (`concepto`, `fecha`, `segundos` o `tarifaCentimosHora`). Exige que no se pueda confirmar ni enviar `exportar` y que no se descargue ningún fichero. Como control, acepta filas reordenadas con los cuatro valores intactos por id. Mantén intactas las pruebas del servidor.
- Añade `{ timeout: 35_000 }` a cada prueba pesada de montaje, espera, temporizador, promesas diferidas y descarga, con margen para el arranque en seco de Stryker (precedente de `tests/indice/embeber.test.ts:119`). Restaura reloj, temporizadores, peticiones, DOM y URLs de prueba en `finally` o `afterEach` aun ante fallo. Sin cambiar tiempos globales ni esperar cronómetros reales.
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/despacho-horas-ui.test.tsx pruebas/despacho-horas.test.ts pruebas/despacho-minuta.test.ts pruebas/expedientes-ficha.test.tsx pruebas/clientes-conflictos-ui.test.tsx`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`, `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate componentes/despacho/HorasAsunto.tsx` y `pnpm -C web exec playwright test --list`. No arranques servidores. El listado solo acredita descubrimiento.
- PENDIENTE DEL COORDINADOR: ejecutar en el worktree la suite completa `pnpm -C web exec playwright test` con compilación actual y puertos reservados. Verificar además la activación por teclado y el foco durante la relectura. Registrar el resultado completo y diferenciar un fallo previo reproducido de una regresión nueva.

## Aceptación

Órdenes del ejecutor a cero, ≥ 85 % de mutación en `HorasAsunto.tsx` sin contar tiempos agotados (D27, regla 8g en `herramientas/lib/codex.mjs:21-23` y `docs/conocimiento/paginas/redactar-encargos.md:24`). Página probada y compilada sin retoques al montaje. Coordinación verifica la suite completa en navegador antes de integrar. Solo las rutas indicadas. En RESULTADO distingue pruebas sintéticas, listado y ejecución real, revisión y descarga local frente al formato pendiente del programa receptor.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
