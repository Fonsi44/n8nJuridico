// NUEVO-PORQUE: medir retiradas en evaluación sin incorporar el borrador ni el diagnóstico al contrato público.
import type { SentenceVerdict } from '../core/audit';
import type { EmitirEventoPipeline, FinalAnswer } from './contrato';

type Motivo = Extract<SentenceVerdict, { kind: 'removed' }>['reason'] | 'implicacion';
type Recuento = {
  origen: 'auditoria' | 'implicacion' | 'rechazo';
  frases: number;
  retiradas: number;
  motivos: Record<Motivo, number>;
};
export type DiagnosticoRetiradas = Recuento
  | { origen: 'rechazo'; frases: null; retiradas: null; motivos: null };

export interface ColectorRetiradas {
  auditoria(frases: readonly SentenceVerdict[]): void;
  implicacion(cantidad: number): void;
  vincular(final: FinalAnswer): void;
  rechazo(final: FinalAnswer): void;
}

interface Ciclo {
  tomar(): ColectorRetiradas | undefined;
  revocar(): void;
}

function longitudValida(total: number) {
  return Number.isInteger(total) && total >= 0 && total <= 0xffff_ffff;
}

function motivoValido(motivos: object, motivo: unknown) {
  return typeof motivo === 'string' && Object.hasOwn(motivos, motivo);
}

export function crearCanalRetiradas() {
  const abiertos = new WeakMap<EmitirEventoPipeline, Ciclo>();

  function abrir(emit: EmitirEventoPipeline) {
    const previo = abiertos.get(emit);
    if (previo) {
      previo.revocar();
      return { cerrar: () => undefined };
    }

    let tomada = false;
    let recuento: Recuento | undefined;
    let entregas: WeakMap<FinalAnswer, DiagnosticoRetiradas> | undefined = new WeakMap();

    function revocar() {
      entregas = undefined;
      recuento = undefined;
    }

    // Solo desde el ciclo vigente. Un dato inválido consume la apertura sin entregar nada.
    function descartar() {
      abiertos.delete(emit);
      revocar();
    }

    const captura: ColectorRetiradas = {
      auditoria(frases) {
        if (!entregas) return;
        const motivos = {
          sin_marcador: 0, ref_inexistente: 0, no_vigente: 0, sin_cita: 0,
          cita_no_literal: 0, cita_corta: 0, cifra_sin_respaldo: 0,
        };
        let retiradas = 0;
        // Cada lectura puede revocar este ciclo. Una reapertura tiene sus propias entregas.
        const total = frases.length;
        if (!entregas) return;
        if (!longitudValida(total)) return descartar();
        for (let i = 0; i < total; i++) {
          const frase = frases[i]!;
          if (!entregas) return;
          const kind = frase.kind;
          if (!entregas) return;
          if (kind === 'removed') {
            const motivo = frase.reason;
            if (!entregas) return;
            if (!motivoValido(motivos, motivo)) return descartar();
            motivos[motivo]++;
            retiradas++;
          }
        }
        recuento = { origen: 'auditoria', frases: total, retiradas, motivos: { ...motivos, implicacion: 0 } };
      },
      implicacion(cantidad) {
        if (!recuento) return;
        if (recuento.origen !== 'auditoria' || !Number.isSafeInteger(cantidad) || cantidad < 0
          || cantidad > recuento.frases - recuento.retiradas) return descartar();
        recuento.origen = 'implicacion';
        recuento.motivos.implicacion = cantidad;
        recuento.retiradas += cantidad;
      },
      vincular(final) {
        if (recuento) entregas?.set(final, recuento);
      },
      rechazo(final) {
        entregas?.set(final, recuento
          ? { ...recuento, origen: 'rechazo', motivos: { ...recuento.motivos } }
          : { origen: 'rechazo', frases: null, retiradas: null, motivos: null });
      },
    };

    const ciclo: Ciclo = {
      revocar,
      tomar() {
        if (tomada) revocar();
        tomada = true;
        return entregas && captura;
      },
    };
    abiertos.set(emit, ciclo);
    return {
      cerrar(final?: FinalAnswer): DiagnosticoRetiradas | undefined {
        if (abiertos.get(emit) !== ciclo) return;
        const datos = final ? entregas?.get(final) : undefined;
        descartar();
        return datos;
      },
    };
  }

  return { abrir, tomar: (emit: EmitirEventoPipeline) => abiertos.get(emit)?.tomar() };
}
