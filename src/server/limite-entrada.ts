// NUEVO-PORQUE: limita cada entrada del chat antes de que el proveedor reserve gasto.
import * as tipos from 'node:util/types';
import { LlmUnavailableError, type LlmProvider } from '../llm/provider';
import { PLANNER_SYSTEM } from '../pipeline/prompts';

export type PeticionChat = Parameters<LlmProvider['complete']>[0];
export type ContarEntradaChat = (modelo: string, peticion: PeticionChat) => Promise<number>;

const limite = 95_000;

function falloContador(clase: string, entradaEstimada?: number) {
  return new LlmUnavailableError('No se pudieron contar los tokens de entrada', {
    sitio: 'contador_tokens', clase, estadoHttp: null, limite,
    ...(entradaEstimada === undefined ? {} : { entradaEstimada }),
  });
}

// Las marcas internas sobreviven a setPrototypeOf. Solo usamos predicados
// intrínsecos que no consultan propiedades ni métodos del valor recibido.
const marcasInternas = [
  tipos.isMap, tipos.isSet, tipos.isWeakMap, tipos.isWeakSet, tipos.isDate,
  tipos.isMapIterator, tipos.isSetIterator, tipos.isGeneratorObject, tipos.isPromise,
  tipos.isRegExp, tipos.isNativeError, tipos.isBoxedPrimitive, tipos.isAnyArrayBuffer,
  tipos.isArrayBufferView, tipos.isArgumentsObject, tipos.isModuleNamespaceObject, tipos.isExternal,
  (JSON as JSON & { isRawJSON(valor: unknown): boolean }).isRawJSON,
];

type Descriptores = Record<string, PropertyDescriptor>;

function datos(objeto: object): Descriptores {
  if (tipos.isProxy(objeto) || typeof objeto !== 'object' || objeto === null) throw new TypeError();
  if (marcasInternas.some(esEspecial => esEspecial(objeto))) throw new TypeError();
  const proto = Object.getPrototypeOf(objeto);
  const lista = Array.isArray(objeto);
  if (lista ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) throw new TypeError();

  const propios: Descriptores = Object.getOwnPropertyDescriptors(objeto);
  comprobarPropiedades(propios, lista);
  if ('toJSON' in objeto && !Object.hasOwn(propios, 'toJSON')) throw new TypeError();
  return propios;
}

function comprobarPropiedades(propios: Record<string, PropertyDescriptor>, lista: boolean) {
  let indice = 0;
  for (const clave of Reflect.ownKeys(propios)) {
    if (typeof clave !== 'string') throw new TypeError();
    const descriptor = propios[clave]!;
    if (!Object.hasOwn(descriptor, 'value')) throw new TypeError();
    if (lista && clave === 'length') {
      if (descriptor.value !== indice) throw new TypeError();
      continue;
    }
    if (!descriptor.enumerable || (lista && clave !== String(indice++))) throw new TypeError();
  }
}

function esPlanificador(peticion: PeticionChat, propios: Descriptores) {
  if (Array.isArray(peticion)) throw new TypeError();
  for (const campo of ['system', 'messages', 'maxTokens']) {
    if (!Object.hasOwn(propios, campo)) throw new TypeError();
  }
  for (const campo of ['effort', 'jsonSchema', 'advisor']) {
    if (campo in peticion && !Object.hasOwn(propios, campo)) throw new TypeError();
  }
  return propios.system!.value === PLANNER_SYSTEM;
}

// null marca la ruta activa. Una copia terminada se reutiliza solo dentro
// del mismo grafo, para conservar los alias sin compartir datos entre consumidores.
type Copias = Map<object, object | null>;

function copiarValor(valor: unknown, copias: Copias): unknown {
  if (valor === null || typeof valor === 'string' || typeof valor === 'boolean' || Number.isFinite(valor)) return valor;
  if (typeof valor !== 'object') throw new TypeError();
  const anterior = copias.get(valor);
  if (anterior === null) throw new TypeError();
  if (anterior) return anterior;
  return copiar(valor, datos(valor), copias);
}

function copiar(objeto: object, propios: Descriptores, copias: Copias): object {
  copias.set(objeto, null);
  const lista = Array.isArray(objeto);
  const copia: object = lista ? [] : Object.create(Object.getPrototypeOf(objeto));
  for (const [clave, descriptor] of Object.entries(propios)) {
    if (lista && clave === 'length') continue;
    Object.defineProperty(copia, clave, {
      value: copiarValor(descriptor.value, copias), enumerable: true, writable: true, configurable: true,
    });
  }
  copias.set(objeto, copia);
  return copia;
}

function prepararEntrada(peticion: PeticionChat, modelo: string) {
  try {
    const propios = datos(peticion);
    if (esPlanificador(peticion, propios)) return;
    const propia = copiar(peticion, propios, new Map()) as PeticionChat;
    // Misma cota en bytes y margen del proveedor que en eval/run.ts.
    const entradaEstimada = Buffer.byteLength(JSON.stringify(propia)) + Buffer.byteLength(JSON.stringify(modelo)) + 1024;
    const paraContar = entradaEstimada > limite ? copiarValor(propia, new Map()) as PeticionChat : undefined;
    return { propia, entradaEstimada, paraContar };
  } catch {
    throw falloContador('instantanea_invalida');
  }
}

async function comprobarRecuento(
  contar: ContarEntradaChat | undefined, modelo: string, copia: PeticionChat, entradaEstimada: number,
) {
  if (!contar) throw falloContador('no_disponible', entradaEstimada);
  let tokensEntrada: number;
  try {
    tokensEntrada = await contar(modelo, copia);
  } catch {
    throw falloContador('fallo_contador', entradaEstimada);
  }
  if (!Number.isSafeInteger(tokensEntrada) || tokensEntrada < 0) {
    throw falloContador('recuento_invalido', entradaEstimada);
  }
  if (tokensEntrada > limite) {
    throw new LlmUnavailableError('La entrada supera el límite de la consulta', {
      sitio: 'cota_entrada', clase: 'tokens_contados', estadoHttp: null, entradaEstimada, limite, tokensEntrada,
    });
  }
}

export function limitarEntradaChat(llm: LlmProvider, modelo: string, contar?: ContarEntradaChat): LlmProvider {
  return {
    async complete(peticion) {
      const entrada = prepararEntrada(peticion, modelo);
      if (!entrada) return llm.complete(peticion);
      const { propia, entradaEstimada, paraContar } = entrada;
      if (paraContar) await comprobarRecuento(contar, modelo, paraContar, entradaEstimada);
      return llm.complete(propia);
    },
  };
}
