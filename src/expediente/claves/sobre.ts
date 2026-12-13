import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export type Expediente = Readonly<{ despacho: string; expediente: string }>;
export type TipoClave = 'contenido' | 'equivalencias';
type Contexto = Expediente & { readonly tipo: TipoClave };
type Objeto = Contexto & { readonly objeto: string };
export type Maestra = Readonly<{ id: string; clave: Buffer }>;
export type Envuelta = Readonly<{ idMaestra: string; sobre: Buffer }>;

const VERSION = 1;
const FIN_IV = 1 + 12;
const INICIO_DATOS = FIN_IV + 16;

// La tupla distingue los límites de los campos y separa objetos de envolturas.
function aad(ctx: Contexto, uso: 'objeto' | 'clave', id: string): Buffer {
  return Buffer.from(JSON.stringify([VERSION, ctx.despacho, ctx.expediente, ctx.tipo, uso, id]));
}

function sellar(clave: Buffer, asociado: Buffer, datos: Buffer): Buffer {
  const iv = randomBytes(12);
  const cifra = createCipheriv('aes-256-gcm', clave, iv);
  cifra.setAAD(asociado);
  const carga = cifra.update(datos);
  const fin = cifra.final();
  return Buffer.concat([Buffer.from([VERSION]), iv, cifra.getAuthTag(), carga, fin]);
}

function abrir(clave: Buffer, asociado: Buffer, sobre: Buffer): Buffer {
  if (sobre.length < INICIO_DATOS || sobre[0] !== VERSION) throw new Error('Sobre inválido');
  const lector = createDecipheriv('aes-256-gcm', clave, sobre.subarray(1, FIN_IV), { authTagLength: 16 });
  lector.setAAD(asociado);
  lector.setAuthTag(sobre.subarray(FIN_IV, INICIO_DATOS));
  return Buffer.concat([lector.update(sobre.subarray(INICIO_DATOS)), lector.final()]);
}

export function cifrar(clave: Buffer, ctx: Objeto, datos: Buffer): Buffer {
  return sellar(clave, aad(ctx, 'objeto', ctx.objeto), datos);
}

export function descifrar(clave: Buffer, ctx: Objeto, sobre: Buffer): Buffer {
  return abrir(clave, aad(ctx, 'objeto', ctx.objeto), sobre);
}

export function envolver(maestra: Maestra, ctx: Contexto, clave: Buffer): Envuelta {
  if (clave.length !== 32) throw new Error('Longitud de clave inválida');
  return { idMaestra: maestra.id, sobre: sellar(maestra.clave, aad(ctx, 'clave', maestra.id), clave) };
}

export function desenvolver(maestra: Maestra, ctx: Contexto, envuelta: Envuelta): Buffer {
  if (maestra.id !== envuelta.idMaestra) throw new Error('Maestra distinta');
  return abrir(maestra.clave, aad(ctx, 'clave', maestra.id), envuelta.sobre);
}
