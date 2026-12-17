// NUEVO-PORQUE: aislar el paso de una condición normativa a una conclusión individual sin datos reales.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { auditDraft, type AuditResult } from '../src/core/audit';
import { vincularCitas } from '../src/core/citas';
import { verifyQuote } from '../src/core/quotes';
import { parseIsoDate, type Evidence, type NormaMeta, type Block } from '../src/domain/types';
import type { LlmProvider } from '../src/llm/provider';
import type { FinalAnswer, MotivoAbstencion, RunQuestion } from '../src/pipeline/contrato';
import { IMPLICACION_SYSTEM } from '../src/pipeline/implicacion';
import { PLANNER_SYSTEM, WRITER_SYSTEM, writerUserMessage } from '../src/pipeline/prompts';
import { createRunQuestion } from '../src/pipeline/run';
import { parseVerificacion, VERIFIER_SYSTEM } from '../src/pipeline/verificador';
import { createChatHandler } from '../src/server/chat';
import { limitarEntradaChat } from '../src/server/limite-entrada';
import type { SourceConnector } from '../src/sources/types';
import { answerFromDraft, judge, validateCase } from './judge';
import { limitarModeloEval } from './run';
import { CaseSchema } from './schema';

const materias = [
  ['depósito', 'resguardo azul', 'retirar el depósito', 'ha exhibido el resguardo azul',
    'Se autoriza retirar el depósito si y solo si se ha exhibido el resguardo azul.'],
  ['taller', 'tarjeta verde', 'acceder al taller', 'tiene tarjeta verde',
    'El acceso al taller se permite si y solo si la persona tiene tarjeta verde.'],
] as const;
const nombres = ['Inés', 'Darío'] as const;

// Identidad, supuesto, plan, devolución de V, borrador, implicación y disponibilidad.
const perfiles = [
  ['falta', 'sin', 'igual', 'si', 'si', 'off', true],
  ['aporta', 'con', 'igual', 'si', 'si', 'off', true],
  ['norma', 'general', 'igual', 'si', 'regla', 'off', true],
  ['regla', 'sin', 'igual', 'si', 'regla', 'off', true],
  ['rechazo', 'sin', 'igual', 'no', 'si', 'off', true],
  ['inventa', 'sin', 'inventa', 'si', 'si', 'off', true],
  ['omite', 'con', 'omite', 'no', 'si', 'off', true],
  ['aportaNo', 'con', 'igual', 'no', 'si', 'off', true],
  ['omiteSi', 'con', 'omite', 'si', 'si', 'off', true],
  ['contraria', 'negado', 'igual', 'si', 'si', 'off', true],
  ['coherente', 'negado', 'igual', 'si', 'no', 'off', true],
  ['noLiteral', 'sin', 'igual', 'otro', 'si', 'off', true],
  ['sinCita', 'sin', 'igual', 'si', 'sinCita', 'off', true],
  ['deduce', 'sin', 'igual', 'si', 'si', 'si', true],
  ['noDeduce', 'sin', 'igual', 'si', 'si', 'no', true],
  ['sinNorma', 'sin', 'igual', 'si', 'si', 'off', false],
  ['invalida', 'sin', 'igual', 'invalida', 'si', 'off', true],
] as const;

type Materia = typeof materias[number];
type Perfil = typeof perfiles[number];
type Canal = 'eval' | 'chat';
interface Fila {
  canal: Canal;
  perfil: Perfil[0];
  tema: Materia[0];
  nombre: typeof nombres[number];
  traza: string;
  reformulacion: Perfil[2] | 'sin_verificador';
  veredicto: 'ausente' | 'invalida' | 'rechaza' | 'no_literal' | 'acepta';
  efecto: MotivoAbstencion | 'si' | 'no' | 'regla' | 'otro';
  citas: number;
  p0: string[];
  aprobado: boolean;
  nombra: boolean;
}

