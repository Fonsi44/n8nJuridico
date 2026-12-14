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

# P6-PILOTOS · Preparar el protocolo local y dos ejercicios ficticios para diez plazas

Complejidad: media (orden de las tareas, material ciego y plantillas sin observaciones)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Plan 8 en `docs/superpowers/plans/2026-12-13-plataforma-y-lanzamiento.md:14-25,69-76,135-149` y X03 en `docs/PLANES.md:88,269`. Esta entrega se limita al protocolo y al banco sintético por indicación de coordinación del 14/12 a las 13:17:38. Las cantidades, secuencia y señales proceden de `docs/empresa/plan-de-empresa.md:311-330,677-681,719-720`. Separa la investigación de cuatro semanas de la prueba comercial de catorce días. No confundas el primer ejercicio cronometrado con la primera sesión del piloto.
- Lee D2, D3, D7, D22, D27 y D35 de `docs/DECISIONES.md`, `docs/conocimiento/paginas/trampas-encargos.md:7-18,39-48`, `web/AGENTS.md` y la guía de Vitest en `web/node_modules/next/dist/docs/app/guides/testing/vitest.md:7-10,111-122`. En `e47dae2` no hay coincidencias con `pjm search "P6-PILOTOS"` ni `pjm search "pilotos"`. `pjm precheck` sin avisos en las dos rutas nuevas. `rg -i 'P6-PILOTOS|experimento cronometrado|tareas equivalentes|mediana del ahorro|tablero semanal' docs/` remite a §11 y §29. Historial de la decisión sobre contadores en `docs/web/PROMPT-codex-escritorio.md:3-10`.
- `web/lib/caso-alquiler.ts:48-70,89-90` explica el límite de una afirmación de la portada. El ejemplo tiene la solución a la vista. `web/lib/despacho/horas.ts:26-45,61-71` gestiona horas vinculadas a expedientes y personas. No conectes el ensayo a ninguno de ellos. El catálogo sigue vacío y condicionado en `web/config/planes.ts:8-12`.
- Solo material fijo inventado y un modelo de hoja en blanco. Ningún contacto, convocatoria, seguimiento de usuarios, reloj en marcha, recogida de observaciones, entrada de respuestas, medición, gasto ni publicación. Sin nombres, ids de personas, cuentas o clientes, direcciones, IP, fechas de alta, expedientes, material del BOE, casos de evaluación, archivos de terceros ni datos reales. Sin BD, red, eventos, rutas, API, UI, almacenamiento, analítica, exportación, cookies, registro, cambios de controles, activación comercial o cobro. Todo se construye en memoria en un módulo interno de la web. Sin efectos al importar.
- PENDIENTE DEL PROPIETARIO: validar el material y la equivalencia, captación, protocolo de participación, privacidad y condiciones de apertura. Las seis personas individuales y cuatro equipos de dos a diez con preferencia por al menos seis revisiones al mes son una hipótesis de captación (§11:313). No son una cuota programada ni datos de los ejercicios.

## Lo que hay que hacer

1. Crea `web/lib/pilotos.ts` con `NUEVO-PORQUE:`. Exporta únicamente las funciones síncronas `protocoloPilotos(): ProtocoloPilotos` y `hojaPiloto(entrada: unknown): HojaPiloto | null` y sus tipos. El protocolo es para la persona que organiza. La hoja es el único material de un turno. La llamada a `hojaPiloto` recibe solo `{ plaza, turno }` con Zod estricto, enteros de 1 a 10 y de 1 a 2 respectivamente. Sin coerción. Devuelve `null` ante cualquier entrada inválida, sin eco del valor ni excepciones con su contenido. Limita la entrada a un registro de datos con exactamente esas dos claves propias, enumerables y sin accesores. Descarta campos heredados, símbolos, claves no enumerables, instancias y getters sin leerlos. Si la inspección falla devuelve `null`. No se pide garantizar aislamiento frente a código hostil ejecutado dentro del mismo proceso. Devuelve datos independientes por llamada. Nada de aceptar participantes, textos, respuestas, tiempos o recuentos.
2. El protocolo contiene `version: 1, estado: 'ensayo_sintetico', plazas, instrucciones, criterios, semanas`. Usa `instrucciones: readonly string[]` para el guion. En `plazas` fija los diez ordinales desde uno sin identificadores persistentes ni correspondencia con personas. Por cada uno devuelve `{ plaza, turnos }` con dos `{ turno, herramienta, tarea }`. Alterna la herramienta inicial. Repite desde la primera plaza este ciclo de diseño y para en la décima, sin azar ni elección por resultado.

