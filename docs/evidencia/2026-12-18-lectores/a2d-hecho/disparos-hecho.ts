// Disparos de HECHOPREGUNTA por réplica, sin API (laboratorio, 18/12). Solo lectura.
// Uso, desde la raíz: node_modules/.bin/tsx docs/evidencia/2026-12-18-lectores/a2d-hecho/disparos-hecho.ts <informe.json>...
// Aplica la función real `hechoConvertidoEnDeber` (src/pipeline/hecho.ts) a la pregunta literal de la batería y a la
// pregunta autónoma de `planEfectivo`. Es determinista dado el plan. Solo cuenta pares con `planEfectivo`: los
// informes anteriores a e975eb40 no lo traen y salen como «sinPlan».
import { readFileSync } from 'node:fs';
import { hechoConvertidoEnDeber } from '../../../../src/pipeline/hecho';

type Respuesta = { caseId: string; planEfectivo?: { standaloneQuestion: string } };
type Informe = { replica: number; lote: string; revisionGit: string; respuestas: Respuesta[] };

const preguntas = new Map(readFileSync('eval/cases/v1.1.jsonl', 'utf8').split('\n').filter(Boolean)
  .map(l => JSON.parse(l) as { id: string; pregunta: string }).map(c => [c.id, c.pregunta]));

const salida = process.argv.slice(2).map(ruta => {
  const informe = JSON.parse(readFileSync(ruta, 'utf8')) as Informe;
  let sinPlan = 0;
  const disparos: string[] = [];
  for (const r of informe.respuestas) {
    if (!r.planEfectivo) { sinPlan++; continue; }
    const pregunta = preguntas.get(r.caseId);
    if (pregunta === undefined) throw new Error(`caso fuera de la batería: ${r.caseId}`);
    if (hechoConvertidoEnDeber(pregunta, r.planEfectivo.standaloneQuestion)) disparos.push(r.caseId);
  }
  return { archivo: ruta.split('/').pop(), replica: informe.replica, revision: informe.revisionGit.slice(0, 8),
    respuestas: informe.respuestas.length, sinPlan, disparos: disparos.sort() };
});
console.log(JSON.stringify(salida, null, 1));
