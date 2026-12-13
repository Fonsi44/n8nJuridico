import { expect, expectTypeOf, test, vi } from 'vitest';
import { Aprobaciones } from '../../src/expediente/dominio/aprobacion';
import { compuesta, sha256 } from '../../src/expediente/dominio/huellas';
import type { ContenidoAprobado } from '../../src/salida/contenido-aprobado';
import { crearPuerta } from '../../src/salida/puerta';
import { RegistroEnMemoria } from '../../src/salida/registro';

const texto = 'Seudónimo 📝';
const huellas = { pasaje: sha256(texto), diccionario: sha256('d'), politica: sha256('p'),
  detectores: sha256('v'), ocr: sha256('o') };
function preparar() {
  const a = new Aprobaciones(['doc'], new Map([['id', { ...huellas, texto }]]));
  a.aprobar('id', texto, compuesta(huellas));
  const registro = new RegistroEnMemoria();
  const enviar = vi.fn(async () => 0.02);
  const puerta = crearPuerta(enviar, registro, a.vigente);
  return { a, registro, enviar, puerta, c: a.emitir('id') };
}

test('la marca exige identidad real aunque el comprobador diga que sí', async () => {
  const { enviar, registro, c } = preparar();
  const puerta = crearPuerta(enviar, registro, () => true);
  expectTypeOf<string>().not.toMatchTypeOf<Parameters<typeof puerta>[0]>();
  const { id, huellas, texto } = c;
  expectTypeOf({ id, huellas, texto }).not.toMatchTypeOf<ContenidoAprobado>();
  for (const falso of [texto, { ...c }, Object.create(c)]) {
    await expect(puerta(falso as ContenidoAprobado, 'openai')).rejects.toThrow('Contenido no aprobado');
  }
  expect(enviar).not.toHaveBeenCalled();
  expect(registro.entradas).toEqual([]);
});

test('comprueba la vigencia justo antes de llamar al puerto', async () => {
  const { a, enviar, registro, c, puerta } = preparar();
  a.actualizar(['doc', 'nuevo'], new Map([['id', huellas]]));
  await expect(puerta(c, 'openai')).rejects.toThrow('Contenido no aprobado');
  expect(enviar).not.toHaveBeenCalled();
  expect(registro.entradas).toEqual([]);
});

test('solo registra metadatos, mide UTF-8 y conserva el historial', async () => {
  const { c, puerta, enviar, registro } = preparar();
  const destinos = ['anthropic', 'openai'] as const;
  for (const destino of destinos) await puerta(c, destino);
  expect(enviar.mock.calls).toEqual(destinos.map(destino => [destino, texto]));
  expect(JSON.stringify(registro.entradas)).not.toContain(texto);
  expect(registro.entradas).toEqual(destinos.map(destino => ({
    destino, huellas, bytes: Buffer.byteLength(texto), coste: 0.02,
  })));
  expect(Object.isFrozen(registro.entradas[0])).toBe(true);
  expect(Object.isFrozen(registro.entradas)).toBe(true);
});

test('rechaza destino libre y coste ajeno al contrato sin registrar texto', async () => {
  const { c, puerta, enviar, registro } = preparar();
  await expect(puerta(c, texto as 'openai')).rejects.toThrow('Destino inválido');
  expect(enviar).not.toHaveBeenCalled();
  for (const coste of [texto as unknown as number, NaN, Infinity, -1]) {
    enviar.mockResolvedValueOnce(coste);
    await expect(puerta(c, 'openai')).rejects.toThrow('Coste inválido');
  }
  enviar.mockResolvedValueOnce(0);
  await puerta(c, 'openai');
  expect(registro.entradas).toHaveLength(1);
  expect(registro.entradas[0]?.coste).toBe(0);
});

test('un comprobador asíncrono inyectado por error no autoriza el envío', async () => {
  const { c, enviar, registro } = preparar();
  const puerta = crearPuerta(enviar, registro, (async () => false) as unknown as () => boolean);
  await expect(puerta(c, 'openai')).rejects.toThrow('Contenido no aprobado');
  expect(enviar).not.toHaveBeenCalled();
});

test('el registro en memoria descarta campos extra y no guarda referencias mutables', () => {
  const registro = new RegistroEnMemoria();
  const dato = { destino: 'openai' as const, coste: 1, bytes: 42, texto, huellas: { ...huellas, texto } };
  registro.registrar(dato);
  dato.huellas.ocr = sha256('otro OCR');
  expect(JSON.stringify(registro.entradas)).not.toContain(texto);
  expect(registro.entradas).toEqual([{ destino: 'openai', coste: 1, bytes: 42, huellas }]);
});
