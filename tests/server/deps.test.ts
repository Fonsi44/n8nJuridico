import { describe, expect, it } from 'vitest';
import { crearChatHandler, hoyEnMadrid, leerConfig, leerEsfuerzoRedactor, leerImplicacion, leerVerificador } from '../../src/server/deps';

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
  it('usa la fecha de Madrid, no la de UTC', () => {
    expect(hoyEnMadrid(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
    expect(hoyEnMadrid(new Date('2026-06-30T21:59:00Z'))).toBe('2026-06-30');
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
  it('monta el handler con el entorno completo sin conectarse a nada', () => {
    expect(typeof crearChatHandler(env, { fetch: () => Promise.reject(new Error('sin red')) })).toBe('function');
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
