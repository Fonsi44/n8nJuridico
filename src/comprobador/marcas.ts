export type Marca =
  | { tipo: 'igual'; etiqueta: 'Sin cambios'; texto: string }
  | { tipo: 'suprimido'; etiqueta: 'Texto suprimido'; texto: string }
  | { tipo: 'añadido'; etiqueta: 'Texto añadido'; texto: string };

const limite = 1800;

function tokens(texto: string): string[] {
  return texto.match(/\s+|\S+/g) ?? [];
}

// En la capa d, el índice i cuenta supresiones. La diagonal x - y es 2i - d.
// Suprimir avanza x una posición, añadir lo deja intacto. A igual alcance gana la supresión.
function suprimir(previa: Int32Array, i: number): boolean {
  return i > 0 && (i === previa.length || previa[i - 1]! + 1 >= previa[i]!);
}

function sustitucion(marcas: Marca[], original: string, comparada: string) {
  if (original) marcas.push({ tipo: 'suprimido', etiqueta: 'Texto suprimido', texto: original });
  if (comparada) marcas.push({ tipo: 'añadido', etiqueta: 'Texto añadido', texto: comparada });
}

function reconstruir(a: string[], b: string[], capas: Int32Array[], i: number): Marca[] {
  // Retroceder desde el final y conservar solo las coincidencias entre ediciones.
  const comunes: { inicio: number; fin: number; inicioB: number }[] = [];
  let x = a.length;
  for (let d = capas.length; d >= 0; d--) {
    const previa = capas[d - 1];
    const k = 2 * i - d;
    const baja = previa && suprimir(previa, i);
    if (baja) i--;
    const anterior = previa ? previa[i]! : 0;
    const inicio = baja ? anterior + 1 : anterior;
    if (inicio < x) comunes.push({ inicio, fin: x, inicioB: inicio - k });
    x = anterior;
  }

  const marcas: Marca[] = [];
  let desdeA = 0;
  let desdeB = 0;
  for (const { inicio, fin, inicioB } of comunes.reverse()) {
    sustitucion(marcas, a.slice(desdeA, inicio).join(''), b.slice(desdeB, inicioB).join(''));
    marcas.push({ tipo: 'igual', etiqueta: 'Sin cambios', texto: a.slice(inicio, fin).join('') });
    desdeA = fin;
    desdeB = inicioB + (fin - inicio);
  }
  sustitucion(marcas, a.slice(desdeA).join(''), b.slice(desdeB).join(''));
  return marcas;
}

export function marcarCambios(original: string, comparada: string): Marca[] {
  const a = tokens(original);
  const b = tokens(comparada);
  // Myers: cada capa guarda el mayor x alcanzado en sus d + 1 diagonales.
  const capas: Int32Array[] = [];
  for (let d = 0; d <= limite; d++) {
    const previa = capas[d - 1];
    const actual = new Int32Array(d + 1);
    for (let i = 0; i <= d; i++) {
      let x = 0;
      if (previa) x = suprimir(previa, i) ? previa[i - 1]! + 1 : previa[i]!;
      let y = x - (2 * i - d);
      while (x < a.length && y < b.length && a[x] === b[y]) {
        x++;
        y++;
      }
      if (x === a.length && y === b.length) return reconstruir(a, b, capas, i);
      actual[i] = x;
    }
    capas.push(actual);
  }

  const completas: Marca[] = [];
  sustitucion(completas, original, comparada);
  return completas;
}