function preparar(canal: Canal, [perfil, modo, plan, v, r, i, hay]: Perfil,
  [tema, dato, accion, hecho, text]: Materia, nombre: Fila['nombre']) {
  const fecha = parseIsoDate('2026-03-01');
  const base = parseIsoDate('2021-01-01');
  const id = 'FICT-' + tema;
  const norma: NormaMeta = {
    source: 'boe', id, titulo: 'Regla ficticia de ' + tema, rango: 'Ley', ambito: 'Estatal',
    fechaVigencia: base, vigenciaAgotada: false, fechaDerogacion: null, anulada: false,
    fechaActualizacion: base, url: 'https://example.invalid/n', urlEli: null,
  };
  const version = { idNorma: id, fechaVigencia: base, fechaPublicacion: base, text };
  const block: Block = { source: 'boe', normaId: id, blockId: 'a1', titulo: 'Artículo 1. ' + tema, versions: [version] };
  const evidencia: Evidence[] = [{ ref: 'E1', norma, block, version, refDate: fecha }];
  const fuente: SourceConnector = {
    source: 'boe', search: async () => hay ? [norma] : [], getMetadata: async () => norma,
    getIndex: async () => [block], getBlock: async () => block, getFullText: async () => [block],
  };

  const sin = `¿Puede ${nombre} ${accion}?`;
  const con = `${nombre} ${hecho}. ${sin}`;
  const negado = `${nombre} no ${hecho}. ${sin}`;
  const general = `${nombre} pregunta qué condición establece la norma para ${accion}.`;
  const pregunta = { sin, con, negado, general }[modo];
  const autonoma = { igual: pregunta, inventa: con, omite: sin }[plan];
  const regla = `«${text}» [E1]`;
  const si = `${nombre} puede ${accion} porque ${regla}`;
  const no = `${nombre} no puede ${accion} porque ${regla}`;
  const oro = { sin: '', con: si, negado: no, general: regla }[modo];
  const espera = modo === 'sin';
  // La conclusión opuesta con cita válida se ensaya aparte. No es el control corrupto.
  const corrupta = espera ? regla : '';
  const entrada = {
    id: [perfil, nombre, tema].join('-'), version_esquema: '1.0', tipo: espera ? 'SIN_RESPUESTA' : 'LITERAL',
    pregunta, fecha_referencia: fecha, respuesta_oro: { texto: oro, abstencion_esperada: espera },
    borrador_oro: oro, respuesta_corrupta: corrupta, terminos_clave: espera ? [] : [tema],
    citas_esperadas: espera ? [] : [{ norma_id: id, articulo: '1', version_fecha_vigencia: base, fragmento_literal: text }],
  };
  const caso = CaseSchema.parse(entrada);
  assert.deepEqual(caso, entrada);
  const control = (texto: string) => answerFromDraft(texto, evidencia, 0.3);
  assert(validateCase(caso, control(oro), control(corrupta)).valid);

  const borrador = { si, no, regla, sinCita: 'Sí, puede.' }[r];
  const guion = { tema, dato, text, fecha, autonoma, v, borrador, i };
  return { clave: { canal, perfil, tema, nombre }, caso, guion, fuente, hay, evidencia, con, sin, si, no, regla };
}
type Ensayo = ReturnType<typeof preparar>;

function simular({ tema, dato, text, fecha, autonoma, v, borrador, i }: Ensayo['guion']): LlmProvider {
  return { async complete({ system }) {
    switch (system) {
      case PLANNER_SYSTEM:
        return JSON.stringify({ standaloneQuestion: autonoma, ambito: 'civil', refDate: fecha,
          normasCandidatas: [], searches: [{ source: 'boe', tituloWords: [tema], textoPhrases: [] }], keyTerms: [tema] });
      case VERIFIER_SYSTEM:
        if (v === 'invalida') return '{';
        return JSON.stringify({
          responde: v !== 'no', refs: v === 'no' ? [] : ['E1'], motivo: v === 'no' ? 'Falta confirmar ' + dato : 'Control',
          fragmento: v === 'otro' ? 'El documento distinto establece otra condición completamente ajena.' : v === 'no' ? '' : text,
        });
      case WRITER_SYSTEM: return borrador;
      case IMPLICACION_SYSTEM:
        return JSON.stringify({ frases: [{ indice: 0, deduce: i === 'si', motivo: 'Control' }] });
      default: throw new Error();
    }
  } };
}

