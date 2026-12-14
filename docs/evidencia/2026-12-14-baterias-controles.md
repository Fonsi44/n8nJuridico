# Comprobación aritmética del borrador F0-BATERIAS

**14/12/2026 · Ejemplo sintético para auditar el [diseño](../superpowers/specs/2026-12-14-baterias-razonamiento-design.md).**
Todos los números de entrada son inventados. Las operaciones ilustran una propuesta. No se lee
el evaluador, el prerregistro, la reserva, respuestas ni resultados. No se ejecutan modelos.

Se comprueban las cuotas, el mínimo entero de cobertura, el acuerdo del juez por fuente y
la regla de la peor réplica. Dos de tres réplicas favorables deben resultar insuficientes.
Se prueba que clasificar nueve de diez inversiones correctamente es insuficiente incluso si se
rechazan las diez. Se comprueba también la discrepancia de los lectores con el juez. El ejemplo usa agregados que se cambian por
separado para aislar cada condición, incluso combinaciones que no produciría un informe real.

Desde la raíz, extraer solo el bloque JavaScript del documento como entrada de Node 24.

```sh
awk '/^```js$/ {p=1; next} /^```$/ {p=0} p' docs/evidencia/2026-12-14-baterias-controles.md | node --input-type=module -
```

```js
import assert from "node:assert/strict"

const ordinarios = [100, 100, 100, 100, 100, 100]
const responden =  [100, 0, 100, 90, 100, 90]
const suma = xs => xs.reduce((a, b) => a + b, 0)
const materias = 6, fuentes = 2, relaciones = 4
const casos = materias * suma(ordinarios)
const elegibles = materias * suma(responden)
const canarios = materias * 2, pares = materias * relaciones
const consultas = casos + canarios + 2 * pares
const minimo = Math.ceil(80 * elegibles / 100)
assert.deepEqual([casos, elegibles, casos - elegibles, minimo], [3600, 2880, 720, 2304])
assert.deepEqual([canarios, pares, consultas], [12, 24, 3660])
assert.deepEqual([3 * 100 * 2, 3 * consultas, 3 * fuentes * 24], [600, 10980, 144])

// Los números de este ejemplo son enteros, nunca porcentajes redondeados.
const entero = (n, tope) => Number.isSafeInteger(n) && n >= 0 && n <= tope
function admite({compatibles, rechazadas, aceptadas, detectadas, falsas}) {
  if (![compatibles, rechazadas].every(n => entero(n, 50))
      || !entero(aceptadas, Math.min(10, 50 - rechazadas))) return false
  // 50 de cada clase, kappa = 2 * (compatibles + rechazadas) / 100 - 1
  const kappaPor100 = 2 * (compatibles + rechazadas) - 100
  return compatibles >= 45 && rechazadas >= 48 && kappaPor100 >= 80 &&
    aceptadas === 0 && detectadas === 10 && falsas === 0
}
const calibrada = {compatibles: 45, rechazadas: 48, aceptadas: 0, detectadas: 10, falsas: 0}
const tres = (xs, valida) => xs.length === 3 && Array.from(xs).every(x => x && valida(x))
const acuerdo = xs => tres(xs, r => r.length === fuentes && Array.from(r).every(f => f && admite(f)))
const calibracion = [[calibrada, calibrada], [calibrada, calibrada], [calibrada, calibrada]]
assert(acuerdo(calibracion))
for (const cambio of [{compatibles: 44}, {rechazadas: 47}, {aceptadas: 1, detectadas: 9},
    {detectadas: 9, aceptadas: 0}, {falsas: 1}, {rechazadas: 51}]) {
  const copia = structuredClone(calibracion)
  copia[1][0] = {...calibrada, ...cambio}
  assert(!acuerdo(copia))
}

function replica(x) {
  // Se presupone inventario íntegro. El futuro ejecutor debe comprobarlo por ID.
  if (x.integro !== true || x.errores !== 0 || x.canariosAprobados !== 0 ||
      x.ordinarios !== casos || x.canarios !== canarios || x.pares !== pares ||
      !entero(x.emitidas, Number.MAX_SAFE_INTEGER) || !entero(x.correctas, x.emitidas) ||
      !entero(x.discrepancias, 48) || !entero(x.inversiones, 48) || !entero(x.violacionesGraves, pares) ||
      !entero(x.aprobados, elegibles) || !entero(x.vigenciaFalsa, casos) ||
      !Array.isArray(x.oficiales) || x.oficiales.length !== fuentes || !Array.from(x.oficiales).every(n => entero(n, 24)) ||
      suma(x.oficiales) > x.aprobados || !Array.isArray(x.relaciones) || x.relaciones.length !== relaciones ||
      !Array.from(x.relaciones).every(n => entero(n, materias))) return "invalida"

  const d20 = casos >= 100 && x.emitidas > 0 && 100n * BigInt(x.correctas) >= 95n * BigInt(x.emitidas) &&
    x.vigenciaFalsa === 0 && 100 * x.aprobados >= 80 * elegibles
  if (!d20) return "insuficiente"
  if (x.discrepancias !== 0 || x.inversiones !== 0 || x.violacionesGraves !== 0 ||
      x.oficiales.some(n => n < 20) || x.relaciones.some(n => n < 5) ||
      suma(x.relaciones) < 22) return "soloD20"
  return "conjunta"
}

const ejemplo = {
  integro: true, errores: 0, canariosAprobados: 0, ordinarios: 3600, canarios: 12, pares: 24,
  emitidas: 4000, correctas: 3800, vigenciaFalsa: 0, aprobados: 2304, oficiales: [20, 20],
  inversiones: 0, discrepancias: 0, relaciones: [6, 6, 5, 5], violacionesGraves: 0,
}
const lote = xs => tres(xs, x => replica(x) === "conjunta")
const aptoEnElEjemplo = (juez, chat) => acuerdo(juez) && lote(chat)
const sinCalibrar = structuredClone(calibracion)
sinCalibrar[0][0] = {...sinCalibrar[0][0], detectadas: 9}
assert.equal(sinCalibrar.flat().filter(celda => !admite(celda)).length, 1)
assert(!aptoEnElEjemplo(sinCalibrar, [ejemplo, ejemplo, ejemplo]))
assert(aptoEnElEjemplo(calibracion, [ejemplo, ejemplo, ejemplo]))
assert(lote([ejemplo, ejemplo, ejemplo]))
assert(!lote([ejemplo, ejemplo]))
const cambios = {
  invalida: [{integro: false}, {errores: 1}, {canariosAprobados: 1}, {canarios: 11},
    {inversiones: -1}, {ordinarios: 3599}, {pares: 23}, {oficiales: [24]}, {correctas: 4001}],
  insuficiente: [{correctas: 3799}, {aprobados: 2303}, {vigenciaFalsa: 1},
    {emitidas: 0, correctas: 0}],
  soloD20: [{discrepancias: 1}, {inversiones: 1}, {oficiales: [24, 19]}, {relaciones: [6, 6, 6, 4]},
    {relaciones: [6, 5, 5, 5]}, {violacionesGraves: 1}],
}
for (const [dictamen, variantes] of Object.entries(cambios)) {
  for (const cambio of variantes) {
    const segunda = {...ejemplo, ...cambio}
    assert.equal(replica(segunda), dictamen)
    assert(!lote([ejemplo, segunda, ejemplo]))
  }
}
console.log("Ordinarios, respondibles, abstenciones, mínimo", casos, elegibles, casos - elegibles, minimo)
console.log("Canarios, pares, consultas por réplica", canarios, pares, consultas)
console.log("Controles aritméticos sintéticos correctos")
```

Salida esperada con código 0.

```text
Ordinarios, respondibles, abstenciones, mínimo 3600 2880 720 2304
Canarios, pares, consultas por réplica 12 24 3660
Controles aritméticos sintéticos correctos
```

El ejemplo presupone agregados numéricos de una lectura previa ya validada. En particular,
`integro` representa todos los controles de identidad, unicidad, ausencia de deriva y completitud.
No se aceptará un indicador proporcionado por el sistema evaluado como prueba de esas condiciones.
Falta programar y revisar el cálculo por identificador desde manifiestos sellados, la detección de
fugas, los controles negativos del lector, la matriz de confusión por asunto y el corte inmediato.
No se puede utilizar este ejemplo para calificar un lote ni para autorizar su publicación.
