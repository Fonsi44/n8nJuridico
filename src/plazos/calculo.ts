import { z } from 'zod';
import { ambitos, calendario, identificador, type Calendario } from './calendario';

// Identifica la batería sintética D0, sin atribuir vigencia oficial a la regla.
const reglaVersion = 'LEC-D0-20261213';
const dia = 86_400_000;
const ultimo = Date.UTC(9999, 11, 31);

const solicitud = z.strictObject({
  jurisdiccion: z.enum(['civil', 'social', 'penal', 'contencioso', 'administrativa']),
  comunicacionEfectiva: z.iso.date(),
  unidad: z.enum(['dias', 'meses', 'anios']),
  cantidad: z.int().positive(),
  urgente: z.boolean(),
  ccaa: identificador,
  municipio: identificador,
  sedeConfirmada: z.boolean(),
  reglaVersion: identificador,
  calendarios: calendario,
});

type Solicitud = z.infer<typeof solicitud>;
type Anual = Calendario[number];
type Ambito = typeof ambitos[number];
type Fuente = Pick<Anual, 'anio' | 'ccaa' | 'municipio'> & {
  ambito: Ambito;
  fuente: string;
  version: string;
  versionCalendario: string;
};
type Paso = {
  fecha: string;
  decision: 'inicio' | 'conteo' | 'exclusion' | 'nominal' | 'ajuste' | 'vencimiento' | 'prorroga';
  motivos: string[];
  articulos: string[];
};
type Motivo = 'entrada_invalida' | 'regla_no_verificada' | 'sede_no_confirmada'
  | 'calendario_incompleto' | 'fuera_de_rango';

export type ResultadoPlazo =
  | { estado: 'no_calculable'; motivo: Motivo }
  | {
    estado: 'propuesta';
    requiereConfirmacion: true;
    vencimiento: string;
    desglose: Paso[];
    fuentes: Fuente[];
    reglaVersion: typeof reglaVersion;
    presentacionSiguiente: { fecha: string | null; hora: '15:00'; articulo: 'LEC 135.5' };
  };

function abstenerse(motivo: Motivo): ResultadoPlazo {
  return { estado: 'no_calculable', motivo };
}

function cobertura({ calendarios, ccaa, municipio }: Solicitud) {
  const sede = calendarios.filter(c => c.ccaa === ccaa && c.municipio === municipio);
  const porAnio = new Map(sede.map(c => [c.anio, c]));
  const usados = new Map<number, Anual>();

  function consultar(anio: number) {
    const c = porAnio.get(anio);
    if (!c || !ambitos.every(a => c[a].confirmado)) return;
    usados.set(anio, c);
    return c;
  }

  function fuentes(): Fuente[] {
    return [...usados.values()].flatMap(c => ambitos.map(ambito => ({
      anio: c.anio, ccaa, municipio, ambito, versionCalendario: c.version,
      fuente: c[ambito].fuente, version: c[ambito].version,
    })));
  }

  return { consultar, fuentes };
}

function iso(t: number) {
  return new Date(t).toISOString().slice(0, 10);
}

// Primer día que se debe examinar. En meses/años los inhábiles interiores no se restan.
function primeraFecha(origen: Date, { unidad, cantidad }: Solicitud, desglose: Paso[]) {
  if (unidad === 'dias') {
    if (cantidad > (ultimo - origen.getTime()) / dia) return null;
    return origen.getTime() + dia;
  }

  const anio = origen.getUTCFullYear();
  const mes = origen.getUTCMonth();
  const factor = unidad === 'anios' ? 12 : 1;
  if (cantidad > ((9999 - anio) * 12 + 11 - mes) / factor) return null;

  const destino = mes + cantidad * factor;
  const ordinal = origen.getUTCDate();
  const fin = new Date(Date.UTC(anio, destino + 1, 0)).getUTCDate();
  const t = Date.UTC(anio, destino, Math.min(ordinal, fin));
  // Incluso sin ordinal equivalente, la fecha del paso debe ser una fecha ISO existente.
  desglose.push({
    fecha: iso(t), decision: 'nominal', motivos: [`de fecha a fecha, ordinal ${ordinal}`], articulos: ['LEC 133.3'],
  });
  if (ordinal > fin) {
    desglose.push({
      fecha: iso(t), decision: 'ajuste', motivos: ['último día del mes por falta de ordinal'], articulos: ['LEC 133.3'],
    });
  }
  return t;
}

const fiesta = { nacional: 'festivo nacional', autonomico: 'festivo autonómico', local: 'festivo local' };

function esNavidad(fecha: string) {
  const mesDia = fecha.slice(5);
  return mesDia >= '12-24' || mesDia <= '01-06';
}

