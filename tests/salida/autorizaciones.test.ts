// NUEVO-PORQUE: comprobar el uso único y la conservación de las marcas para conciliar.
import { expect, test, vi } from 'vitest';
import { RegistroAutorizacionesEnMemoria } from '../../src/salida/autorizaciones';
import type { MarcaPeticion } from '../../src/salida/conciliacion';

const marca: MarcaPeticion = {
  id: '2fe610dd-8259-423a-ba9f-450f9b4844ce', destino: 'openai', sha256: 'a'.repeat(64), bytes: 0,
};
const otra = { ...marca, id: '3bba5652-406f-47ff-897c-426af3d4c589', destino: 'anthropic', bytes: 9 } as const;

test('solo admite la forma exacta, en minúsculas y sin metadatos de cliente', async () => {
  const registro = new RegistroAutorizacionesEnMemoria(() => true);
  for (const cambio of [
    { id: 'sin-uuid' }, { id: marca.id.toUpperCase() }, { destino: 'otro' },
    { sha256: 'g'.repeat(64) }, { sha256: 'abc' }, { sha256: marca.sha256.toUpperCase() },
    { bytes: undefined }, { bytes: -1 }, { bytes: 0.5 }, { bytes: '1' }, { bytes: 2 ** 53 },
    { contenido: 'privado' }, { url: 'ruta' }, { cabeceras: {} },
  ]) {
    await expect(registro.autorizar({ ...marca, ...cambio } as MarcaPeticion)).rejects.toThrow(/^Marca inválida$/);
    expect(await registro.instantanea()).toEqual([]);
  }
});

test('exige vigencia estricta al autorizar y no reserva el id de una marca rechazada', async () => {
  const vigente = vi.fn(() => true);
  const registro = new RegistroAutorizacionesEnMemoria(vigente);
  for (const respuesta of [false, 1, Promise.resolve(true)]) {
    vigente.mockReturnValueOnce(respuesta as boolean);
    await expect(registro.autorizar(marca)).rejects.toThrow(/^Autorización denegada$/);
    expect(await registro.instantanea()).toEqual([]);
  }
  await registro.autorizar(marca);
  expect(vigente).toHaveBeenLastCalledWith(marca.id);
  expect(await registro.instantanea()).toEqual([{ marca, consumida: false }]);
});

test('entrega una sola vez en paralelo y nunca recicla un UUID', async () => {
  const registro = new RegistroAutorizacionesEnMemoria(() => true);
  expect(await registro.consumir(marca.id)).toBeNull();
  await registro.autorizar(marca);
  const duplicada = { ...otra, id: marca.id };
  await expect(registro.autorizar(duplicada)).rejects.toThrow();
  const consumir = () => registro.consumir(marca.id);
  expect(await Promise.all([consumir(), consumir()])).toEqual([marca, null]);
  await expect(registro.autorizar(duplicada)).rejects.toThrow();
  expect(await consumir()).toBeNull();
  expect(await registro.instantanea()).toEqual([{ marca, consumida: true }]);
});

test('ni siquiera una consulta de vigencia reentrante puede entregar dos veces la marca', async () => {
  const vigente = vi.fn(() => true);
  const registro = new RegistroAutorizacionesEnMemoria(vigente);
  await registro.autorizar(marca);
  let segundo: Promise<MarcaPeticion | null> | undefined;
  vigente.mockImplementationOnce(() => {
    segundo = registro.consumir(marca.id);
    return true;
  });
  expect(await registro.consumir(marca.id)).toEqual(marca);
  expect(await segundo).toBeNull();
});

test('las copias son inmutables y solo se serializan marcas y estado de consumo', async () => {
  const registro = new RegistroAutorizacionesEnMemoria(() => true);
  const original = { ...marca };
  await registro.autorizar(original);
  original.bytes++;
  const antes = await registro.instantanea();
  await registro.autorizar(otra);
  const entregada = await registro.consumir(marca.id);
  const despues = await registro.instantanea();
  expect(entregada).toEqual(marca);
  expect(Object.isFrozen(entregada)).toBe(true);
  expect(antes).toEqual([{ marca, consumida: false }]);
  expect(despues).toEqual([{ marca, consumida: true }, { marca: otra, consumida: false }]);
  for (const copia of [antes, despues]) {
    expect(Object.isFrozen(copia)).toBe(true);
    for (const entrada of copia) {
      expect(Object.isFrozen(entrada)).toBe(true);
      expect(Object.isFrozen(entrada.marca)).toBe(true);
    }
    expect(JSON.stringify(copia)).not.toMatch(/contenido|texto|url|cabeceras|headers/i);
  }
});

test.each(['revocada', 'excepción', 'no booleana'])('consumo denegado por vigencia %s', async motivo => {
  const vigente = vi.fn(() => true);
  const registro = new RegistroAutorizacionesEnMemoria(vigente);
  await registro.autorizar(marca);
  await registro.autorizar(otra);
  const antes = await registro.instantanea();
  vigente.mockImplementationOnce(() => {
    if (motivo === 'excepción') throw new Error();
    return motivo === 'revocada' ? false : 1 as unknown as boolean;
  });
  expect(await registro.consumir(marca.id)).toBeNull();
  expect(vigente).toHaveBeenLastCalledWith(marca.id);
  expect(await registro.instantanea()).toEqual(antes);
  await expect(registro.autorizar(marca)).rejects.toThrow();
  expect(await registro.consumir(marca.id)).toBeNull();
  expect(await registro.instantanea()).toEqual(antes);
  expect(await registro.consumir(otra.id)).toEqual(otra);
});
