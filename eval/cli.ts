// NUEVO-PORQUE: pnpm eval. Monta runQuestion con Haiku real (mismo proveedor y control de gasto que el chat, D3/D9)
// y el mismo conector del BOE con caché de Postgres.
import { execFileSync } from 'node:child_process';
import Anthropic from '@anthropic-ai/sdk';
import pg from 'pg';
import { createPgSpendStore } from '../src/llm/budget';
import { createProvider, leerPreciosRedactor, type LlmProvider } from '../src/llm/provider';
import { createRunQuestion } from '../src/pipeline/run';
import { crearConectorBoe, leerConfig, leerEsfuerzoRedactor, leerImplicacion, leerVerificador } from '../src/server/deps';
import { comprobarArbolEvaluacion, ejecutarReplicas, limitarModeloEval, MAX_EVIDENCIA, opcionesEval, vigilarBoe } from './run';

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

const { bateria, replicas, etapa, concurrencia } = opcionesEval(process.argv.slice(2));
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
const implicacion = leerImplicacion(process.env);
const esfuerzoRedactor = leerEsfuerzoRedactor(process.env);
const limitePool = process.env.PG_POOL_MAX ?? '20';
const max = Number(limitePool);
if (!/^\d+$/u.test(limitePool) || !Number.isSafeInteger(max) || max < 1) {
  throw new Error('PG_POOL_MAX debe ser un entero positivo');
}
const pool = new pg.Pool({ connectionString: databaseUrl, max });
try {
  let gastoMicroEur = 0n;
  const spend = createPgSpendStore(pool, (micros) => { gastoMicroEur += micros; });
  const provider = createProvider(process.env, { spend });
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 0 });
  const modelo = process.env.LLM_MODEL ?? '';
  const providerRedactor = createProvider(process.env, { spend, client, general: provider }, 'redactor');
  const redactor = leerPreciosRedactor(process.env);
  const limitar = (proveedor: LlmProvider, nombreModelo: string) => limitarModeloEval(proveedor, nombreModelo, async ({ system, messages, effort, jsonSchema }) => {
    const { input_tokens } = await client.messages.countTokens({
      model: nombreModelo,
      system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
      messages,
      output_config: {
        effort: effort ?? 'medium',
        ...(jsonSchema && { format: { type: 'json_schema', schema: jsonSchema } }),
      },
    });
    return input_tokens;
  }, etapa);
  const llm = limitar(provider, modelo);
  const llmRedactor = redactor ? limitar(providerRedactor, redactor.modelo) : llm;
  const ahora = () => new Date();
  const vigilancia = vigilarBoe(fetch, ahora);
  const boe = { ...vigilancia, connector: crearConectorBoe(pool, vigilancia.fetch) };
  const entrada = Number(process.env.ANTHROPIC_PRICE_IN_EUR_PER_MTOK);
  const lote = await ejecutarReplicas({
    casosPath: `eval/cases/${bateria}.jsonl`, prerregistroPath: 'eval/PRERREGISTRO.md',
    crearRunQuestion: (hoy, connector, observarPlanEfectivoEval, observarSeleccionEval) => createRunQuestion({
      llm, llmRedactor, connectors: [connector], today: () => hoy, failedRatioThreshold, maxEvidence: MAX_EVIDENCIA, verificador, implicacion, esfuerzoRedactor,
      ...(observarPlanEfectivoEval && { observarPlanEfectivoEval }), ...(observarSeleccionEval && { observarSeleccionEval }),
    }),
    umbral: failedRatioThreshold, salidaDir: 'eval/resultados', ahora, boe,
    revisionGit, modelo, modeloRedactor: redactor?.modelo, esfuerzoRedactor, verificador, implicacion, etapa, concurrencia,
    presupuesto: {
      topeEur: Number(process.env.ANTHROPIC_BUDGET_EUR),
      precios: {
        entrada,
        cacheRead: Number(process.env.ANTHROPIC_PRICE_CACHE_READ_EUR_PER_MTOK?.trim() || entrada * 0.1),
        cacheWrite: Number(process.env.ANTHROPIC_PRICE_CACHE_WRITE_EUR_PER_MTOK?.trim() || entrada * 1.25),
        salida: Number(process.env.ANTHROPIC_PRICE_OUT_EUR_PER_MTOK),
      },
      preciosRedactor: redactor && {
        entrada: redactor.prices.input, salida: redactor.prices.output,
        cacheRead: redactor.prices.cacheRead, cacheWrite: redactor.prices.cacheWrite,
      },
      async gastoAcumuladoEur() {
        const { rows } = await pool.query<{ gasto: string }>(`
          SELECT (SELECT COALESCE(SUM(eur), 0) FROM llm_spend)
               + (SELECT COALESCE(SUM(micros), 0) FROM llm_spend_reservations) / 1000000 AS gasto
        `);
        return Number(rows[0]?.gasto);
      },
      gastoEvaluacionEur: () => Number(gastoMicroEur) / 1_000_000,
    },
  }, replicas);
  const [primero] = lote.informes;
  const resumen = replicas === 1 ? {
    ...primero.resumen, archivo: primero.archivo, deriva: primero.deriva, corteBoe: primero.corteBoe,
    duracionEstimadaSegundos: lote.duracionEstimadaSegundos,
  } : {
    aprobado: lote.aprobado, codigoSalida: lote.codigoSalida, v1Aprobada: lote.v1Aprobada,
    aprobadoDesarrollo: lote.aprobadoDesarrollo, duracionEstimadaSegundos: lote.duracionEstimadaSegundos,
    informes: lote.informes.map(({ archivo, replica, resumen, deriva, corteBoe }) => ({ archivo, replica, resumen, deriva, corteBoe })),
  };
  console.log(JSON.stringify({
    ...resumen, ...(etapa && { etapa, etapaParcial: true }), estimacion: primero.estimacion,
  }, null, 2));
  process.exitCode = lote.codigoSalida;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 2;
} finally {
  await pool.end();
}
