// NUEVO-PORQUE: reproducir el cotejo de T57 con los dos índices públicos sin llamar a un proveedor.
import { createHash } from 'node:crypto'
import { createReadStream, readFileSync, statSync } from 'node:fs'
import { homedir, endianness } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const referencia = '2026-12-12'
const modelo = 'text-embedding-3-large'
const dim = 3072
const origen = '8865f4ec68bec71747bdfa9a2005481b505b0480290ad0f16fafdaef901cee34'
const base = join(homedir(), '.local/state/n8njuridico')
const original = join(base, 'trozos', 'boe-' + referencia + '.jsonl')
const dir = join(base, 'embeddings', 'boe-' + referencia + '-large')
const hex = /^[0-9a-f]{64}$/
const hash = () => createHash('sha256')
const sha = texto => hash().update(texto, 'utf8').digest('hex')
const leer = ruta => JSON.parse(readFileSync(ruta, 'utf8'))
const filas = input => createInterface({ input, crlfDelay: Infinity })
const identidad = (norma, bloque, parte) => JSON.stringify([norma, bloque, parte])

function exigir(ok, motivo) {
  if (!ok) throw new Error(motivo)
}

function contar(recuentos, clave) {
  recuentos.set(clave, (recuentos.get(clave) ?? 0) + 1)
}

function digestOrdenado(claves) {
  const h = hash()
  for (const x of [...claves].sort()) h.update(x + '\n')
  return h.digest('hex')
}

async function exportacion() {
  const m = leer(original + '.manifest.json')
  exigir(m.fechaReferencia === referencia && m.trozos === 528303 && m.sha256 === origen, 'Manifiesto ajeno')
  const trozos = new Map(), frecuencias = new Map()
  const flujo = createReadStream(original)
  const h = hash()
  const lector = filas(flujo)
  flujo.on('data', b => h.update(b))
  for await (const linea of lector) {
    const t = JSON.parse(linea)
    exigir(t.id === [t.normaId, t.blockId, t.parte].join('#') &&
      Number.isSafeInteger(t.parte) && t.parte > 0 && typeof t.derogada === 'boolean' &&
      typeof t.texto === 'string' && t.texto.length > 0 && sha(t.texto) === t.sha256, 'Trozo T56 inválido')
    const clave = identidad(t.normaId, t.blockId, t.parte)
    exigir(!trozos.has(clave), 'Procedencia T56 repetida')
    trozos.set(clave, [t.sha256, t.fechaVigencia, t.derogada])
    contar(frecuencias, t.sha256)
  }
  exigir(h.digest('hex') === origen && trozos.size === m.trozos, 'T56 no coincide con su manifiesto')
  const repetidas = [...frecuencias.values()].filter(n => n > 1)
  console.log(JSON.stringify({ fecha: referencia, origen, filas: trozos.size, distintas: frecuencias.size,
    repetidas: repetidas.length, filasRepetidas: repetidas.reduce((a,b) => a+b, 0) }))
  return { trozos, frecuencias }
}

async function binario(ruta, cantidad) {
  const largo = dim * Float32Array.BYTES_PER_ELEMENT
  exigir(endianness() === 'LE' && statSync(ruta).size === cantidad * largo, 'Longitud o arquitectura incorrecta')
  let n = 0, suma = 0, leidos = 0
  const h = hash()
  const flujo = createReadStream(ruta, { highWaterMark: largo * 256 })
  let cola = Buffer.alloc(0)
  for await (const bloque of flujo) {
    h.update(bloque)
    const b = cola.length ? Buffer.concat([cola, bloque]) : bloque
    const longitud = b.length - b.length % 4
    cola = b.subarray(longitud)
    const valores = new Float32Array(b.buffer, b.byteOffset, longitud / 4)
    for (let i = 0; i < valores.length; i++) {
      suma += valores[i] * valores[i]
      if (++leidos === dim) {
        exigir(Number.isFinite(suma) && suma > 0, 'Vector nulo o no finito')
        suma = leidos = 0
        n++
      }
    }
  }
  exigir(n === cantidad && !leidos && !cola.length, 'Vector truncado')
  return h.digest('hex')
}

