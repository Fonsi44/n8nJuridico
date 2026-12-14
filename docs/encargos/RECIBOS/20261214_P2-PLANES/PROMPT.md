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

# P2-PLANES · Calcular la propuesta mensual y el periodo de prueba sin activar la oferta

Complejidad: media (reglas de importe, capacidad y fechas civiles)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Plan 8 en `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:3-25,97-106`. El diseño de §9 está aprobado como base de trabajo. Las cifras de `docs/empresa/plan-de-empresa.md:259-268,284-289` son propuestas en euros antes de impuestos. La prueba comercial de catorce días y los pilotos de cuatro semanas son distintos (línea 327). El saldo por despacho y sus devoluciones van antes de prometer límites reales (línea 656).
- Lee D2, D3, D7, D22, D27 y D35 en `docs/DECISIONES.md`, `docs/conocimiento/paginas/trampas-encargos.md:7-18,39-47` y `web/node_modules/next/dist/docs/app/guides/testing/vitest.md`. En `0c8baa1`, `pjm search "P2-PLANES"` y `pjm search "prueba profesional"` no devuelven coincidencias. `pjm precheck` sin avisos en las dos rutas nuevas y en `web/config/planes.ts`. `rg -i 'P2-PLANES|prueba profesional|WEB_PRECIOS|Despacho Plus|79 €/mes por dos' docs/` localiza el diseño y la reserva de publicación.
- `web/config/planes.ts:3-12` solo ofrece fichas aprobadas. El array está vacío y `preciosVisibles()` exige además `WEB_PRECIOS=1`. Véanse `web/README.md:67`, `docs/web/PROMPT-codex-escritorio.md:139-144`, `web/app/precios/page.tsx:5-16` y `web/componentes/Publica.tsx:10-19`. Esta entrega es el cálculo interno y puro de P2. Conserva la página cerrada y el contrato público intacto. `web/lib/chat/historial.ts:8-14,64-77` y `web/pruebas/cuota.test.ts:4-8` protegen el consumo diario por cuenta, independiente de esta propuesta.
- PENDIENTE DEL PROPIETARIO: validar oferta, tratamiento, calidad y apertura de la prueba, publicación y condiciones de cobro. Despacho Plus necesita validación de los pilotos. La anualidad espera la comprobación de renovaciones. PENDIENTE DEL COORDINADOR: conectar posteriormente el saldo y las devoluciones de P2-CUOTAS, los precios aprobados de P3-WEB y el cobro de P2-PAGO. No actives ninguno de esos flujos.

## Lo que hay que hacer

1. TDD en español. Crea `web/pruebas/cuenta-planes.test.ts` con pruebas de comportamiento y la fuente `web/lib/cuenta/planes.ts` con una única entrada `export function calcularPlan(entrada: unknown): ResultadoPlan | null`. Usa TypeScript estricto sin `any`, tipos discriminados y Zod (patrones en `web/lib/nucleo/contrato-indice.ts:4-8` y `web/lib/cuenta/catalogo.ts:11-19`). Incluye `NUEVO-PORQUE` en los dos archivos. Registra rojos de aserción para precio, capacidad y periodo de prueba con la firma mínima antes de implementar cada regla.
2. Acepta exactamente uno de estos objetos, validado con `z.strictObject`, literales y enteros sin coerción. `{plan:"profesional", plazas:1}`, `{plan:"despacho", plazas:n}` con n entero de 2 a 10 ambos incluidos, o `{plan:"prueba", plazas:1, inicio:string, fecha:string}`. Las fechas son civiles ISO `AAAA-MM-DD` válidas y completas en el mismo calendario, sin hora ni zona. Devuelve null ante cualquier dato inválido o campo adicional. El solicitante no aporta importes, capacidades, identificadores, fecha de fin ni instrucciones de cobro.
3. En los dos planes mensuales devuelve exactamente `{plan, plazas, centimosMesSinImpuestos, capacidad, renovacion:"explicita"}`. Todos los importes son totales en céntimos de euro, sin IVA ni otros impuestos. Profesional cuesta `3900`. Despacho cuesta `7900 + 2900 * (plazas - 2)`. Cada total deriva de §9:265-268 multiplicando por cien. Para Profesional devuelve `capacidad:{consultas:300,revisiones:30,articulosVigilados:100,almacenamientoGB:5}`. Para Despacho multiplica estos cuatro campos por las plazas y devuelve una sola capacidad compartida. Reutiliza una sola definición de los límites. Cada llamada devuelve valores independientes. El límite describe el plan y no acredita saldo disponible ni autoriza un recurso.
4. En la prueba devuelve exactamente `{plan:"prueba", plazas:1, inicio, finExclusivo, estado, centimosMesSinImpuestos:null, capacidad, requiereTarjeta:false, conversionAutomatica:false}`. Suma a `inicio` catorce días civiles con `Temporal.PlainDate.from(inicio).add({days:14})`. Usa las dependencias instaladas (`web/package.json:44,46`, importación de `web/lib/expedientes/ficha.ts:1,87`) y valida también la fecha resultante con `z.iso.date()`. Devuelve null si sale del formato de cuatro dígitos. Sin reloj del sistema, zona implícita, conversiones a instante o redondeos por milisegundos.
5. Con `fecha < inicio` devuelve estado `pendiente`. Desde `inicio` incluido hasta `finExclusivo` excluido devuelve `vigente`. A partir de `finExclusivo` incluido devuelve `finalizada`. Solo mientras esté vigente, `capacidad` debe ser `{consultas:20,revisiones:3,articulosVigilados:5,almacenamientoGB:null}` para toda la prueba. §9:264 no fija almacenamiento. En los otros dos estados `capacidad` es null. No generes transición a un plan de pago, renovación, alta o cargo.
6. La fuente calcula únicamente con esos argumentos. No guarda datos, no lee variables de entorno, no importa el catálogo público ni llama a proveedores. Sin rutas, UI, migraciones, cron, cuentas, facturas, prorrateo, gestión de plazas activas o modificación de la cuota diaria. Mantén fuera demo, anualidades y Plus, sin caer por defecto en otro plan. No introduzcas ofertas en `web/config/planes.ts` ni siquiera tras una bandera.