| Plaza del ciclo | Turno 1 | Turno 2 |
|---|---|---|
| 1 | habitual A | cotejo B |
| 2 | cotejo A | habitual B |
| 3 | habitual B | cotejo A |
| 4 | cotejo B | habitual A |

Cada herramienta empieza cinco veces y se usa cinco veces con cada tarea. La tarea A empieza en seis plazas y la B en cuatro. Este desequilibrio se declara en las instrucciones. No lo atribuyas a la hipótesis de captación.
3. `HojaPiloto` contiene solo `{ aviso, turno, herramienta, tarea, fuente, afirmaciones, instruccion }`. Reutiliza el mismo orden del paso 2. El aviso dice «Ejercicio ficticio de cotejo. Sin valor jurídico». La instrucción común pide contrastar cada afirmación con el apartado indicado, señalar las discrepancias, abrir la cita correspondiente y preparar una revisión con el fragmento exacto y el número de apartado. No indiques cuántos errores hay. Sin respuestas, diagnósticos, marcas de corrección, soluciones ocultas, enlace al ejemplo resuelto, otra tarea ni totales. No envíes la hoja a nadie.
4. Banco autocontenido. Usa los siguientes pares de cadenas en ese orden, sin las comillas delimitadoras, con dos cadenas por lista. Son textos creados para este encargo. No los atribuyas a una ley, órgano, persona o empresa.

| Tarea | Fuente ficticia | Afirmaciones del borrador |
|---|---|---|
| A | «1. La reserva ordinaria dura seis días.» y «2. La ampliación exige una petición escrita.» | «La reserva ordinaria dura ocho días [1].» y «La ampliación exige una petición escrita [2].» |
| B | «1. La consulta ordinaria dura siete días.» y «2. La prórroga exige una solicitud escrita.» | «La prórroga exige una solicitud escrita [2].» y «La consulta ordinaria dura nueve días [1].» |

5. En `instrucciones` deja un guion breve en español. Mostrar una sola hoja al empezar cada turno y ocultar correcciones hasta terminar ambos. En el ensayo futuro, iniciar el cronómetro al presentar la hoja, detenerlo al entregar la revisión o abandonar y registrar los milisegundos por separado. Mismo criterio para las dos herramientas. Omisión si no se señala una discrepancia real. Falso positivo si se objeta una afirmación respaldada. Un segundo profesional debe poder reconstruir la revisión desde el apartado y el fragmento. Distingue resultado, ayuda, abandono y falta de observación. No trates abandono como éxito, tiempo cero o plaza reemplazable. Ningún reloj, respuesta ni corrección automática en esta entrega.
6. En `criterios` fija solo el protocolo de §11 con estos campos literales. `plazasIniciales: 10, semanasPiloto: 4, exportacionesSinAyudaMinimas: 8, limiteExclusivoMs: 300000, medianaAhorroMinimaPct: 30, aumentoMaximoOmisiones: 0, aumentoMaximoFalsosPositivos: 0, repeticionesSinAyudaMinimas: 5, pagosTrasHabilitacionMinimos: 3`. Cinco minutos son 300.000 ms. La primera sesión exige abrir y exportar una cita sin ayuda antes de ese límite. La mediana es la media de los ahorros quinto y sexto al ordenar los diez valores `100 × (msHabitual − msCotejo) / msHabitual` de cada pareja completa con tiempos positivos. Conserva los ahorros negativos. Sin diez parejas comparables deja la señal pendiente. No compenses omisiones con falsos positivos. Explica esos criterios en el guion, sin implementar un evaluador de personas.
7. `semanas` incluye cuatro `{ semana, filas }` en orden desde uno. Cada semana tiene diez filas distintas `{ plaza, ejemplo, inicio, citaAbierta, revisionExportada, vuelta, otraRevisionSinAyuda }`, una por plaza, con solo el ordinal y los otros seis campos a `null`. Nulo significa sin observar. Cero exigiría observación. Identifica esos hitos en el guion. Explica por qué una vuelta no basta para la señal de la semana cuatro. Hará falta otra revisión terminada sin asistencia por al menos cinco de los diez iniciales, una vez por plaza. Los tres pagos solo se podrían contrastar tras habilitación técnica y legal. Queda para entonces revisar renovación al segundo mes y coste de adquisición con horas comerciales. No uses la prueba de catorce días para activar, cerrar o valorar el piloto. Indica que diez pilotos no representan el mercado español. No evalúes ninguna señal ni atribuyas un resultado a la plantilla.

