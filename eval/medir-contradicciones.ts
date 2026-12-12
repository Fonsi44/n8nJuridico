// NUEVO-PORQUE: ejecuta la medición por línea de D31 sobre una mitad sellada.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { link, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import pg from 'pg';
import { createPgSpendStore, eurCost } from '../src/llm/budget';
import { createProvider, type LlmProvider } from '../src/llm/provider';
import { comprobarImplicacion } from '../src/pipeline/implicacion';
import { leerArchivoSellado, leerContradicciones, tiposContradiccion, type Mitad, type Registro } from './contradicciones';
import { comprobarArbolEvaluacion, opcionesEval } from './run';

const modelo = 'claude-haiku-5-5';

export function opcionesMedicion(args: string[]): { mitad: Mitad; replicas: number } {
  const { values: { mitad, replicas } } = parseArgs({
    args: args[0] === '--' ? args.slice(1) : args,
    options: { mitad: { type: 'string' }, replicas: { type: 'string' } },
  });
  if (mitad !== 'ajuste' && mitad !== 'final') throw new Error('--mitad debe ser ajuste o final');
  return { mitad, replicas: opcionesEval(['--replicas', replicas ?? '1']).replicas };
}

interface Presupuesto {
  topeEur: number;
  precios: { entrada: number; cacheRead: number; cacheWrite: number; salida: number };
  gastoAcumuladoEur: () => Promise<number>;
  gastoEvaluacionEur: () => number;
}

interface Opciones {
  mitad: Mitad;
  replicas: number;
  revisionGit: string;
  validados: { validos: readonly Registro[]; errores: readonly string[] };
  selladas: string;
  llm: LlmProvider;
  presupuesto?: Presupuesto;
}

type Linea = 'original' | 'contradicha';
type Prueba = { registro: Registro; linea: Linea };
type Fallo = { clase: 'salida_invalida' | 'error_tecnico'; id: string; linea: Linea };
type Medida = { retiradas: number; total: number; tasa: number | null };

function seleccionar({ validados, mitad, selladas }: Opciones) {
  if (validados.errores.length) throw new Error(validados.errores.join('\n'));
  const registros = validados.validos.filter((registro) => registro.mitad === mitad);
  const lineasSelladas = selladas.trim().split(/\r?\n/u);
  const ids = new Set(lineasSelladas);
  if (!registros.length || ids.size !== lineasSelladas.length
    || registros.length !== ids.size || registros.some(({ id }) => !ids.has(id))) {
    throw new Error(`El conjunto válido de ${mitad} difiere de la lista sellada`);
  }
  return registros;
}

function claveOro({ caseId, original, pregunta }: Registro) {
  return JSON.stringify([caseId, original, pregunta]);
}

async function estimarLote(pruebas: Prueba[], replicas: number, presupuesto: Presupuesto) {
  const { precios, topeEur } = presupuesto;
  if (![topeEur, ...Object.values(precios)].every((valor) => Number.isFinite(valor) && valor > 0)) {
    throw new Error('Configuración de gasto inválida');
  }
  const precioEntrada = Math.max(precios.entrada, precios.cacheRead, precios.cacheWrite);
  let porReplica = 0;
  // Construye el mensaje con la misma función que se medirá, con un proveedor exclusivamente local.
  const estimador: LlmProvider = {
    async complete(peticion) {
      // Como en eval/run.ts, un token por byte UTF-8 más margen para el formato del proveedor.
      const entrada = Buffer.byteLength(JSON.stringify(peticion)) + Buffer.byteLength(modelo) + 1024;
      porReplica += Math.ceil(eurCost(entrada, peticion.maxTokens, precioEntrada, precios.salida) * 1_000_000);
      return '{}';
    },
  };
  for (const { registro, linea } of pruebas) {
    await comprobarImplicacion(estimador, registro.pregunta, [registro[linea]]);
  }
  const gasto = await presupuesto.gastoAcumuladoEur();
  if (!Number.isFinite(gasto) || gasto < 0) throw new Error('El gasto acumulado no es válido');
  const saldo = Math.max(0, Math.floor(topeEur * 1_000_000) - Math.round(gasto * 1_000_000));
  const coste = porReplica * replicas;
  if (!Number.isSafeInteger(coste) || coste > saldo) {
    throw new Error(`La medición estima ${coste / 1_000_000} € y quedan ${saldo / 1_000_000} €`);
  }
  return { costeEstimadoEur: coste / 1_000_000, saldoEur: saldo / 1_000_000, precios };
}

