import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';
import { excepciones } from '../../src/salida/excepciones-transitorias';

function esModulo(n: ts.StringLiteralLike) {
  const padre = n.parent;
  if (ts.isImportDeclaration(padre) || ts.isExportDeclaration(padre)) return padre.moduleSpecifier === n;
  if (ts.isExternalModuleReference(padre)) return true;
  if (!ts.isCallExpression(padre) || padre.arguments[0] !== n) return false;
  return padre.expression.kind === ts.SyntaxKind.ImportKeyword || padre.expression.getText() === 'require';
}

// Solo las importaciones nombradas permiten descartar el acceso al constructor.
function accesoAlConstructor(padre: ts.Node) {
  if (!ts.isImportDeclaration(padre)) return true;
  const nombres = padre.importClause?.namedBindings;
  return !nombres || !ts.isNamedImports(nombres) || nombres.elements.some(
    e => (e.propertyName ?? e.name).text === 'crearContenidoAprobado');
}

function analizar(ruta: string, codigo: string) {
  const fuente = ts.createSourceFile(ruta, codigo, ts.ScriptTarget.Latest, true);
  let cliente = false;
  let constructor = false;
  function visitar(n: ts.Node) {
    if (ts.isStringLiteralLike(n) && esModulo(n)) {
      if (/^(?:@anthropic-ai\/sdk|openai)(?:\/|$)/.test(n.text)) cliente = true;
      if (/(?:^|\/)contenido-aprobado(?:\.[cm]?[jt]s)?$/.test(n.text) && accesoAlConstructor(n.parent)) {
        constructor = true;
      }
    }
    ts.forEachChild(n, visitar);
  }
  visitar(fuente);
  return { cliente, constructor, api: /api\.(?:openai|anthropic)\.com/i.test(codigo) };
}

function revisar(archivos: Map<string, string>, permitidos: readonly string[]) {
  const clientes = new Set<string>();
  const fallos: string[] = [];
  for (const [ruta, codigo] of archivos) {
    const { cliente, constructor, api } = analizar(ruta, codigo);
    // Una excepción sigue siendo necesaria si importa un cliente o llama directamente a la API.
    if (cliente || api) clientes.add(ruta);
    if ((cliente || api) && !ruta.startsWith('src/salida/') && !permitidos.includes(ruta)) fallos.push(ruta);
    if (constructor && ruta !== 'src/expediente/dominio/aprobacion.ts') fallos.push(ruta);
  }
  return [...fallos, ...permitidos.filter(ruta => !clientes.has(ruta))];
}

const archivos = new Map(['src', 'eval'].flatMap(dir =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter(f => /\.[cm]?[jt]sx?$/.test(f))
    .map(f => join(dir, f))
    .map(ruta => [ruta, readFileSync(ruta, 'utf8')] as const)));

test('clientes, endpoints y constructor solo en las rutas autorizadas', () => {
  expect(revisar(archivos, excepciones)).toEqual([]);
});

for (const ruta of excepciones) {
  test(`la excepción ${ruta} existe, importa cliente y es necesaria`, () => {
    expect(revisar(archivos, excepciones.filter(r => r !== ruta))).toContain(ruta);
  });
}

test.each([
  "import OpenAI from 'openai'", "require('@anthropic-ai/sdk')", "import('openai/client')",
  "export * from '@anthropic-ai/sdk'", "'https://api.openai.com'", "'api.anthropic.com'",
  "import { crearContenidoAprobado as crear } from '../salida/contenido-aprobado'",
  "export * from './contenido-aprobado.js'", "import('./contenido-aprobado')",
  "import * as salida from './contenido-aprobado'",
])('detecta una ruta nueva con %s', codigo => {
  const ruta = 'src/indice/nueva-salida.ts';
  expect(revisar(new Map([[ruta, codigo]]), [])).toEqual([ruta]);
});

test('un destino literal no cuenta como importación ni justifica una excepción', () => {
  const ruta = 'src/llm/ejemplo.ts';
  const ejemplo = new Map([[ruta, "enviar('openai');"]]);
  expect(revisar(ejemplo, [])).toEqual([]);
  expect(revisar(ejemplo, [ruta])).toEqual([ruta]);
  expect(revisar(new Map(), [ruta])).toEqual([ruta]);
});
