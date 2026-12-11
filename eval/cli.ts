// NUEVO-PORQUE: pnpm eval. Monta runQuestion con Haiku real (mismo proveedor y control de gasto que el chat, D3/D9)
// y el conector de fixtures del BOE (resultados reproducibles, sin red). Solo cableado: la lógica está en run.ts.
import { execFileSync } from 'node:child_process';
import pg from 'pg';
import { createPgSpendStore, type SpendStore } from '../src/llm/budget';
import { createProvider } from '../src/llm/provider';
import { createRunQuestion } from '../src/pipeline/run';
import { leerConfig, leerEsfuerzoRedactor, leerVerificador } from '../src/server/deps';
import { comprobarArbolEvaluacion, ejecutarReplicas, MAX_EVIDENCIA, opcionesEval } from './run';

function resolverRevisionGit(): string {
  const opcionesGit = { encoding: 'utf8', timeout: 5000 } as const;
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], opcionesGit).trim();
  const estado = execFileSync('git', [
    '--no-optional-locks', 'status', '--porcelain', '--untracked-files=normal',
    '--', 'src/', 'eval/', 'tests/fixtures/',
  ], opcionesGit);
  comprobarArbolEvaluacion(estado);
  return revision;
}

const { bateria, replicas } = opcionesEval(process.argv.slice(2));
const revisionGit = (() => {
  try {
    return resolverRevisionGit();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(2);
  }
})();
const { databaseUrl, failedRatioThreshold } = leerConfig(process.env);
const verificador = leerVerificador(process.env);
const esfuerzoRedactor = leerEsfuerzoRedactor(process.env);
const pool = new pg.Pool({ connectionString: databaseUrl });
try {
  const almacen = createPgSpendStore(pool);
  let gastoMicroEur = 0;
  const spend: SpendStore = {
    totalEur: () => almacen.totalEur(),
    async add(cargo) {
      await almacen.add(cargo);
      gastoMicroEur += Math.ceil(cargo.eur * 1_000_000);
    },
  };
  const llm = createProvider(process.env, { spend });
  const entrada = Number(process.env.ANTHROPIC_PRICE_IN_EUR_PER_MTOK);
  const lote = await ejecutarReplicas({
    casosPath: `eval/cases/${bateria}.jsonl`, prerregistroPath: 'eval/PRERREGISTRO.md',
    crearRunQuestion: (hoy, fixtures) => createRunQuestion({
      llm, connectors: [fixtures], today: () => hoy, failedRatioThreshold, maxEvidence: MAX_EVIDENCIA, verificador, esfuerzoRedactor,
    }),
    umbral: failedRatioThreshold, salidaDir: 'eval/resultados', ahora: () => new Date(),
    revisionGit, modelo: process.env.LLM_MODEL, esfuerzoRedactor, verificador,
    presupuesto: {
      topeEur: Number(process.env.ANTHROPIC_BUDGET_EUR),
      precios: {
        entrada,
        cacheRead: Number(process.env.ANTHROPIC_PRICE_CACHE_READ_EUR_PER_MTOK?.trim() || entrada * 0.1),
        cacheWrite: Number(process.env.ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK?.trim() || entrada * 1.25),
        salida: Number(process.env.ANTHROPIC_PRICE_OUT_EUR_PER_MTOK),
      },
      gastoAcumuladoEur: () => spend.totalEur(),
      gastoEvaluacionEur: () => gastoMicroEur / 1_000_000,
    },
  }, replicas);
  const [primero] = lote.informes;
  const resumen = replicas === 1 ? { ...primero.resumen, archivo: primero.archivo } : {
    aprobado: lote.aprobado, codigoSalida: lote.codigoSalida,
    informes: lote.informes.map(({ archivo, replica, resumen }) => ({ archivo, replica, resumen })),
  };
  console.log(JSON.stringify(resumen, null, 2));
  process.exitCode = lote.codigoSalida;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 2;
} finally {
  await pool.end();
}