async function medirLinea(llm: LlmProvider, { registro, linea }: Prueba): Promise<boolean | Fallo> {
  const { id, pregunta } = registro;
  try {
    const resultado = await comprobarImplicacion(llm, pregunta, [registro[linea]]);
    if (resultado.kind === 'veredicto') return resultado.rechazadas.has(0);
    return { clase: 'salida_invalida', id, linea };
  } catch {
    // El identificador y la fase localizan el fallo sin copiar datos del proveedor al informe.
    return { clase: 'error_tecnico', id, linea };
  }
}

function medida(retiradas: number, total: number): Medida {
  return { retiradas, total, tasa: total ? retiradas / total : null };
}

async function medirReplica(llm: LlmProvider, pruebas: Prueba[], registros: Registro[]) {
  const contradichas = new Map<string, boolean>();
  const oros = new Map<string, boolean>();
  for (const prueba of pruebas) {
    const resultado = await medirLinea(llm, prueba);
    if (typeof resultado !== 'boolean') return { estado: 'invalida', fallo: resultado } as const;
    if (prueba.linea === 'original') oros.set(claveOro(prueba.registro), resultado);
    else contradichas.set(prueba.registro.id, resultado);
  }
  function resumir(candidatos: Registro[]) {
    const claves = new Set(candidatos.map(claveOro));
    return {
      deteccion: medida(candidatos.filter(({ id }) => contradichas.get(id)).length, candidatos.length),
      falsasRetiradas: medida([...claves].filter((clave) => oros.get(clave)).length, claves.size),
    };
  }
  const { deteccion, falsasRetiradas } = resumir(registros);
  const aprobado = deteccion.retiradas * 10 >= deteccion.total * 9
    && falsasRetiradas.retiradas * 20 <= falsasRetiradas.total;
  const porTipo = Object.fromEntries(tiposContradiccion.map((tipo) =>
    [tipo, resumir(registros.filter((registro) => registro.tipo === tipo))]));
  return { estado: 'valida', aprobado, deteccion, falsasRetiradas, porTipo } as const;
}

export async function medirContradicciones(opciones: Opciones) {
  const { mitad, replicas, revisionGit, llm, presupuesto } = opciones;
  if (!Number.isSafeInteger(replicas) || replicas < 1) throw new Error('Réplicas inválidas');
  const registros = seleccionar(opciones);
  const oros = new Map(registros.map((registro) => [claveOro(registro), registro]));
  const pruebas: Prueba[] = [
    ...registros.map((registro): Prueba => ({ registro, linea: 'contradicha' })),
    ...[...oros.values()].map((registro): Prueba => ({ registro, linea: 'original' })),
  ];
  const estimacion = presupuesto && await estimarLote(pruebas, replicas, presupuesto);
  const informes = [];
  let codigoSalida = 0;
  for (let replica = 1; replica <= replicas; replica++) {
    const antes = presupuesto?.gastoEvaluacionEur() ?? 0;
    const resultado = await medirReplica(llm, pruebas, registros);
    const costeEur = presupuesto === undefined ? undefined
      : Math.round((presupuesto.gastoEvaluacionEur() - antes) * 1_000_000) / 1_000_000;
    informes.push({ replica, ...resultado, costeEur });
    if (resultado.estado === 'invalida') {
      codigoSalida = 2;
      break;
    }
    if (!resultado.aprobado) codigoSalida = 1;
  }
  return { mitad, revisionGit, modelo, esfuerzo: 'low', estimacion, replicasPrevistas: replicas, replicas: informes, codigoSalida };
}

