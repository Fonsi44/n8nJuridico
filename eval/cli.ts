// NUEVO-PORQUE: pnpm eval. Monta runQuestion con Haiku real (mismo proveedor y control de gasto que el chat, D3/D9)
// y el conector de fixtures del BOE (resultados reproducibles, sin red). Solo cableado: la lógica está en run.ts.
import pg from 'pg';
import { createPgSpendStore } from '../src/llm/budget';
import { createProvider } from '../src/llm/provider';
import { createRunQuestion } from '../src/pipeline/run';
import { leerConfig, leerEsfuerzoRedactor, leerVerificador } from '../src/server/deps';
import { createFixtureConnector } from './fixtures';
import { ejecutarEvaluacion } from './run';

const { databaseUrl, failedRatioThreshold } = leerConfig(process.env);
const pool = new pg.Pool({ connectionString: databaseUrl });
const llm = createProvider(process.env, { spend: createPgSpendStore(pool) });
const connectors = [createFixtureConnector('tests/fixtures/boe')];

const informe = await ejecutarEvaluacion({
  casosPath: 'eval/cases/v1.1.jsonl', prerregistroPath: 'eval/PRERREGISTRO.md',
  crearRunQuestion: (hoy) => createRunQuestion({
    llm, connectors, today: () => hoy, failedRatioThreshold, maxEvidence: 8, verificador: leerVerificador(process.env), esfuerzoRedactor: leerEsfuerzoRedactor(process.env),
  }),
  umbral: failedRatioThreshold, salidaDir: 'eval/resultados', ahora: () => new Date(), modelo: `${process.env.LLM_MODEL ?? 'sin-modelo'}${leerVerificador(process.env) ? '-verificador' : ''}-redactor-${leerEsfuerzoRedactor(process.env)}`,
});
await pool.end();
console.log(JSON.stringify(informe.resumen, null, 2));
process.exitCode = informe.resumen.codigoSalida;
