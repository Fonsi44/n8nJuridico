import { crearContenidoAprobado, type ContenidoAprobado } from '../../salida/contenido-aprobado';
import { compuesta, copiarHuellas, sha256, type Huellas } from './huellas';

type Pasajes = ReadonlyMap<string, Huellas>;

// Una instancia por expediente. Actualizar con cada cambio, antes de tramitar envíos pendientes.
export class Aprobaciones {
  #documentos = new Set<string>();
  #pasajes = new Map<string, Huellas>();
  #aprobados = new Map<string, ContenidoAprobado>();

  constructor(documentos: Iterable<string>, pasajes: Pasajes) {
    this.actualizar(documentos, pasajes);
  }

  actualizar(documentos: Iterable<string>, pasajes: Pasajes): string[] {
    const anteriores = this.#aprobados;
    this.#aprobados = new Map();
    this.#pasajes.clear();
    const nuevos = new Set(documentos);
    const conjuntoCambia = nuevos.size !== this.#documentos.size ||
      [...nuevos].some(id => !this.#documentos.has(id));
    // Si falla la validación, no queda ningún pasaje disponible para aprobar.
    this.#pasajes = new Map(Array.from(pasajes, ([id, h]) => [id, copiarHuellas(h)]));
    this.#documentos = nuevos;
    const afectados: string[] = [];
    for (const [id, contenido] of anteriores) {
      const actual = this.#pasajes.get(id);
      if (conjuntoCambia || !actual || compuesta(actual) !== compuesta(contenido.huellas)) {
        afectados.push(id);
      } else {
        this.#aprobados.set(id, contenido);
      }
    }
    return afectados;
  }

  // La revisión humana aporta la huella compuesta que se mostró al revisar el pasaje.
  aprobar(id: string, texto: string, revisada: string): void {
    const h = this.#pasajes.get(id);
    if (!h || typeof texto !== 'string' || compuesta(h) !== revisada || sha256(texto) !== h.pasaje) {
      throw new Error('Revisión inválida');
    }
    this.#aprobados.set(id, crearContenidoAprobado(id, texto, h));
  }

  emitir(id: string): ContenidoAprobado {
    const contenido = this.#aprobados.get(id);
    if (!contenido) throw new Error('Sin aprobación vigente');
    return contenido;
  }

  // La identidad impide reutilizar una emisión anterior tras volver a aprobar el mismo texto.
  readonly vigente = (contenido: ContenidoAprobado): boolean =>
    this.#aprobados.get(contenido.id) === contenido;
}