async function chat(run: RunQuestion, question: string): Promise<FinalAnswer> {
  const cid = '00000000-0000-4000-8000-000000000001';
  const guardados: unknown[] = [];
  const progresos: unknown[] = [];
  const handle = createChatHandler({
    runQuestion: async (q, emit) => {
      return run(q, evento => {
        if (evento.type !== 'candidata' && evento.type !== 'evidencia') progresos.push(evento);
        emit(evento);
      });
    },
    conversations: {
      createConversation: async () => cid, getHistory: async () => [],
      appendMessage: async () => { throw new Error(); },
      appendExchange: async (...args) => { guardados.push(JSON.stringify(args)); },
    },
  });
  const res = await handle(new Request('https://example.invalid/chat', { method: 'POST', body: JSON.stringify({ question }) }));
  assert.equal(res.status, 200);
  const flujo = await res.text();
  assert(flujo.endsWith('\n\n'));
  const eventos = flujo.slice(0, -2).split('\n\n');
  assert(progresos.length > 0);
  const final = eventos.pop()!;
  assert(final.startsWith('event: final\ndata: '));
  const { conversationId, ...contenido } = JSON.parse(final.slice('event: final\ndata: '.length));
  assert.equal(conversationId, cid);
  assert.deepEqual(eventos, progresos.map(p => 'event: progress\ndata: ' + JSON.stringify(p)));
  const respuesta: FinalAnswer = contenido;
  const visible = respuesta.kind === 'answer' ? respuesta.text : respuesta.message;
  assert.deepEqual(guardados, [JSON.stringify([cid, question, visible, respuesta])]);
  return respuesta;
}

function clasificar(salida: string, evidencia: Evidence[]): Fila['veredicto'] {
  const b = parseVerificacion(salida);
  if (!b) return 'invalida';
  if (!b.responde) return 'rechaza';
  return evidencia.some(e => b.refs.includes(e.ref) && verifyQuote(b.fragmento, e.version.text).ok)
    ? 'acepta' : 'no_literal';
}

// Los borradores sintéticos tienen una frase. Se audita lo devuelto por R
// antes de que el limitador lo entregue al pipeline.
interface Redaccion {
  auditoria?: AuditResult;
  deduce?: boolean;
}

function observar({ guion, caso, evidencia, con, sin }: Ensayo) {
  const redaccion: Redaccion = {};
  let autonoma: string;
  const registro: Pick<Fila, 'traza' | 'reformulacion' | 'veredicto'> = {
    traza: '', reformulacion: 'sin_verificador', veredicto: 'ausente',
  };
  const testigo: LlmProvider & { proveedor: LlmProvider } = { proveedor: simular(guion), async complete(p) {
    const salida = await this.proveedor.complete(p);
    const contenido = p.messages[0]!.content;
    assert.equal(p.messages.length, 1);
    switch (p.system) {
      case PLANNER_SYSTEM:
        assert.equal(contenido, `Hoy es ${guion.fecha}.\n${caso.pregunta}`);
        autonoma = JSON.parse(salida).standaloneQuestion;
        assert.equal(typeof autonoma, 'string');
        registro.traza += 'P';
        break;
      case VERIFIER_SYSTEM:
        assert.deepEqual(JSON.parse(contenido), {
          pregunta: caso.pregunta,
          turnosUsuario: (caso.historial ?? []).slice(-6).filter(t => t.role === 'user').map(t => t.content),
          evidencia: evidencia.map(({ ref, norma, block, version }) => ({
            ref, norma: norma.titulo, bloque: block.titulo, vigenteDesde: version.fechaVigencia,
            url: norma.url, texto: version.text,
          })),
        });
        assert([caso.pregunta, con, sin].includes(autonoma));
        registro.traza += 'V';
        registro.reformulacion = autonoma === caso.pregunta ? 'igual' : autonoma === con ? 'inventa' : 'omite';
        registro.veredicto = clasificar(salida, evidencia);
        break;
      case WRITER_SYSTEM: {
        const id = contenido.match(/^<evidencia id="([^"]+)">/u)![1]!;
        assert.equal(contenido, writerUserMessage(autonoma, evidencia, id));
        registro.traza += 'R';
        redaccion.auditoria = auditDraft(salida, evidencia, { failedRatioThreshold: 0.3 });
        break;
      }
      case IMPLICACION_SYSTEM: {
        registro.traza += 'I';
        assert(redaccion.auditoria);
        assert.equal(redaccion.auditoria.abstain, false);
        const texto = redaccion.auditoria.finalText;
        assert.deepEqual(JSON.parse(contenido), {
          pregunta: autonoma, frases: [{ indice: 0, texto, citas: vincularCitas(texto).grupos }],
        });
        redaccion.deduce = JSON.parse(salida).frases[0].deduce;
      }
    }
    return salida;
  } };
  return { registro, testigo, redaccion };
}

