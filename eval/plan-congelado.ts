// NUEVO-PORQUE: congelar el transporte de P entre brazos sin sacar respuestas del intento.
import { createHash } from 'node:crypto';
import { isDeepStrictEqual, types } from 'node:util';
import { z } from 'zod';
import { LlmUnavailableError, type LlmProvider } from '../src/llm/provider';
import { PLAN_JSON_SCHEMA } from '../src/pipeline/plan';
import { PLANNER_SYSTEM } from '../src/pipeline/prompts';
import { ErrorOrdenArticulo, type RunQuestion } from '../src/pipeline/run';
import { exigir, huella, huellaJson, id } from './articulo';
import { comprobarParArticulo, crearBrazoArticulo, type TrazaArticulo } from './par-articulo';
import { limitarModeloEval } from './run';

const positivo = z.int().positive();
const clavePlan = z.strictObject({
  huellaBateria: huella, replica: positivo, posicion: positivo, intento: positivo, id,
  modelo: z.literal('claude-haiku-5-5'), etapa: z.literal('busqueda'), fecha: z.iso.date(),
});
type Clave = z.infer<typeof clavePlan>;
type Pregunta = Parameters<RunQuestion>[0];
type Brazo = TrazaArticulo['brazo'];
type Args = Parameters<typeof crearBrazoArticulo>;
type Peticion = Parameters<LlmProvider['complete']>[0];
export type EntradaPlan = Pregunta & { clave: Clave };
export type ContadoresPorBrazo = Readonly<Record<Brazo, Parameters<typeof limitarModeloEval>[2]>>;
type Ordinal = { ordinal: number; huellaPeticion: string; huellaRespuesta: string };
type Par = {
  posicion: number; huellaIdentidad: string; huellaEntrada: string; huellaPlan: string | null;
  control: TrazaArticulo['fin']; articulo: TrazaArticulo['fin']; ordinales: Ordinal[];
};
export type ResumenPlanes = { valido: boolean; pares: Par[]; incidencias: ('incompleta' | 'fallo')[] };
type Registro = {
  clave: Clave; pregunta: Pregunta; crudas: string[]; ordinales: Ordinal[];
  reservado?: Brazo; control?: TrazaArticulo; par?: Par;
};

// Zod añade metadatos ejecutables no enumerables. Solo se omiten en el objeto original.
const standard = Object.getOwnPropertyDescriptor(PLAN_JSON_SCHEMA, '~standard');
function validarCampo(x: object, k: PropertyKey) {
  const d = Object.getOwnPropertyDescriptor(x,k)!;
  if (x === PLAN_JSON_SCHEMA && k === '~standard') {
    exigir(d.value === standard?.value && isDeepStrictEqual(d,standard));
    return;
  }
  exigir(typeof k === 'string' && d.enumerable && 'value' in d);
  validarDatos(d.value);
}

function validarDatos(x: unknown): void {
  if (typeof x === 'string' || typeof x === 'boolean' || Number.isFinite(x) || x === null) return;
  exigir(typeof x === 'object' && !types.isProxy(x));
  const lista = Array.isArray(x);
  exigir(Object.getPrototypeOf(x) === (lista ? Array.prototype : Object.prototype));
  for (const k of Reflect.ownKeys(x)) {
    if (lista && k === 'length') continue;
    validarCampo(x,k);
  }
}

function copia<T>(valor: T): T {
  validarDatos(valor);
  return structuredClone(valor);
}
const esquema = copia(PLAN_JSON_SCHEMA);

function registros(entradas: readonly EntradaPlan[]): Registro[] {
  try {
    const datos = z.array(z.strictObject({
      clave: clavePlan, question: z.string(),
      history: z.array(z.strictObject({ role: z.enum(['user','assistant']), content: z.string() })),
    })).nonempty().parse(copia(entradas));
    const primera = datos[0]!.clave;
    const ids = new Set<string>();
    let anterior = 0;
    return datos.map(({ clave, question, history }) => {
      exigir(clave.replica === primera.replica && clave.huellaBateria === primera.huellaBateria);
      exigir(!ids.has(clave.id) && clave.posicion > anterior);
      anterior = clave.posicion;
      ids.add(clave.id);
      return { clave, pregunta: { question, history }, crudas: [], ordinales: [] };
    });
  } catch {
    throw new ErrorOrdenArticulo();
  }
}

function peticionPlan({ pregunta, clave }: Registro): Peticion {
  const messages = pregunta.history.slice(-6).map(({ role, content }) => ({ role, content: content.slice(0,2000) }));
  messages.push({ role: 'user', content: `Hoy es ${clave.fecha}.\n${pregunta.question}` });
  return { system: PLANNER_SYSTEM, messages, maxTokens: 2000, effort: 'low', jsonSchema: esquema };
}