async function lotes(frecuencias) {
  const estado = leer(join(dir, 'estado.json'))
  exigir(estado.modelo === modelo && estado.huella === origen && estado.lotes.length === 11 && !estado.error, 'Estado de T57 ajeno')
  const vectores = new Set(), orden = hash(), binarios = hash()
  for (const [i, lote] of estado.lotes.entries()) {
    const nombre = 'lote-' + (i + 1)
    exigir(lote.base === nombre && lote.intentos.length === 1 && lote.intentos[0].estado === 'completed' &&
      lote.intentos[0].nombre === nombre && !lote.intentos[0].entrada, 'Revisar el mapa de intentos')
    const prefijo = join(dir, nombre)
    exigir(statSync(prefijo + '.errores.jsonl').size === 0, 'Hay errores de lote')
    const esperadas = new Set()
    for await (const linea of filas(createReadStream(prefijo + '.entrada.jsonl'))) {
      const t = JSON.parse(linea)
      exigir(t.method === 'POST' && t.url === '/v1/embeddings' &&
        t.body.model === modelo && t.body.dimensions === dim && t.body.encoding_format === 'base64' &&
        sha(t.body.input) === t.custom_id && frecuencias.has(t.custom_id) &&
        !esperadas.has(t.custom_id) && !vectores.has(t.custom_id), 'Petición sin correspondencia')
      esperadas.add(t.custom_id)
    }
    const cantidad = esperadas.size
    exigir(cantidad === (i < 10 ? 50000 : 28210), 'Tamaño de lote inesperado')
    orden.update(nombre + '\n')
    for await (const linea of filas(createReadStream(prefijo + '.huellas.jsonl'))) {
      const { sha256 } = JSON.parse(linea)
      exigir(esperadas.delete(sha256), 'Huella ausente o repetida')
      vectores.add(sha256)
      orden.update(sha256 + '\n')
    }
    exigir(esperadas.size === 0, 'Faltan salidas')
    binarios.update(nombre + ' ' + await binario(prefijo + '.f32', cantidad) + '\n')
  }
  exigir(vectores.size === frecuencias.size, 'T57 no abarca todas las huellas T56')
  const ordenSha = orden.digest('hex')
  const binariosSha = binarios.digest('hex')
  exigir(ordenSha === 'f4cf5fe8e1cc91a16275d807e94f9126519df496c3b011f0d22c1ad6d5adad9b' &&
    binariosSha === '9b8e65323b1b6b7792188d1d1900f691903ed40ab8d70329e953c4c41b251f30',
    'Cambió el orden de las huellas o el contenido de los binarios desde el contraste del 14/12')
  console.log(JSON.stringify({ modelo, dim, vectores: vectores.size, orden: ordenSha,
    binarios: binariosSha, conjunto: digestOrdenado(vectores),
    bytesF32: vectores.size * 4 * dim, bytesHalfvec: vectores.size * (2 * dim + 8) }))
  return vectores
}

// El catálogo se lee en una sola transacción sin escritura. Solo salen identificadores y huellas.
const sql = `
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '120s';
SELECT json_build_array('inicio', current_setting('transaction_read_only'), now() AT TIME ZONE 'UTC',
  (SELECT started_at AT TIME ZONE 'UTC' FROM boe_trozos_marca),
  (SELECT count(*) FROM source_docs WHERE source='boe'),
  (SELECT count(*) FROM source_docs WHERE source='boe' AND source_updated_at=copy_updated_at),
  (SELECT count(*) FROM boe_trozos), (SELECT count(*) FROM boe_trozos_versiones));
SELECT json_build_array('chat', t.norma_id, t.block_id, t.parte, t.sha256,
  t.norma_copy_updated_at = d.copy_updated_at AND d.copy_updated_at = d.source_updated_at,
  t.sha256 = encode(sha256(convert_to(t.texto,'UTF8')), 'hex'), t.id = concat_ws('#',t.norma_id,t.block_id,t.parte))
FROM boe_trozos t LEFT JOIN source_docs d ON d.source='boe' AND d.doc_id=t.norma_id;
SELECT json_build_array('historia', t.norma_id, t.block_id, t.parte, t.sha256,
  t.norma_copy_updated_at = d.copy_updated_at AND d.copy_updated_at = d.source_updated_at,
  t.sha256 = encode(sha256(convert_to(t.texto,'UTF8')), 'hex'),
  t.id = concat_ws('#',t.norma_id,t.block_id,t.version,t.parte), t.vigente_desde,
  t.vigente_hasta, t.derogada)
FROM boe_trozos_versiones t LEFT JOIN source_docs d ON d.source='boe' AND d.doc_id=t.norma_id;
SELECT json_build_array('fin', clock_timestamp() AT TIME ZONE 'UTC');
ROLLBACK;
`