## Comprobación previa

Sondas ejecutadas en `e47dae2`. La primera comprueba la portada existente y usa como control negativo una alternancia de herramientas que mantiene siempre la misma tarea asociada a cada una. Es un contraejemplo de diseño, sin atribuir esa asignación al código actual. La segunda verifica con cifras ficticias la propuesta de orden, el denominador y el corte.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module <<'JS'
import {existsSync,readFileSync} from 'node:fs'
import {planes,preciosVisibles} from './web/config/planes.ts'
const caso=readFileSync('web/lib/caso-alquiler.ts','utf8')
const api=existsSync('./web/lib/pilotos.ts')?await import('./web/lib/pilotos.ts'):undefined
const p=api?.protocoloPilotos()
const control=Array.from({length:10},(_,i)=>{
 const h={herramienta:'habitual',tarea:'A'},c={herramienta:'cotejo',tarea:'B'}
 return {plaza:i+1,turnos:i%2?[c,h]:[h,c]}
})
const medir=ps=>['habitual','cotejo'].map(h=>{
 const tareas=ps.flatMap(x=>x.turnos).filter(t=>t.herramienta===h)
 return [ps.filter(q=>q.turnos[0].herramienta===h).length,...['A','B'].map(a=>tareas.filter(t=>t.tarea===a).length)]
})
const plazas=p?.plazas??control
const reparto=medir(plazas)
const campos=['ejemplo','inicio','citaAbierta','revisionExportada','vuelta','otraRevisionSinAyuda']
const vacias=p?.semanas.flatMap(s=>s.filas).filter(f=>campos.every(k=>f[k]===null)).length??0
const hojas=api?plazas.flatMap(q=>q.turnos.map((t,i)=>{
 const f=api.hojaPiloto({plaza:q.plaza,turno:i+1})
 return f?.tarea===t.tarea&&f.herramienta===t.herramienta&&f.fuente.length===2&&f.afirmaciones.length===2
})).filter(Boolean).length:0
console.log({ejemploYaExplicado:caso.includes('limite: "La cita no respalda'),control:medir(control),reparto,hojas,vacias,
 catalogo:planes.length,precios:preciosVisibles()})
if(JSON.stringify(reparto)!=='[[5,5,5],[5,5,5]]'||vacias!==40||hojas!==20)process.exitCode=1
JS
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
const orden=Array.from({length:10},(_,i)=>['hA-cB','cA-hB','hB-cA','cB-hA'][i%4].split('-'))
const n=(x,c)=>x.filter(c).length
const primera=orden.map(([t])=>t),todas=orden.flat()
const distribucion=['h','c'].map(h=>[n(primera,t=>t[0]===h),n(todas,t=>t===h+'A'),n(todas,t=>t===h+'B')])
const casos=orden.map((_,i)=>i<8?[10000,6000]:[1000000,1200000])
const ahorro=casos.map(([h,c])=>100*(h-c)/h).sort((a,b)=>a-b)
const total=i=>casos.reduce((s,p)=>s+p[i],0)
const resumen={distribucion,Aprimero:n(primera,t=>t[1]==='A'),Bprimero:n(primera,t=>t[1]==='B'),
 mediana:(ahorro[4]+ahorro[5])/2,agrupado:(100*(total(0)-total(1))/total(0)).toFixed(2),
 antes:[299999,300000].map(t=>t<5*60*1000)}