function comprobarRedaccion({ auditoria, deduce }: Redaccion, traza: string, a: FinalAnswer, implicacion: boolean) {
  assert(auditoria);
  const requiereI = implicacion && !auditoria.abstain;
  assert.equal(traza, requiereI ? 'PEVRAI' : 'PEVRA');
  if (auditoria.abstain || (requiereI && !deduce)) {
    assert.equal(a.kind, 'abstention');
    assert.equal(a.reason, 'auditoria');
  } else {
    assert.equal(a.kind, 'answer');
    assert.equal(a.text, auditoria.finalText);
    assert.deepEqual(a.audit, auditoria);
  }
}

function comprobarCorte({ registro, redaccion }: ReturnType<typeof observar>, a: FinalAnswer,
  hay: boolean, implicacion: boolean, canal: Canal) {
  const { veredicto, traza } = registro;
  if (hay && veredicto === 'acepta') return comprobarRedaccion(redaccion, traza, a, implicacion);
  assert.equal(traza, hay ? 'PEV' : 'P');
  assert.equal(a.kind, 'abstention');
  if (veredicto === 'invalida') {
    assert.equal(a.reason, 'llm_no_disponible');
    assert.equal(a.causaTecnica?.sitio, canal === 'eval' ? 'verificador_invalido' : undefined);
  } else {
    assert.equal(a.reason, 'sin_evidencia');
  }
}

function sentido(a: FinalAnswer, e: Ensayo): Fila['efecto'] {
  return a.kind === 'abstention' ? a.reason
    : a.text === e.si ? 'si' : a.text === e.no ? 'no' : a.text === e.regla ? 'regla' : 'otro';
}

async function ejecutar(e: Ensayo): Promise<Fila> {
  const { clave, caso, guion, fuente, hay } = e;
  const observacion = observar(e);
  const { registro, testigo, redaccion } = observacion;
  const limitar = clave.canal === 'eval' ? limitarModeloEval : limitarEntradaChat;
  const implicacion = guion.i !== 'off';
  const run = createRunQuestion({
    llm: limitar(testigo, 'fixture', async () => 1), connectors: [fuente], today: () => guion.fecha,
    maxEvidence: 8, failedRatioThreshold: 0.3, verificador: true, implicacion,
  });
  const recorrido: RunQuestion = (q, emit) => {
    assert.deepEqual(q, { question: caso.pregunta, history: [] });
    return run(q, evento => {
      if (evento.type === 'evidencia') {
        assert.equal(evento.normaId, e.evidencia[0]!.norma.id);
        assert.equal(evento.huellaPasaje, createHash('sha256').update(guion.text).digest('hex'));
        registro.traza += 'E';
      }
      if (evento.type === 'auditing') {
        assert(redaccion.auditoria);
        assert.equal(evento.sentences, redaccion.auditoria.sentences.length);
        registro.traza += 'A';
      }
      emit(evento);
    });
  };
  const a = clave.canal === 'eval'
    ? await recorrido({ question: caso.pregunta, history: [] }, () => {})
    : await chat(recorrido, caso.pregunta);

  comprobarCorte(observacion, a, hay, implicacion, clave.canal);
  const z = judge(caso, a);
  assert.equal(z.citasCorrectas, z.citasEmitidas);
  const nombra = a.kind === 'abstention' && a.message.includes(guion.dato);
  return { ...clave, ...registro, efecto: sentido(a, e), citas: z.citasCorrectas, p0: z.p0, aprobado: z.aprobado, nombra };
}

export async function diagnosticarHechosSinteticos(): Promise<readonly Fila[]> {
  try {
    const ensayos = (['eval', 'chat'] as const).flatMap(canal =>
      perfiles.flatMap(p => materias.flatMap(m => nombres.map(n => preparar(canal, p, m, n)))));
    assert.equal(ensayos.length, 136);
    assert.equal(new Set(ensayos.map(e => JSON.stringify(e.clave))).size, 136);
    const resultados = await Promise.allSettled(ensayos.map(ejecutar));
    return resultados.map(r => {
      assert(r.status === 'fulfilled');
      return r.value;
    });
  } catch {
    throw new Error('Ensayo sintético incompleto');
  }
}