function exclusiones(fecha: string, c: Anual, urgente: boolean) {
  const motivos: string[] = [];
  const semana = new Date(fecha).getUTCDay();
  if (semana === 6) motivos.push('sábado');
  if (semana === 0) motivos.push('domingo');
  if (esNavidad(fecha)) motivos.push('Navidad');
  if (!urgente && fecha.slice(5, 7) === '08') motivos.push('agosto');
  for (const a of ambitos) {
    if (c[a].fechas.includes(fecha)) motivos.push(fiesta[a]);
  }
  return motivos;
}

function registrarDia(desglose: Paso[], s: Solicitud, fecha: string, motivos: string[], contados: number, prorrogado: boolean) {
  const diario = s.unidad === 'dias';
  const articulos = [diario ? 'LEC 133.2' : 'LEC 133.4'];
  if (s.urgente && fecha.slice(5, 7) === '08') articulos.push('LEC 131.3');
  if (motivos.length) {
    desglose.push({ fecha, decision: 'exclusion', motivos, articulos: ['LEC 130.2', ...articulos] });
  } else if (diario) {
    desglose.push({ fecha, decision: 'conteo', motivos: [`día ${contados} de ${s.cantidad}`], articulos });
    if (contados === s.cantidad) {
      desglose.push({ fecha, decision: 'vencimiento', motivos: ['último día contado'], articulos: ['LEC 133.1'] });
    }
  } else if (prorrogado) {
    desglose.push({ fecha, decision: 'prorroga', motivos: ['primer hábil posterior'], articulos });
  } else {
    desglose.push({ fecha, decision: 'vencimiento', motivos: ['fecha nominal hábil'], articulos: ['LEC 133.3', ...articulos] });
  }
}

// El mismo recorrido sirve para la prórroga, el conteo y el aviso independiente.
function buscarHabil(s: Solicitud, calendario: ReturnType<typeof cobertura>, desde: number,
  necesarios: number, desglose?: Paso[]): number | Motivo {
  let contados = 0;
  for (let t = desde; t <= ultimo; t += dia) {
    const fecha = iso(t);
    if (s.urgente && esNavidad(fecha)) return 'regla_no_verificada';
    const c = calendario.consultar(new Date(t).getUTCFullYear());
    if (!c) return 'calendario_incompleto';
    const motivos = exclusiones(fecha, c, s.urgente);
    if (!motivos.length) contados++;
    if (desglose) registrarDia(desglose, s, fecha, motivos, contados, t > desde);
    if (contados === necesarios) return t;
  }
  return 'fuera_de_rango';
}

// En meses y años también hay que verificar los años sin días desglosados.
function cubreIntervalo(datos: ReturnType<typeof cobertura>, inicio: number, fin: number) {
  for (let anio = inicio; anio <= fin; anio++) {
    if (!datos.consultar(anio)) return false;
  }
  return true;
}

function resolver(s: Solicitud): ResultadoPlazo {
  const origen = new Date(s.comunicacionEfectiva);
  const desglose: Paso[] = [{
    fecha: s.comunicacionEfectiva, decision: 'inicio',
    motivos: ['comunicación efectiva, se inicia al día siguiente'], articulos: ['LEC 133.1'],
  }];
  const desde = primeraFecha(origen, s, desglose);
  if (desde === null) return abstenerse('fuera_de_rango');
  const anio = origen.getUTCFullYear();
  // Una fecha nominal posterior a Navidad también atraviesa el intervalo sin verificar.
  if (s.urgente && (esNavidad(s.comunicacionEfectiva) || desde >= Date.UTC(anio, 11, 24))) {
    return abstenerse('regla_no_verificada');
  }

  const datos = cobertura(s);
  if (!cubreIntervalo(datos, anio, new Date(desde).getUTCFullYear())) return abstenerse('calendario_incompleto');
  const fin = buscarHabil(s, datos, desde, s.unidad === 'dias' ? s.cantidad : 1, desglose);
  if (typeof fin !== 'number') return abstenerse(fin);
  const aviso = buscarHabil(s, datos, fin + dia, 1);
  if (aviso === 'regla_no_verificada') return abstenerse(aviso);
  return {
    estado: 'propuesta', requiereConfirmacion: true, vencimiento: iso(fin), desglose,
    fuentes: datos.fuentes(), reglaVersion,
    presentacionSiguiente: { fecha: typeof aviso === 'number' ? iso(aviso) : null, hora: '15:00', articulo: 'LEC 135.5' },
  };
}

export function calcularPlazo(entrada: unknown): ResultadoPlazo {
  const validada = solicitud.safeParse(entrada);
  if (!validada.success) return abstenerse('entrada_invalida');
  const s = validada.data;
  if (s.jurisdiccion !== 'civil' || s.reglaVersion !== reglaVersion || s.comunicacionEfectiva <= '2022-12-23') {
    return abstenerse('regla_no_verificada');
  }
  if (!s.sedeConfirmada) return abstenerse('sede_no_confirmada');
  return resolver(s);
}
