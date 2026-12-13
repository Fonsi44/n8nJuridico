import { createHash } from 'node:crypto';

export type Huellas = Readonly<{
  pasaje: string;
  diccionario: string;
  politica: string;
  detectores: string;
  ocr: string;
}>;

export function sha256(texto: string): string {
  return createHash('sha256').update(texto).digest('hex');
}

export function huella(valor: unknown): string {
  if (typeof valor !== 'string' || !/^[a-f0-9]{64}$/.test(valor)) throw new Error('Huella inválida');
  return valor;
}

// Copia solo las cinco claves permitidas. Su orden fija la tupla canónica.
export function copiarHuellas(h: Huellas): Huellas {
  return Object.freeze({
    pasaje: huella(h.pasaje),
    diccionario: huella(h.diccionario),
    politica: huella(h.politica),
    detectores: huella(h.detectores),
    ocr: huella(h.ocr),
  });
}

export function compuesta(h: Huellas): string {
  return sha256(JSON.stringify(Object.values(copiarHuellas(h))));
}
