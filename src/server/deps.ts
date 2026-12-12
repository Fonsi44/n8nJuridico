// NUEVO-PORQUE: cableado único del chat desde el entorno (Tarea 10): proveedor, BOE con caché, orquestador y
// conversaciones. Todo lo demás recibe sus dependencias inyectadas; solo aquí se lee process.env.
import pg from 'pg';
import { z } from 'zod';
import { createPgCacheRepo } from '../cache/repo';
import { withCache } from '../cache/cached-connector';
import { parseIsoDate, type IsoDate } from '../domain/types';
import { createPgSpendStore } from '../llm/budget';
import { createProvider } from '../llm/provider';
import { createRunQuestion } from '../pipeline/run';
import { createBoeConnector } from '../sources/boe/client';
import { createChatHandler } from './chat';
import { createPgConversations } from './conversations';

const HORA = 60 * 60 * 1000;
const NORMA_CHECK_TTL_MS = 24 * HORA;   // la ficha de una norma se revisa una vez al día
const SEARCH_TTL_MS = 7 * 24 * HORA;    // una búsqueda vale una semana
const MAX_EVIDENCIA = 8;

const Config = z.object({
  DATABASE_URL: z.string().url({ message: 'DATABASE_URL debe ser una URL de Postgres' }),
  ABSTENTION_FAILED_RATIO: z.coerce.number({ message: 'ABSTENTION_FAILED_RATIO debe ser un número' })
    .min(0, { message: 'ABSTENTION_FAILED_RATIO debe estar entre 0 y 1' })
    .max(1, { message: 'ABSTENTION_FAILED_RATIO debe estar entre 0 y 1' })
    .default(0.3),
});

/** Configuración propia del servidor; la del proveedor la valida createProvider. */
export function leerConfig(env: NodeJS.ProcessEnv): { databaseUrl: string; failedRatioThreshold: number } {
  const r = Config.safeParse(env);
  if (!r.success) {
    throw new Error(`Configuración inválida: ${r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  }
  return { databaseUrl: r.data.DATABASE_URL, failedRatioThreshold: r.data.ABSTENTION_FAILED_RATIO };
}

export function leerVerificador(env: NodeJS.ProcessEnv): boolean {
  const valor = env.VERIFICADOR;
  if (valor === undefined || valor === 'on') return true;
  if (valor === 'off') return false;
  throw new Error('Configuración inválida: VERIFICADOR debe ser on u off');
}

export function leerImplicacion(env: NodeJS.ProcessEnv): boolean {
  const valor = env.IMPLICACION ?? 'off';
  if (valor === 'on') return true;
  if (valor === 'off') return false;
  throw new Error('Configuración inválida: IMPLICACION debe ser on u off');
}

/** Esfuerzo del redactor (LLM #2): medium por defecto; high solo si la medición con 3 ejecuciones lo justifica. */
export function leerEsfuerzoRedactor(env: NodeJS.ProcessEnv): 'medium' | 'high' {
  const valor = env.ESFUERZO_REDACTOR ?? 'medium';
  if (valor === 'medium' || valor === 'high') return valor;
  throw new Error('Configuración inválida: ESFUERZO_REDACTOR debe ser medium o high');
}

/** La fecha de hoy en España: la vigencia se resuelve con la fecha jurídica local, no con la de UTC. */
export function hoyEnMadrid(ahora: Date = new Date()): IsoDate {
  return parseIsoDate(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(ahora));
}

export function crearConectorBoe(pool: pg.Pool, fetch: typeof globalThis.fetch) {
  return withCache(createBoeConnector({ fetch }), createPgCacheRepo(pool),
    { normaCheckTtlMs: NORMA_CHECK_TTL_MS, searchTtlMs: SEARCH_TTL_MS });
}

/** Monta el handler del chat. Falla al montar (no al responder) si la configuración es inválida. */
export function crearChatHandler(env: NodeJS.ProcessEnv, deps: { fetch: typeof fetch }) {
  const { databaseUrl, failedRatioThreshold } = leerConfig(env);
  const verificador = leerVerificador(env);
  const implicacion = leerImplicacion(env);
  const pool = new pg.Pool({ connectionString: databaseUrl });   // no conecta hasta la primera consulta
  const spend = createPgSpendStore(pool);
  const llm = createProvider(env, { spend });
  const llmRedactor = createProvider(env, { spend, general: llm }, 'redactor');
  const boe = crearConectorBoe(pool, deps.fetch);
  const runQuestion = createRunQuestion({
    llm, llmRedactor, connectors: [boe], today: hoyEnMadrid, failedRatioThreshold, maxEvidence: MAX_EVIDENCIA,
    verificador, implicacion, esfuerzoRedactor: leerEsfuerzoRedactor(env),
  });
  return createChatHandler({ runQuestion, conversations: createPgConversations(pool) });
}
