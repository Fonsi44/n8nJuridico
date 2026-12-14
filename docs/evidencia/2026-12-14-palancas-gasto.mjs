// NUEVO-PORQUE: reconstruir costes por réplica de T66 sin identificar solicitudes ni atribuirles textos.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const casos = 105, primerId = 8281, ultimoId = 11446
const modelo = 'claude-haiku-5-5'
const sha = x => createHash('sha256').update(x).digest('hex')
const suma = a => a.reduce((x, y) => x + y, 0)
const lotes = [
  [10, '2026-12-12T22-43-56.643Z-68040639-093a-4294-96c0-dab639bb6b91', 9077, '22:47:36',
    '4189476e2c8cdb19600809660553218284dd962bfc02707fd9f32f180b88f233'],
  [25, '2026-12-12T22-50-52.720Z-1c6e3cf3-5aa8-4a50-8471-6166e5843db2', 9863, '22:52:37',
    'adf153c1537bd7c51e528d487f57c803e1723ba97780d725ae1bcf1dda2277de'],
  [50, '2026-12-12T22-55-40.813Z-04ddd8bc-08f2-432d-98d3-63353c1c36ad', 10656, '22:56:47',
    '6e208b32180497a36282402b9a49a3427e033120b82aa6895af2e4f5a001607d'],
  [100, '2026-12-12T22-59-31.925Z-9b4d4752-6d83-45c0-8b5a-4d028ea2101a', 11446, '23:00:28',
    '7f3e095072f9091c9f7f85851f9891f6be7eaa9ee0d714f37a6fccd811af04ba'],
]

function cargos() {
  const cmd = ['-p', 'n8njuridico', '--env-file', '.env.example', '-f', 'docker-compose.yml',
    'exec', '-T', 'db', 'sh', '-c', 'exec psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d chat']
  const sql = `
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '15s';
SHOW transaction_read_only;
SELECT json_build_array(id, provider, model, input_tokens, output_tokens, (eur * 1000000)::bigint,
                        floor(extract(epoch from at)*1000)::bigint)
FROM public.llm_spend WHERE id BETWEEN 8281 AND 11446 ORDER BY id;
ROLLBACK;
`
  const salida = execFileSync('docker-compose', cmd, { input: sql, encoding: 'utf8', timeout: 30000 })
  const [ro, ...lineas] = salida.trim().split('\n')
  assert.equal(ro, 'on')
  assert.equal(lineas.length, ultimoId - primerId + 1)
  return lineas.map((s, j) => {
    const [id, proveedor, m, entrada, salida, micro, ms] = JSON.parse(s)
    assert.equal(id, primerId + j)
    assert.ok(proveedor === 'anthropic' && m === modelo)
    assert.ok([entrada, salida, micro, ms].every(v => Number.isSafeInteger(v) && v > 0))
    // Residuo en décimas de microeuro tras descontar la entrada y salida ordinarias.
    const delta = 10 * micro - entrada - 5 * salida
    return { id, entrada, salida, micro, ms, delta }
  })
}

function reconstruir(r, fila) {
  assert.ok(r.modelo === modelo && r.verificador && !r.implicacion && !r.modeloRedactor)
  assert.ok(r.precios.entrada === .1 && r.precios.salida === .5 && r.precios.cacheWrite === .125 &&
    Math.abs(r.precios.cacheRead - .01) < 1e-12)
  assert.equal(r.respuestas.length, casos)
  assert.equal(r.veredictos.length, casos)
  assert.equal(r.reintentos, 0)
  assert.equal(r.erroresPipeline.length, 0)
  assert.equal(r.consultasBoe.length, 0)
  const ver = r.respuestas.filter(x => x.bloquesPrevios.length > 0).length
  const red = r.respuestas.filter(x => x.kind === 'answer' || x.reason === 'auditoria').length
  assert.ok(r.respuestas.every(x => x.kind === 'answer' ||
    ['auditoria','sin_evidencia','fecha_por_precisar','llm_no_disponible'].includes(x.reason)))
  assert.equal(fila.length, casos + ver + red)
  assert.equal(suma(fila.map(f => f.micro)), Math.round(r.costeEur * 1e6))
  // Grupos observados en el libro para este corte. Son inferencias y se contrastan por réplica.
  const plan = fila.filter(f => f.delta >= 107 && f.delta <= 116)
  const verificar = fila.filter(f => (f.delta >= 82 && f.delta <= 91) || (f.delta >= 1019 && f.delta <= 1026))
  const redactar = fila.filter(f => f.delta >= 0 && f.delta <= 9)
  assert.deepEqual([plan.length, verificar.length, redactar.length], [casos, ver, red])
  assert.ok(plan.every(f => f.salida <= 2000) && verificar.every(f => f.salida <= 1000) && redactar.every(f => f.salida <= 4000))
  const costes = fila.map(f => f.micro).sort((a,b) => a-b)
  return {
    cargos: fila.length, plan: casos, ver, red, total: suma(costes),
    estimacionRed: suma(redactar.map(f => f.micro)),
    minimoRed: suma(costes.slice(0,red)), maximoRed: suma(costes.slice(-red)),
    entradaRed: suma(redactar.map(f => f.entrada)), salidaRed: suma(redactar.map(f => f.salida)),
  }
}

function agregar(datos) {
  return Object.fromEntries(Object.keys(datos[0]).map(k => [k, suma(datos.map(d => d[k]))]))
}

const libro = cargos(), resultados = []
let i = 0
for (const [n,lote,fin,hora,sello] of lotes) {
  const ficheros = [1,2,3].map(j => readFileSync('eval/resultados/' + lote + '-r' + j + '.json'))
  assert.equal(sha(ficheros.map(sha).join('')), sello)
  const informes = ficheros.map(f => JSON.parse(f.toString('utf8')))
  const desde = Date.parse(informes[0].inicio), hasta = Date.parse('2026-12-12T'+hora+'Z')
  const grupo = []
  for (const [k,r] of informes.entries()) {
    assert.ok(r.concurrencia === n && r.replica === k + 1 && r.lote === lote)
    const importe = Math.round(r.costeEur * 1e6), fila = []
    let sumaMicro = 0
    while (sumaMicro < importe) {
      const cargo = libro[i++]
      assert.ok(cargo && cargo.id <= fin && cargo.ms >= desde && cargo.ms < hasta)
      fila.push(cargo)
      sumaMicro += cargo.micro
    }
    const a = reconstruir(r, fila)
    grupo.push(a)
    console.log(JSON.stringify({ n, replica:k+1, primero:fila[0].id, ultimo:fila.at(-1).id, ...a }))
  }
  assert.equal(libro[i-1].id, fin)
  const g = agregar(grupo)
  console.log(JSON.stringify({ n, ...g, par:2*g.total+19*g.estimacionRed, maxPar:2*g.total+19*g.maximoRed }))
  resultados.push(g)
}
assert.equal(i, libro.length)
const t = agregar(resultados), media = t.total / lotes.length
console.log(JSON.stringify({ ...t, media, ratio:10928880/media, redSonnet:20*t.estimacionRed/lotes.length,
  parSonnet:(2*t.total+19*t.estimacionRed)/lotes.length,
  parMaximo:(2*t.total+19*t.maximoRed)/lotes.length, techoSinAsignacion:21*Math.max(...resultados.map(g => g.total)) }))
