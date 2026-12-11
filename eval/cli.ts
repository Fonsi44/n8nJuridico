// NUEVO-PORQUE: pnpm eval. Monta runQuestion con Haiku real (mismo proveedor y control de gasto que el chat, D3/D9)
// y el conector de fixtures del BOE (resultados reproducibles, sin red). Solo cableado: la lógica está en run.ts.
import pg from 'pg';
import { createPgSpendStore } from '../src/llm/budget';
import { createProvider } from '../src/llm/provider';
import { createRunQuestion } from '../src/pipeline/run';
import { hoyEnMadrid, leerConfig } from '../src/server/deps';
import { createFixtureConnector } from './fixtures';
import { ejecutarEvaluacion } from './run';

const { databaseUrl, failedRatioThreshold } = leerConfig(process.env);
const pool = new pg.Pool({ connectionString: databaseUrl });
const llm = createProvider(process.env, { spend: createPgSpendStore(pool) });
const runQuestion = createRunQuestion({
  llm, connectors: [createFixtureConnector('tests/fixtures/boe')], today: hoyEnMadrid, failedRatioThreshold, maxEvidence: 8,
});

const informe = await ejecutarEvaluacion({
  casosPath: 'eval/cases/v1.0.jsonl', prerregistroPath: 'eval/PRERREGISTRO.md', runQuestion,
  umbral: failedRatioThreshold, salidaDir: 'eval/resultados', ahora: () => new Date(), modelo: process.env.LLM_MODEL,
});
await pool.end();
console.log(JSON.stringify(informe.resumen, null, 2));
process.exitCode = informe.resumen.codigoSalida;
