// D27: el formato del asunto lo comprueba commitlint; este test fija los mismos casos que tenía la regla propia.
import { expect, test } from 'vitest';
import load from '@commitlint/load';
import lint from '@commitlint/lint';

async function valido(mensaje: string): Promise<boolean> {
  const config = await load({}, { cwd: process.cwd() });
  const opciones = { parserOpts: config.parserPreset?.parserOpts ?? {}, ignores: config.ignores, defaultIgnores: config.defaultIgnores };
  return (await lint(mensaje, config.rules, opciones)).valid;
}

test.each([
  'fix(codex): lanzar recoge el diff',
  'docs: segundo cerebro',
  'feat(llm): proveedores',
  'T01-ESQUELETO: esqueleto Next.js',
  'T01-ESQUELETOB: arreglos',
  'H01-PESADO: cola de trabajos pesados',
  'chore: esqueleto Next.js + tipos del dominio\n\nPor qué: una línea de cuerpo larga que pasa holgadamente de los cien caracteres sin que eso sea un problema aquí.',
  'docs: D6 y D10 confirmadas',
])('acepta %j', async (mensaje) => {
  expect(await valido(mensaje)).toBe(true);
});

test.each(['arreglos varios', 'wip: cosas', 'feat:', 'feat:sin espacio', 't01-esqueleto: minúsculas', 'T01-ESQUELETO:sin espacio'])(
  'rechaza %j',
  async (mensaje) => {
    expect(await valido(mensaje)).toBe(false);
  },
);
