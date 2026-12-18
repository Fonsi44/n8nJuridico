// NUEVO-PORQUE: ejecuta la orden de clasificar-retiradas sobre informes pequeños, con Postgres simulado, y comprueba
// la salida que imprime, las consultas a la caché local y que cierra la conexión también cuando falla.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, expect, test, vi } from 'vitest';

const dobles = vi.hoisted(() => ({
  conectar: vi.fn(async () => {}),
  terminar: vi.fn(async () => {}),
  consultar: vi.fn(),
}));
vi.mock('pg', () => ({
  default: {
    Client: class {
      connect = dobles.conectar;
      end = dobles.terminar;
      query = dobles.consultar;
    },
  },
}));

const vigente = 'El arrendatario podrá desistir del contrato una vez transcurridos al menos seis meses.';
const otra = 'La fianza será de una mensualidad de renta en el arrendamiento de vivienda.';
const huella = (texto: string) => createHash('sha256').update(texto, 'utf8').digest('hex');
const previa = (blockId: string, texto: string) => ({ normaId: 'N', blockId, huellaPasaje: huella(texto) });
const respuesta = (caseId: string) => ({
  caseId, versionesPrevias: [previa('a1', vigente), previa('a2', otra)],
  diagnosticoAuditoria: { lineasRetiradas: [
    { motivo: 'cita_no_literal', texto: `La fianza «${otra}» [E1]` },
    { motivo: 'sin_cita', texto: `${caseId} sin cita [E1]` },
  ] },
});
const informe = { lote: 'L', replica: 1, respuestas: [respuesta('dentro'), respuesta('fuera')] };
const TEXTOS: Record<string, string> = { 'N|a1': vigente, 'N|a2': otra };

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

async function ejecutar(...argumentos: (string | ((dir: string) => Promise<string>))[]) {
  await mkdir(join('tmp_codex', 'salidas'), { recursive: true });
  const dir = await mkdtemp(join('tmp_codex', 'salidas', 'clasificar-cli-'));
  const argvPrevio = process.argv;
  const impreso: string[] = [];
  vi.spyOn(console, 'log').mockImplementation((texto: string) => { impreso.push(texto); });
  dobles.consultar.mockImplementation(async (_sql: string, [doc, bloque]: [string, string]) => ({
    rows: [{ versions: [{ text: TEXTOS[`${doc}|${bloque}`] }] }],
  }));
  try {
    const rutas = [];
    for (const a of argumentos) rutas.push(typeof a === 'string' ? a : await a(dir));
    process.argv = ['node', 'clasificar-retiradas-cli.ts', ...rutas];
    // El módulo lee process.argv al evaluarse: se restaura después de que termine.
    const error = await import('../../eval/clasificar-retiradas-cli').then(() => undefined, (e: unknown) => e);
    return { error, impreso };
  } finally {
    process.argv = argvPrevio;
    setTimeout(() => void rm(dir, { recursive: true, force: true }), 2000);
  }
}

const archivo = (nombre: string, contenido: unknown) => async (dir: string) => {
  const ruta = join(dir, nombre);
  await writeFile(ruta, JSON.stringify(contenido));
  return ruta;
};

test('clasifica las líneas retiradas de un informe, leyendo cada pasaje de la caché local', async () => {
  const { error, impreso } = await ejecutar(archivo('informe.json', informe));
  expect(error).toBeUndefined();
  const salida = JSON.parse(impreso.join('\n'));
  expect(salida.recuento).toStrictEqual({ 'cita_no_literal/c_marcador_equivocado': 2, sin_cita: 2 });
  expect(salida.filas[0]).toStrictEqual({
    lote: 'L', replica: 1, caseId: 'dentro', motivo: 'cita_no_literal', texto: `La fianza «${otra}» [E1]`,
    clase: 'c_marcador_equivocado', cita: `«${otra}»`, refs: ['E1'], en: ['E2'],
  });
  expect(dobles.consultar.mock.calls.map(([, valores]) => valores)).toStrictEqual([['N', 'a1'], ['N', 'a2'], ['N', 'a1'], ['N', 'a2']]);
  expect(dobles.consultar.mock.calls[0]![0]).toContain('from public.source_blocks');
  expect(dobles.conectar).toHaveBeenCalledOnce();
  expect(dobles.terminar).toHaveBeenCalledOnce();
});

test('con --atribuidas solo clasifica las respuestas que atribuye la salida de retiradas-terna.py', async () => {
  const atribucion = { replicas: [{ replica: 1, casos: { dentro: { etapa: 'auditoria' }, fuera: { etapa: 'norma' } } }] };
  const { error, impreso } = await ejecutar('--atribuidas', archivo('atribuidas.json', atribucion), archivo('informe.json', informe));
  expect(error).toBeUndefined();
  const salida = JSON.parse(impreso.join('\n'));
  expect(salida.filas.map((f: { caseId: string }) => f.caseId)).toStrictEqual(['dentro', 'dentro']);
  expect(salida.recuento).toStrictEqual({ 'cita_no_literal/c_marcador_equivocado': 1, sin_cita: 1 });
  expect(dobles.consultar).toHaveBeenCalledTimes(2);
  expect(dobles.terminar).toHaveBeenCalledOnce();
});

test('sin la ruta de --atribuidas falla y aun así cierra la conexión', async () => {
  const { error, impreso } = await ejecutar('--atribuidas');
  expect(error).toMatchObject({ code: 'ENOENT' });
  expect(impreso).toStrictEqual([]);
  expect(dobles.consultar).not.toHaveBeenCalled();
  expect(dobles.terminar).toHaveBeenCalledOnce();
});
