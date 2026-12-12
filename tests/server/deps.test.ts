import { readFileSync } from 'node:fs';
import pg from 'pg';
import { describe, expect, it, vi } from 'vitest';
import * as cache from '../../src/cache/repo';
import * as pipeline from '../../src/pipeline/run';
import { crearChatHandler, crearConectorBoe, hoyEnMadrid, leerConfig, leerEsfuerzoRedactor, leerImplicacion, leerVerificador } from '../../src/server/deps';

const env: NodeJS.ProcessEnv = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgres://chat:chat@127.0.0.1:5433/chat',
  LLM_PROVIDER: 'anthropic',
  LLM_MODEL: 'claude-haiku-5-5',
  ANTHROPIC_API_KEY: 'sk-ant-prueba',
  ANTHROPIC_BUDGET_EUR: '5',
  ANTHROPIC_PRICE_IN_EUR_PER_MTOK: '0.10',
  ANTHROPIC_PRICE_OUT_EUR_PER_MTOK: '0.50',
  ANTHROPIC_ADVISOR_MAX_USES: '0',
  ABSTENTION_FAILED_RATIO: '0.3',
};

describe('leerConfig', () => {
  it('lee la base de datos y el umbral de abstención', () => {
    expect(leerConfig(env)).toEqual({ databaseUrl: 'postgres://chat:chat@127.0.0.1:5433/chat', failedRatioThreshold: 0.3 });
  });
  it('sin umbral usa 0.3', () => {
    expect(leerConfig({ ...env, ABSTENTION_FAILED_RATIO: undefined }).failedRatioThreshold).toBe(0.3);
  });
  it('sin DATABASE_URL o con un umbral fuera de 0-1 da un error claro', () => {
    expect(() => leerConfig({ ...env, DATABASE_URL: undefined })).toThrow(/DATABASE_URL/);
    expect(() => leerConfig({ ...env, ABSTENTION_FAILED_RATIO: '1.5' })).toThrow(/ABSTENTION_FAILED_RATIO/);
    expect(() => leerConfig({ ...env, ABSTENTION_FAILED_RATIO: 'x' })).toThrow(/ABSTENTION_FAILED_RATIO/);
  });
});

