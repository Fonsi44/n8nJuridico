// Control externo para v1.1 en vivo, etapa completa. Desde la raíz, antes del embudo.
// Reproduce configuracionLote de eval/run.ts en 7ade87ec. No autentica el origen.
import {createHash} from 'node:crypto'
import {readFileSync, lstatSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

function exigir(valor) {
  if (!valor) throw new Error('Configuración incompatible o huella distinta')
}

export function comprobar(r) {
  exigir(r.bateria==='v1.1' && r.fuente==='boe-vivo' && r.juez==='juez-v3')
  exigir(!['etapa','etapaParcial','sha256Fixtures'].some(k=>Object.hasOwn(r,k)))
  exigir(Number.isSafeInteger(r.concurrencia) && r.concurrencia>=1)
  const campos=['juez','bateria','sha256Bateria','fuente','revisionGit','umbral','modelo',
    'sha256CambiosGit','esfuerzoRedactor','verificador','implicacion','precios']
  if (Object.hasOwn(r,'modeloRedactor')) campos.push('modeloRedactor')
  if (r.concurrencia>1) campos.push('concurrencia')
  const config={}
  for (const k of campos) {
    exigir(Object.hasOwn(r,k) && r[k]!=null)
    config[k]=r[k]
  }
  const huella=createHash('sha256').update(JSON.stringify(config)).digest('hex')
  exigir(huella===r.huellaConfiguracion)
  return huella
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const rutas=process.argv.slice(2)
  exigir(rutas.length>0)
  const lotes=new Map()
  for (const ruta of rutas) {
    exigir(lstatSync(ruta).isFile())
    const r=JSON.parse(readFileSync(ruta,'utf8'))
    const huella=comprobar(r)
    exigir(typeof r.lote==='string' && (!lotes.has(r.lote)||lotes.get(r.lote)===huella))
    lotes.set(r.lote,huella)
  }
  console.log('Huellas verificadas en %d informes de %d lotes',rutas.length,lotes.size)
}