## Comprobación previa

En `0c8baa1`, `rg -n 'calcularPlan\b|centimosMesSinImpuestos\b|finExclusivo\b|despacho_plus|articulosVigilados\b' web/config web/lib/cuenta` dio rc 1. Ejecuté desde la raíz esta sonda con entorno aislado.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent WEB_PRECIOS=1 node --import tsx --input-type=module <<'JS'
import {existsSync} from "node:fs"
import {planes,preciosVisibles} from "./web/config/planes.ts"
import {strict as assert} from "node:assert"
const ruta="./web/lib/cuenta/planes.ts"
const hay=existsSync(ruta)
console.log({aprobados:planes.length,visibles:preciosVisibles(),hay})
assert.equal(planes.length,0)
assert.equal(preciosVisibles(),false)
if(!hay)process.exitCode=1
else{
 const {calcularPlan}=await import(ruta)
 const t=(fecha)=>calcularPlan({plan:"prueba",plazas:1,inicio:"2028-02-20",fecha})
 const a=t("2028-03-04"),b=t("2028-03-05")
 assert.equal(a.estado,"vigente")
 assert.equal(a.finExclusivo,"2028-03-05")
 assert.equal(a.capacidad.consultas,20)
 assert.equal(b.estado,"finalizada")
 assert.equal(b.capacidad,null)
 assert.equal(b.conversionAutomatica,false)
 assert.equal(b.centimosMesSinImpuestos,null)
 const listado=[["profesional",1,3900],["despacho",2,7900],["despacho",3,10800],["despacho",5,16600],["despacho",10,31100]]
 for(const [plan,plazas,neto] of listado){
  const p=calcularPlan({plan,plazas})
  assert.equal(p.centimosMesSinImpuestos,neto)
  assert.deepEqual(p.capacidad,{consultas:300*plazas,revisiones:30*plazas,articulosVigilados:100*plazas,almacenamientoGB:5*plazas})
 }
 assert.equal(calcularPlan({plan:"despacho",plazas:11}),null)
 assert.equal(calcularPlan({plan:"despacho_plus",plazas:2}),null)
 assert.equal(preciosVisibles(),false)
 console.log("calculadora local conforme")
}
JS
```

Rc 1, `{ aprobados: 0, visibles: false, hay: false }`. Falta la calculadora. Las aserciones posteriores a la importación quedan para el verde. La protección de la publicación ya pasa. También comprobé las fechas con las dependencias reales sin leer configuración de cuentas.

```sh
(cd web && env -i PATH="$PATH" node --input-type=module <<'JS'
import {Temporal} from "temporal-polyfill"
import {z} from "zod"
const iso=z.iso.date()
for(const x of ["2028-02-20","2027-03-20","2027-10-25","2026-12-24","2027-02-29","9999-12-18","9999-12-17"]){
 if(!iso.safeParse(x).success){console.log(x,"invalida");continue}
 const fin=Temporal.PlainDate.from(x).add({days:14}).toString()
 console.log(x,fin,iso.safeParse(fin).success)
}
JS
)
```

Rc 0. En el orden del ejemplo, los cuatro primeros fines son `2028-03-05`, `2027-04-03`, `2027-11-08` y `2027-01-07`. El 29 de febrero de 2027 es inválido. Los dos últimos casos dan `+010000-01-01` fuera de formato y `9999-12-31` válido. Son fechas sintéticas.

## Archivos que puedes tocar

`web/lib/cuenta/planes.ts`, `web/pruebas/cuenta-planes.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- En `web/pruebas/cuenta-planes.test.ts` importa el cálculo real y exige objetos completos con `toStrictEqual`. Para Profesional contrasta todos los campos del paso 3. Para Despacho prueba cada tamaño admitido con una tabla independiente, sin importar constantes de producción. Entre dos y diez plazas, por orden, los totales en céntimos son `7900,10800,13700,16600,19500,22400,25300,28200,31100` según §9:265-268. Contrasta los cuatro límites en cada fila. Para dos plazas son `600,60,200,10` y para diez `3000,300,1000,50` en el orden de los campos del paso 3. Verifica además que dos llamadas no comparten capacidad mutable y que una llamada intermedia con otro tamaño no cambia la primera. No calcules el importe esperado con la propia función probada.
- Para la prueba iniciada el `2028-02-20` comprueba el 19 anterior, el inicio, el 29 de febrero, el último día 4 de marzo, el 5 y el 6 de marzo. Inicio incluido y corte excluido. En todos los estados conserva la identidad de prueba, el fin, la ausencia de precio mensual, tarjeta y conversión. Contrasta la capacidad completa solo durante la vigencia. Añade los dos intervalos que atraviesan cambios de hora y el de cambio de año de la segunda sonda. Comprueba también `9999-12-17` y `9999-12-18` como inicios. No fijes la zona ni simules el reloj global.
- Rechaza ausencia o exceso de campos en cada rama, planes ausentes, desconocidos, `demo`, `despacho_plus` o anuales, profesional o prueba con dos plazas, despacho con una u once. Incluye cero, negativo, fracción, `NaN`, infinito, cadena numérica, booleano, arrays y null. Rechaza fechas inexistentes, timestamps, formato no canónico, solo una fecha, intercambio de campos entre pago y prueba y todo intento de suministrar el precio o activar la conversión. Ningún rechazo devuelve una oferta parcial.
- Como control de publicación, importa `planes` y `preciosVisibles` desde `../config/planes`. Aísla `WEB_PRECIOS` con `vi.stubEnv` y restaura siempre en `finally` con `vi.unstubAllEnvs()`. Prueba ausente, `"0"` y `"1"`. Antes y después de calcular planes el catálogo continúa vacío y la visibilidad es falsa en los tres casos. No simules aprobaciones ni cambies la cuota de `web/pruebas/cuota.test.ts`. Repite las dos sondas desde la raíz.
- Usa las dependencias del worktree, ninguna orden de más de cinco minutos. La prueba nueva es síncrona y no usa persistencia. Para la suite web completa solo esquemas aleatorios con limpieza (`web/pruebas/aislamiento.ts:7-25`). Si hay pruebas pesadas aplica el precedente `{ timeout: 35_000 }` de `web/pruebas/cuenta-recuperacion.test.ts:132` en el alcance permitido. No abras ni imprimas ficheros locales de entorno, no ejecutes `db:migrar`, `dev` ni `start`. Órdenes de `web/package.json:12-17` y `herramientas/lib/codex.mjs:20-23`, desde la raíz y sin colas anidadas.