export async function guardarMedicion(salidaDir: string, informe: Awaited<ReturnType<typeof medirContradicciones>>) {
  const inicio = new Date().toISOString().replaceAll(':', '-');
  const nombre = `contradicciones-${informe.mitad}-${inicio}-${randomUUID()}.json`;
  const archivo = join(salidaDir, nombre);
  const temporal = join(salidaDir, `.${nombre}.tmp`);
  await mkdir(salidaDir, { recursive: true });
  try {
    await writeFile(temporal, JSON.stringify(informe, null, 2) + '\n', { flag: 'wx' });
    await link(temporal, archivo);
    return archivo;
  } finally {
    await rm(temporal, { force: true });
  }
}

export async function medirDesdeCli(args: string[], env: NodeJS.ProcessEnv, salidaDir = 'eval/resultados') {
  const { mitad, replicas } = opcionesMedicion(args);
  const git = (args: string[]) => execFileSync('git', args, { encoding: 'utf8', timeout: 5000 }).trim();
  const revisionGit = git(['rev-parse', 'HEAD']);
  comprobarArbolEvaluacion(git([
    '--no-optional-locks', 'status', '--porcelain', '--untracked-files=normal',
    '--', 'src/', 'eval/', 'tests/fixtures/',
  ]));
  const [bateria, ajuste, final] = await Promise.all([
    leerArchivoSellado('contradicciones-v1.jsonl'),
    leerArchivoSellado('contradicciones-v1.validas-ajuste.txt'),
    leerArchivoSellado('contradicciones-v1.validas-final.txt'),
  ]);
  const validados = await leerContradicciones(bateria);
  const selladas = mitad === 'ajuste' ? ajuste : final;
  if (!env.DATABASE_URL?.trim()) throw new Error('Falta DATABASE_URL');
  const pool = new pg.Pool({ connectionString: env.DATABASE_URL });
  try {
    let gastoMicroEur = 0n;
    const spend = createPgSpendStore(pool, (micros) => { gastoMicroEur += micros; });
    const llm = createProvider(env, { spend });
    const entrada = Number(env.ANTHROPIC_PRICE_IN_EUR_PER_MTOK);
    const presupuesto: Presupuesto = {
      topeEur: Number(env.ANTHROPIC_BUDGET_EUR),
      precios: {
        entrada,
        cacheRead: Number(env.ANTHROPIC_PRICE_CACHE_READ_EUR_PER_MTOK?.trim() || entrada * 0.1),
        cacheWrite: Number(env.ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK?.trim() || entrada * 1.25),
        salida: Number(env.ANTHROPIC_PRICE_OUT_EUR_PER_MTOK),
      },
      async gastoAcumuladoEur() {
        const { rows } = await pool.query<{ gasto: string }>(`
          SELECT (SELECT COALESCE(SUM(eur), 0) FROM llm_spend)
               + (SELECT COALESCE(SUM(micros), 0) FROM llm_spend_reservations) / 1000000 AS gasto
        `);
        return Number(rows[0]?.gasto);
      },
      gastoEvaluacionEur: () => Number(gastoMicroEur) / 1_000_000,
    };
    const informe = await medirContradicciones({ mitad, replicas, revisionGit, validados, selladas, llm, presupuesto });
    return { ...informe, archivo: await guardarMedicion(salidaDir, informe) };
  } finally {
    await pool.end();
  }
}

export async function ejecutarCli(args: string[], env: NodeJS.ProcessEnv, salidaDir?: string) {
  try {
    const informe = await medirDesdeCli(args, env, salidaDir);
    console.log(JSON.stringify(informe, null, 2));
    return informe.codigoSalida;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  }
}

if (import.meta.main) process.exitCode = await ejecutarCli(process.argv.slice(2), process.env);