console.log(resumen)
assert.deepEqual(distribucion,[[5,5,5],[5,5,5]])
assert.equal(resumen.mediana,40)
JS
```

- Primera, salida 1. El ejemplo ya explica la respuesta, el reparto da `[[5,10,0],[5,0,10]]` en orden de veces que empieza cada herramienta, usos de A y usos de B. Cero hojas y cero filas en blanco. Catálogo 0 y precios invisibles. Tras el encargo debe dar `[[5,5,5],[5,5,5]]`, veinte hojas de turno y cuarenta filas vacías, sin cambio en catálogo ni portada.
- Segunda, salida 0. Las dos herramientas empiezan cinco veces y usan A y B cinco veces cada una. A va primero seis veces, B cuatro. Los ocho pares de 10 a 6 segundos y dos de 1000 a 1200 dan mediana 40 %, mientras que agrupar tiempos daría −17,69 %. 299.999 ms entra y 300.000 queda fuera.

## Archivos que puedes tocar

- `web/lib/pilotos.ts`
- `web/pruebas/pilotos.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- TDD en `web/pruebas/pilotos.test.ts` para `web/lib/pilotos.ts`. Tabla independiente de los veinte turnos, distribución por tarea y herramienta, una vez cada una por plaza. Comprueba los dos ejercicios completos con `toStrictEqual`. Valida en los tests la correspondencia de los cuatro apartados, las afirmaciones y el mismo criterio de corrección. La discrepancia numérica ocupa posiciones distintas. La hoja no puede contener resultados ni metadatos de otras plazas o turnos. Examina claves y objetos anidados, no solo el JSON visible.
- Contrasta todos los campos, límites, unidades, cuatro semanas y cuarenta filas. Comprueba las instrucciones de inicio, parada, ausencia, abandono, ayuda, denominadores, revisión ulterior y condiciones comerciales. Usa los dos ejemplos sintéticos para descartar el criterio agregado y el corte inclusivo. No añadas un servicio de analítica ni funciones de seguimiento para probarlo.
- Rechaza 0 y 11 para plaza, 0 y 3 para turno, negativos, fracciones, `NaN`, infinito, cadenas, booleanos, nulos, arrays, ausencias, propiedades heredadas, accesor con contador de lecturas, símbolos y campos sobrantes aunque no sean enumerables, incluidos texto, solución, duración, nombre y correo ficticios como señuelos. Sin registro de valores rechazados. Comprueba que dos invocaciones no se afectan ni comparten arrays o filas mutables. Modifica una hoja recibida si resulta mutable, comprueba el resto y vuelve a pedirla. Repite ambas sondas. Sin conectar el banco a páginas, expedientes, conectores o precios.
- Usa las dependencias del worktree, una orden por vez, ninguna de más de cinco minutos. Prueba focal síncrona sin persistencia. Para la suite web completa solo esquemas aleatorios con limpieza (`web/pruebas/aislamiento.ts:7-25`). No abras ni imprimas ficheros locales de entorno, no ejecutes `db:migrar`, `dev` ni `start`. Órdenes de `web/package.json:12-17` y `herramientas/lib/codex.mjs:20-23`, desde la raíz y sin colas anidadas.

```sh
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/pilotos.test.ts
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/pilotos.test.ts pruebas/caso-alquiler.test.ts pruebas/portada-publica.test.tsx
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/pilotos.ts
git diff --check
```

- Conserva las salidas grandes y cada `web/reports/mutation/mutation.json` nuevo en `tmp_codex/salidas/` por intento. Comprueba ruta, bytes y fecha. Cuenta los siete estados de `herramientas/lib/mutacion-web.mjs:13-25`. Además del resultado de la herramienta, informa `100 × Killed / (Killed + Survived + NoCoverage)` y el contraste añadiendo `Timeout` y `RuntimeError` solo al denominador. Si la fuente no aparece o no hay mutantes puntuables, anota el bloqueo.

## Aceptación

- Veinte hojas de turno derivadas de dos ejercicios inventados y un guion de corrección común. Protocolo reproducible para diez plazas sin identificar a nadie, cuarenta filas en blanco y ninguna medición. Sondas conformes, pruebas, tipos, lint y build correctos, mutación ≥ 85 % de la fuente. Sin cambios públicos o de configuración.
- En `tmp_codex/RESULTADO.md` incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con rojos y verdes, rutas y cifras, omitidos y decisiones. Explica cómo obtener una hoja en memoria y qué requiere validación posterior. No presentes los ejemplos como resultados de un piloto.

## Alcance confirmado

- Coordinación confirmó el ciclo, las dos tareas y la convención conservadora de diez parejas completas para la mediana. Con cinco inicios por herramienta y cinco usos por combinación, el número de inicios de A es par y 6/4 da la menor diferencia posible. Contraste sin gasto repetido en `eefa3a8`, material rc 1, orden rc 0. Se equilibra la herramienta inicial y la asignación de tareas a cada herramienta. No se afirma que la dificultad se haya calibrado con profesionales. Quedan fuera la instrumentación, el tablero alimentado, las pruebas con personas y sus resultados. No cierres el piloto ni actives P6-ENSAYO o P6-APERTURA con este banco.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