```sh
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-planes.test.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-planes.test.ts pruebas/cuota.test.ts pruebas/publica-metodo.test.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/planes.ts
```

- Conserva las salidas grandes y cada `web/reports/mutation/mutation.json` nuevo en `tmp_codex/salidas/` por intento. Comprueba ruta, bytes y fecha. Cuenta los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`. Además del resultado de la herramienta, informa `100 × Killed / (Killed + Survived + NoCoverage)` y el contraste añadiendo `Timeout` y `RuntimeError` solo al denominador. Si la fuente no aparece o no hay mutantes puntuables, anota el bloqueo.

## Alcance confirmado

Confirmados el cálculo interno separado del catálogo aprobado y la prueba de catorce fechas civiles, inicio incluido y fin excluido. La fecha de inicio llega explícita. El evento de activación, la zona que determine las fechas de un alta real, el almacenamiento de prueba y la política de prorrateo siguen sin fijarse en esta entrega.

## Aceptación

- Rojos de comportamiento y verdes propios. La primera sonda termina con `hay: true`, `aprobados: 0`, `visibles: false` y `calculadora local conforme`. La segunda conserva los controles de calendario. No hay alta de prueba, plan activo, saldo concedido, conversión, cargo, oferta publicada ni cambio de acceso a recursos.
- Órdenes del ejecutor a cero y ≥ 85 % de mutación sobre la única fuente final sin acreditar agotados como eliminados (Plan 8:21 y `web/stryker.config.json:14-28`). En RESULTADO deja órdenes, rc, tiempos, casos, omitidas, supervivientes, huellas, limpieza de esquemas propios y decisiones pendientes. Distingue la aritmética de la propuesta de la activación, publicación y aplicación futura de límites.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