async function cotejar(trozos, vectores) {
  const cmd = ['-p', 'n8njuridico', '--env-file', '.env.example', '-f', 'docker-compose.yml',
    'exec', '-T', 'db', 'sh', '-c', 'exec psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d chat']
  const p = spawn('docker-compose', cmd, {stdio:['pipe','pipe','ignore']})
  const terminado = once(p, 'close').catch(() => [1])
  p.stdin.on('error', () => p.kill())
  const lineas = filas(p.stdout)
  p.stdin.end(sql)
  const iniciar = () => ({ n: 0, compatibles: 0, reutilizables: 0, desfasadas: 0, distintas: new Set() })
  const chat = iniciar(), historia = iniciar(), vacios = iniciar(), noVacios = iniciar(), corte = iniciar()
  const chatFaltan = new Set(trozos.keys()), corteFaltan = new Set(trozos.keys())
  const chatNuevo = [], corteNuevo = []
  function diferencia(nuevas, clave, h, original) {
    nuevas.push(JSON.stringify([...JSON.parse(clave), h, ...(original ?? [])]))
  }
  const cubiertas = nuevas => [...nuevas].filter(h => vectores.has(h)).length
  let inicio, fin
  function agregar(grupo, h, coincide, vigente) {
    grupo.n++
    grupo.distintas.add(h)
    if (coincide) grupo.compatibles++
    if (vectores.has(h)) grupo.reutilizables++
    if (!vigente) grupo.desfasadas++
  }
  try {
    for await (const linea of lineas) {
      const fila = JSON.parse(linea)
      const [tipo,norma,bloque,parte,h,fresca,verificada,id,desde,hasta,derogada] = fila
      if (tipo === 'inicio') {
        exigir(!inicio && fila[1] === 'on' && fila[3], 'Aislamiento o marca inesperados')
        inicio = fila
        continue
      }
      exigir(inicio && !fin, 'Flujo de PostgreSQL incompleto')
      if (tipo === 'fin') { fin = fila[1]; continue }
      exigir(verificada && id && hex.test(h) && Number.isSafeInteger(parte) && parte > 0, 'Identidad o huella incorrecta')
      const clave = identidad(norma, bloque, parte)
      const original = trozos.get(clave)
      if (tipo === 'chat') {
        const coincide = original?.[0] === h
        agregar(chat, h, coincide, fresca)
        if (coincide) exigir(chatFaltan.delete(clave), 'Procedencia del chat repetida')
        else diferencia(chatNuevo, clave, h, original)
      } else {
        exigir(tipo === 'historia' && desde && (hasta === null || desde <= hasta), 'Intervalo incorrecto')
        const coincide = original?.[0] === h && original[1] === desde && original[2] === derogada
        agregar(historia, h, coincide, fresca)
        // Las versiones no elegidas en un empate reciben [d,d). Nunca pueden llegar al proveedor.
        agregar(hasta === desde ? vacios : noVacios, h, coincide, fresca)
        if (desde <= referencia && (hasta === null || referencia < hasta)) {
          agregar(corte, h, coincide, fresca)
          if (coincide) exigir(corteFaltan.delete(clave), 'Procedencia repetida en la fecha T56')
          else diferencia(corteNuevo, clave, h, original)
        }
      }
    }
  } catch (error) {
    p.kill()
    throw error
  }
  const [rc] = await terminado
  exigir(rc === 0 && inicio && fin && inicio[6] === chat.n && inicio[7] === historia.n, 'Lectura incompleta')
  console.log(JSON.stringify({ inicio, fin }))
  if (process.argv.includes('--diferencias')) {
    for (const [grupo, nuevas, faltan] of [['chat', chatNuevo, chatFaltan], ['corte', corteNuevo, corteFaltan]]) {
      const conflictos = nuevas.sort().slice(0, 25).map(x => JSON.parse(x))
      const noConservadas = [...faltan].sort().slice(0, 25).map(x => [...JSON.parse(x), ...trozos.get(x)])
      console.log(JSON.stringify({ grupo, conflictos, noConservadas }))
    }
  }
  for (const [indice, grupo, faltan] of [['chat',chat,chatFaltan],['historia',historia],['intervalos vacíos',vacios],['intervalos no vacíos',noVacios],['historia a fecha T56',corte,corteFaltan]]) {
    const {distintas, ...resto} = grupo
    const conVector = cubiertas(distintas)
    console.log(JSON.stringify({ indice, ...resto, distintas: distintas.size, distintasConVector: conVector,
      distintasSinVector: distintas.size - conVector, ausentesT56: faltan?.size,
      conjunto: digestOrdenado(distintas) }))
  }
}

async function principal() {
  const { trozos, frecuencias } = await exportacion()
  const vectores = await lotes(frecuencias)
  await cotejar(trozos, vectores)
}

principal().catch(error => {
  console.error(error instanceof SyntaxError ? 'Formato inválido' : error.message.slice(0, 100))
  process.exitCode = 1
})