describe('hoyEnMadrid', () => {
  it('cambia de fecha a medianoche de Madrid en invierno y verano', () => {
    expect(hoyEnMadrid(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
    expect(hoyEnMadrid(new Date('2026-06-30T21:59:59.999Z'))).toBe('2026-06-30');
    expect(hoyEnMadrid(new Date('2026-06-30T22:00:00Z'))).toBe('2026-07-01');
  });
});

describe('crearConectorBoe', () => {
  it.each([
    ['ficha', 'lau-metadatos.json', '2026-07-02T00:00:00Z'],
    ['búsqueda', 'busqueda-lau.json', '2026-07-08T00:00:00Z'],
  ])('reutiliza la %s hasta el instante de caducidad', async (tipo, archivo, vencimiento) => {
    let ahora = new Date('2026-07-01T00:00:00Z');
    const repo = cache.createMemoryCacheRepo(() => ahora);
    using repositorio = vi.spyOn(cache, 'createPgCacheRepo').mockReturnValue(repo);
    const contenido = readFileSync(new URL(`../fixtures/boe/${archivo}`, import.meta.url), 'utf8');
    const fetchBoe = vi.fn(async () => new Response(contenido));
    const pool = new pg.Pool({ connectionString: env.DATABASE_URL });
    try {
      const conector = crearConectorBoe(pool, fetchBoe);
      expect(repositorio).toHaveBeenCalledExactlyOnceWith(pool);
      const consultar = tipo === 'ficha'
        ? () => conector.getMetadata('BOE-A-1994-26003')
        : () => conector.search({ tituloWords: ['arrendamientos'], textoPhrases: [] }, 10);

      const inicial = await consultar();
      expect(fetchBoe).toHaveBeenCalledTimes(1);
      ahora = new Date(Date.parse(vencimiento) - 1);
      expect(await consultar()).toEqual(inicial);
      expect(fetchBoe).toHaveBeenCalledTimes(1);
      ahora = new Date(vencimiento);
      expect(await consultar()).toEqual(inicial);
      expect(fetchBoe).toHaveBeenCalledTimes(2);
    } finally {
      await pool.end();
    }
  });
});

describe('leerVerificador', () => {
  it.each([['on', true], ['off', false], [undefined, true]])('interpreta %s como %s', (valor, esperado) => {
    expect(leerVerificador({ ...env, VERIFICADOR: valor })).toBe(esperado);
  });

  it.each(['true', '', 'ON'])('rechaza el valor %j', valor => {
    expect(() => leerVerificador({ ...env, VERIFICADOR: valor })).toThrow(/Configuración inválida: VERIFICADOR/);
  });
});

describe('crearChatHandler', () => {
  it('monta el chat con la base configurada y el conector BOE', async () => {
    using crearRepo = vi.spyOn(cache, 'createPgCacheRepo');
    using crearOrquestador = vi.spyOn(pipeline, 'createRunQuestion');
    const fetchBoe = vi.fn(() => Promise.reject(new Error('sin red')));
    const handler = crearChatHandler(env, { fetch: fetchBoe });
    const pool = crearRepo.mock.calls[0]![0];
    try {
      expect(handler).toBeTypeOf('function');
      expect(pool.options.connectionString).toBe(env.DATABASE_URL);
      expect(crearOrquestador.mock.calls[0]![0].connectors.map(conector => conector.source)).toEqual(['boe']);
      expect(fetchBoe).not.toHaveBeenCalled();
    } finally {
      await pool.end();
    }
  });
  it('con una configuración del proveedor inválida falla al montar, no al responder', () => {
    expect(() => crearChatHandler({ ...env, LLM_MODEL: 'claude-opus-5-5' }, { fetch })).toThrow();
  });
  it('rechaza un valor inválido del verificador al montar', () => {
    expect(() => crearChatHandler({ ...env, VERIFICADOR: 'sí' }, { fetch })).toThrow(/VERIFICADOR/);
  });
  it('rechaza un valor inválido de implicación al montar', () => {
    expect(() => crearChatHandler({ ...env, IMPLICACION: 'sí' }, { fetch })).toThrow(/IMPLICACION/);
  });
});

describe('leerImplicacion', () => {
  it.each([['on', true], ['off', false], [undefined, false]])('interpreta %s como %s', (valor, esperado) => {
    expect(leerImplicacion({ ...env, IMPLICACION: valor })).toBe(esperado);
  });
  it.each(['true', '', 'ON'])('rechaza el valor %j', valor => {
    expect(() => leerImplicacion({ ...env, IMPLICACION: valor })).toThrow(/Configuración inválida: IMPLICACION/);
  });
});

describe('leerEsfuerzoRedactor', () => {
  it('medium por defecto; acepta medium y high; rechaza el resto', () => {
    expect(leerEsfuerzoRedactor({ NODE_ENV: 'test' })).toBe('medium');
    expect(leerEsfuerzoRedactor({ NODE_ENV: 'test', ESFUERZO_REDACTOR: 'high' })).toBe('high');
    expect(leerEsfuerzoRedactor({ NODE_ENV: 'test', ESFUERZO_REDACTOR: 'medium' })).toBe('medium');
    expect(() => leerEsfuerzoRedactor({ NODE_ENV: 'test', ESFUERZO_REDACTOR: 'max' })).toThrow(/ESFUERZO_REDACTOR/);
  });
});

it('valida los precios del redactor Sonnet al montar el chat', () => {
  const configuracion = { ...env, LLM_REDACTOR_MODEL: 'claude-sonnet-5-5' };
  expect(() => crearChatHandler(configuracion, { fetch })).toThrow(/ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK/);
  expect(crearChatHandler({
    ...configuracion, ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK: '2', ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK: '10',
  }, { fetch })).toBeTypeOf('function');
});

it.each([
  ['x', 'ABSTENTION_FAILED_RATIO debe ser un número'],
  ['-0.1', 'ABSTENTION_FAILED_RATIO debe estar entre 0 y 1'],
  ['1.1', 'ABSTENTION_FAILED_RATIO debe estar entre 0 y 1'],
])('identifica ambos errores de configuración para un umbral %s', (umbral, error) => {
  expect(() => leerConfig({ ...env, DATABASE_URL: 'inválida', ABSTENTION_FAILED_RATIO: umbral })).toThrow(
    new Error('Configuración inválida: DATABASE_URL: DATABASE_URL debe ser una URL de Postgres; ' +
      `ABSTENTION_FAILED_RATIO: ${error}`),
  );
});