function transporte(r: Registro, brazo: Brazo, proveedor: LlmProvider, contar: ContadoresPorBrazo[Brazo],
  vigente: () => void, fallar: () => never) {
  const esperada = peticionPlan(r);
  let consumidos = 0;
  let rechazo: 'etapa_busqueda' | 'contador_tokens' | undefined;
  let estado: 'libre' | 'autorizado' | 'esperando' | 'fin' = 'libre';
  // Un permiso por llamada de makePlan. Solo el proveedor bajo el limitador lo consume.
  const interno: LlmProvider = { async complete(p) {
    try {
      vigente();
      exigir(estado === 'autorizado');
      estado = 'esperando';
      const solicitud = copia(p);
      exigir(isDeepStrictEqual(solicitud, esperada));
      const huellaPeticion = huellaJson(solicitud);
      const i = consumidos++;
      if (brazo === 'control') {
        const raw = await proveedor.complete(solicitud);
        vigente();
        exigir(typeof raw === 'string' && raw.isWellFormed());
        r.crudas.push(raw);
        r.ordinales.push({ ordinal: i+1, huellaPeticion, huellaRespuesta: createHash('sha256').update(raw).digest('hex') });
      }
      exigir(r.ordinales[i]?.huellaPeticion === huellaPeticion);
      return r.crudas[i]!;
    } catch {
      return fallar();
    }
  } };
  const limitado = limitarModeloEval(interno, r.clave.modelo, async p => {
    try { return await contar(p); } catch { throw new Error(); }
  }, 'busqueda');
  const llm: LlmProvider = { async complete(p) {
    try {
      vigente();
      exigir(estado === 'libre');
      const solicitud = copia(p);
      if (solicitud.system !== PLANNER_SYSTEM) {
        exigir(consumidos > 0);
        estado = 'fin';
          // Solo este transporte puede acreditar el rechazo. El pipeline recibe el error original.
          return limitado.complete(solicitud).catch((error: unknown) => {
            if (error instanceof LlmUnavailableError && error.causa) {
              const sitio: string = error.causa.sitio;
              if (sitio === 'etapa_busqueda' && error.causa.clase === 'etapa_parcial') rechazo = sitio;
              if (sitio === 'contador_tokens') rechazo = sitio;
            }
            throw error;
          });
      }
      const i = consumidos;
      exigir(i < 2 && isDeepStrictEqual(solicitud, esperada));
      estado = 'autorizado';
      const raw = await limitado.complete(solicitud);
      vigente();
      exigir(consumidos === i+1 && raw === r.crudas[i]);
      estado = 'libre';
      return raw;
    } catch {
      return fallar();
    }
  } };
  function finalizar() {
    exigir(estado === 'libre' || estado === 'fin');
    estado = 'fin';
    exigir(consumidos > 0 && consumidos === r.ordinales.length);
  }
  return { llm, finalizar, get rechazo() { return rechazo; } };
}

export function crearPlanesReplica(entradas: readonly EntradaPlan[], contarTokens: ContadoresPorBrazo) {
  const lista = registros(entradas);
  let fase: Brazo | 'fallo' | 'cerrada' = 'control';
  let cierre: ResumenPlanes | undefined;

  function liberar() {
    for (const r of lista) r.crudas.length = 0;
  }
  function invalidar() {
    fase = 'fallo';
    liberar();
  }
  function fallar(): never {
    invalidar();
    throw new ErrorOrdenArticulo();
  }

  function reservar(k: Clave, nombre: Brazo, q: Pregunta) {
    exigir(nombre === 'control' || nombre === 'articulo');
    const r = lista.find(x => x.clave.posicion === k.posicion);
    exigir(r && fase === nombre && r.reservado !== nombre && isDeepStrictEqual(r.clave,k));
    exigir(isDeepStrictEqual(r.pregunta,copia(q)));
    r.reservado = nombre;
    return r;
  }

  function brazo(pool: Args[0], deps: Args[1], nombre: Brazo, clave: Clave, guardar: Args[3]): RunQuestion {
    let k: Clave;
    try { k = copia(clave); } catch { return fallar(); }
    return async (q,emitir) => {
      try {
        const r = reservar(k,nombre,q);
        const vigente = () => exigir(fase === nombre && r.reservado === nombre);
        const base = { ...deps };
        const hoy = base.today();
        exigir(hoy === k.fecha && (!base.llmRedactor || base.verificador));
        const t = transporte(r,nombre,base.llm,contarTokens[nombre],vigente,fallar);
        const recibidas: TrazaArticulo[] = [];
        const ejecutar = crearBrazoArticulo(pool, { ...base, llm: t.llm, today: () => hoy }, nombre, async traza => {
          vigente();
          t.finalizar();
          exigir(!recibidas.length);
          if (traza.fin === 'busqueda' && t.rechazo !== 'etapa_busqueda') fallar();
          if (traza.fin === 'invalida') invalidar();
          recibidas.push(structuredClone(traza));
          await guardar(traza);
        }, 'busqueda');
        const respuesta = await ejecutar(structuredClone(r.pregunta),emitir);
        const traza = recibidas[0];
        exigir(traza);
        if (traza.fin === 'invalida') {
          exigir(t.rechazo === 'contador_tokens' && respuesta.kind !== 'answer' && respuesta.causaTecnica?.sitio === 'contador_tokens');
          return respuesta;
        }
        vigente();
        if (nombre === 'control') r.control = traza;
        else {
          const control = r.control!;
          comprobarParArticulo(control, traza);
          r.par = {
            posicion: k.posicion, huellaIdentidad: huellaJson(r.clave), huellaEntrada: control.huellaEntrada,
            huellaPlan: control.huellaPlan, control: control.fin, articulo: traza.fin, ordinales: r.ordinales,
          };
          r.crudas.length = 0;
        }
        return respuesta;
      } catch {
        return fallar();
      }
    };
  }

  function cerrarControl() {
    if (fase !== 'control' || lista.some(r => !r.control)) fallar();
    fase = 'articulo';
  }
  function cerrar(): ResumenPlanes {
    if (!cierre) {
      const pares = lista.flatMap(r => r.par ? [r.par] : []);
      const valido = fase === 'articulo' && pares.length === lista.length;
      cierre = { valido, pares, incidencias: valido ? [] : [fase === 'fallo' ? 'fallo' : 'incompleta'] };
      fase = 'cerrada';
      liberar();
    }
    return structuredClone(cierre);
  }
  return { brazo, cerrarControl, cerrar };
}
