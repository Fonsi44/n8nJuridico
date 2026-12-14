// NUEVO-PORQUE: medir la capacidad local de T57 en pgvector sin enviar consultas ni duplicar los ficheros.
import { createHash } from 'node:crypto'
import { openSync, fstatSync, readFileSync, readSync, closeSync } from 'node:fs'
import { endianness, homedir } from 'node:os'
import { once } from 'node:events'
import { join } from 'node:path'

const dim = 3072
const bytesFila = 54 + 2 * dim
const hash = () => createHash('sha256')
const sha = x => hash().update(x).digest('hex')
const dir = join(homedir(), '.local/state/n8njuridico/embeddings/boe-2026-12-12-large')
const modo = process.argv[2]
const muestra = modo === 'prueba'
const numero = muestra ? 3 : modo === 'piloto' ? 50000 : 528210
const esperadas = modo === 'piloto' ? [
  '57bee87aa47938a7b518795753974a02b4544546615401fbe32723fd88ff66f8',
  'ea86947b68256b99f1b8cf9c6126d53478841ee70f48f6c77f5c56ffad3ff10a',
] : [
  'f4cf5fe8e1cc91a16275d807e94f9126519df496c3b011f0d22c1ad6d5adad9b',
  '9b8e65323b1b6b7792188d1d1900f691903ed40ab8d70329e953c4c41b251f30',
]

function exigir(ok, motivo) {
  if (!ok) throw new Error(motivo)
}

const enviado = hash()
async function escribir(b) {
  enviado.update(b)
  if (!process.stdout.write(b)) await once(process.stdout, 'drain')
}

function convertir(id, huella, f, destino) {
  destino.writeInt16BE(3, 0)
  destino.writeInt32BE(4, 2)
  destino.writeInt32BE(id, 6)
  destino.writeInt32BE(32, 10)
  exigir(destino.write(huella, 14, 32, 'hex') === 32, 'Huella truncada')
  destino.writeInt32BE(4 + 2 * dim, 46)
  destino.writeInt16BE(dim, 50)
  destino.writeInt16BE(0, 52)
  const datos = destino.subarray(54)
  const h = new Float16Array(datos.buffer, datos.byteOffset, dim)
  h.set(f)
  const u = new Uint16Array(datos.buffer, datos.byteOffset, dim)
  let max = 0
  for (let j = 0; j < dim; ++j) max = Math.max(max, u[j] & 0x7fff)
  exigir(max > 0 && max < 0x7c00, 'Fila nula o no finita al convertir')
  datos.swap16()
  if (id === 1 || id === Math.ceil(numero / 2) || id === numero)
    console.error('fila', id, sha(destino.subarray(14, 46)), sha(destino.subarray(50)))
}

function leer(fd, b) {
  let n = 0
  while (n < b.length) {
    const m = readSync(fd, b, n, b.length - n, null)
    exigir(m > 0, 'Binario truncado')
    n += m
  }
}

async function cargar() {
  exigir(['prueba', 'piloto', 'completo'].includes(modo) && process.argv.length === 3, 'Modo inválido')
  exigir(process.stdout.isTTY !== true && endianness() === 'LE' && typeof Float16Array === 'function', 'Se requiere una tubería binaria, LE y Float16Array')
  const orden = hash(), binarios = hash()
  await escribir(Buffer.from('5047434f50590aff0d0a000000000000000000', 'hex'))
  let id = 0
  for (let lote = 1; id < numero; ++lote) {
    const nombre = 'lote-' + lote
    const prefijo = join(dir, nombre)
    const n = Math.min(50000, numero - id)
    const claves = muestra ? [1, 2, 3].map(i => sha('prueba-' + i)) :
      readFileSync(prefijo + '.huellas.jsonl', 'utf8').trimEnd().split('\n').map(l => JSON.parse(l).sha256)
    exigir(claves.length === n, 'Número de huellas inesperado')
    orden.update(nombre + '\n')
    for (const k of claves) {
      exigir(typeof k === 'string' && /^[a-f0-9]{64}$/.test(k), 'Huella inválida')
      orden.update(k + '\n')
    }
    const fd = muestra ? -1 : openSync(prefijo + '.f32', 'r')
    const binario = hash()
    try {
      if (!muestra) exigir(fstatSync(fd).size === n * dim * 4, 'Tamaño de lote inesperado')
      const entradas = Buffer.alloc(128 * dim * 4)
      for (let a = 0; a < n; a += 128) {
        const filas = Math.min(n - a, 128)
        const b = entradas.subarray(0, filas * dim * 4)
        if (!muestra) leer(fd, b)
        binario.update(b)
        const salida = Buffer.allocUnsafeSlow(filas * bytesFila)
        for (let j = 0; j < filas; ++j) {
          const f = new Float32Array(b.buffer, b.byteOffset + j * dim * 4, dim)
          if (muestra) {
            f[j] = [1, 0.5, 2][j]
            f[dim - 1] = [-1, 2 ** -24, -0.25][j]
          }
          convertir(++id, claves[a + j], f, salida.subarray(j * bytesFila, (j + 1) * bytesFila))
        }
        await escribir(salida)
      }
      if (!muestra) exigir(fstatSync(fd).size === n * dim * 4, 'Tamaño cambiado durante la lectura')
    } finally {
      if (!muestra) closeSync(fd)
    }
    binarios.update(nombre + ' ' + binario.digest('hex') + '\n')
    console.error('filas', id, 'rssMáximoKiB', process.resourceUsage().maxRSS)
  }
  const huellas = [orden.digest('hex'), binarios.digest('hex')]
  if (!muestra) exigir(huellas.every((x, i) => x === esperadas[i]), 'T57 no coincide con los datos verificados')
  await escribir(Buffer.from([255, 255]))
  console.error('total', id, 'bytes', id * bytesFila + 21, 'sha256', enviado.digest('hex'))
}

cargar().catch(() => {
  console.error('Carga interrumpida. Verifica modo, versión, formato, huellas y destino desechable.')
  process.exitCode = 1
})
