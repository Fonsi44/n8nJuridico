// NUEVO-PORQUE: traduce el JSON y el XML del BOE a bloques y metadatos verificables.
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { z } from 'zod';
import { boeDateToIso, type Block, type BlockVersion, type NormaMeta } from '../../domain/types';
import type { SearchQuery } from '../types';
import { metadataSchema, searchSchema } from './schemas';

type NormaBoe = z.infer<typeof searchSchema>['data'][number];

function fechaOpcional(fecha: string | null | undefined) {
  return fecha ? boeDateToIso(fecha) : null;
}

function normaMeta(norma: NormaBoe): NormaMeta {
  const id = norma.identificador;
  return {
    source: 'boe',
    id,
    titulo: norma.titulo,
    rango: norma.rango.texto,
    ambito: norma.ambito.texto,
    fechaVigencia: fechaOpcional(norma.fecha_vigencia),
    vigenciaAgotada: norma.vigencia_agotada === 'S',
    fechaDerogacion: null,
    anulada: false,
    fechaActualizacion: norma.fecha_actualizacion,
    url: `https://www.boe.es/buscar/act.php?id=${id}`,
    urlEli: norma.url_eli ?? null,
  };
}

export function parseSearch(json: unknown): NormaMeta[] {
  const result = searchSchema.safeParse(json);
  if (!result.success) throw result.error;
  return result.data.data.map(normaMeta);
}

export function parseMetadata(json: unknown): NormaMeta & { derogada?: boolean } {
  const result = metadataSchema.safeParse(json);
  if (!result.success) throw result.error;
  const [norma] = result.data.data;
  return {
    ...normaMeta(norma),
    fechaDerogacion: fechaOpcional(norma.fecha_derogacion),
    ...(norma.estatus_derogacion === 'S' ? { derogada: true } : {}),
    anulada: norma.estatus_anulacion === 'S',
  };
}

interface XmlNode {
  [tag: string]: XmlNode[] | Record<string, string> | string | undefined;
  ':@'?: Record<string, string>;
}

const xmlParser = new XMLParser({
  preserveOrder: true,
  ignoreAttributes: false,
  attributeNamePrefix: '',
  trimValues: false,
  parseTagValue: false,
});

function elements(nodes: XmlNode[], tag: string) {
  return nodes.filter(node => Object.hasOwn(node, tag));
}

function children(node: XmlNode | undefined, tag: string): XmlNode[] {
  const value = node?.[tag];
  return Array.isArray(value) ? value : [];
}

function requireElement(nodes: XmlNode[], tag: string) {
  const [node] = elements(nodes, tag);
  if (!node) throw new Error(`Falta <${tag}> en el XML del BOE`);
  return children(node, tag);
}

function isFootnote(node: XmlNode) {
  return node[':@']?.class?.startsWith('nota_pie') === true;
}

function textContent(nodes: XmlNode[]): string {
  return nodes.filter(node => !isFootnote(node)).flatMap(node => Object.entries(node).map(([tag, value]) => {
    if (typeof value === 'string') return value;
    if (!Array.isArray(value)) return '';
    const text = textContent(value);
    return tag === 'p' || tag === 'br' ? `${text} ` : text;
  })).join('');
}

function xmlData(xml: string): XmlNode[] {
  if (XMLValidator.validate(xml) !== true) throw new Error('XML del BOE no válido');
  const response = requireElement(xmlParser.parse(xml) as XmlNode[], 'response');
  const status = requireElement(response, 'status');
  const codigo = textContent(requireElement(status, 'code')).trim();
  if (codigo !== '200') throw new Error(`Estado ${codigo} en el XML del BOE`);
  return requireElement(response, 'data');
}

const indexEntry = z.object({ blockId: z.string().min(1), titulo: z.string() });
const blockAttributes = z.object({ id: z.string().min(1), titulo: z.string().default('') });
const versionAttributes = z.object({
  id_norma: z.string().min(1),
  fecha_publicacion: z.string(),
  fecha_vigencia: z.string(),
});

export function parseIndex(xml: string): { blockId: string; titulo: string }[] {
  return elements(xmlData(xml), 'bloque').map(node => {
    const content = children(node, 'bloque');
    return indexEntry.parse({
      blockId: textContent(requireElement(content, 'id')).trim(),
      titulo: textContent(requireElement(content, 'titulo')).trim(),
    });
  });
}

function compactText(nodes: XmlNode[]): string {
  return textContent(nodes).replace(/\s+/g, ' ').trim();
}

function tableLines(nodes: XmlNode[]): string[] {
  return nodes.flatMap(node => {
    if (Object.hasOwn(node, 'caption')) return [compactText(children(node, 'caption'))];
    if (!Object.hasOwn(node, 'tr')) {
      return tableLines(['thead', 'tbody', 'tfoot'].flatMap(tag => children(node, tag)));
    }
    const cells = children(node, 'tr').filter(cell => Object.hasOwn(cell, 'th') || Object.hasOwn(cell, 'td'));
    return [cells.map(cell => compactText(children(cell, 'th').concat(children(cell, 'td')))).join('\t')];
  });
}

function versionText(nodes: XmlNode[]): string {
  return nodes.filter(node => !isFootnote(node)).flatMap(node => {
    if (Object.hasOwn(node, 'p')) return [compactText(children(node, 'p'))];
    return tableLines(children(node, 'table'));
  }).join('\n');
}

function parseVersion(node: XmlNode): BlockVersion[] {
  const attrs = versionAttributes.parse(node[':@']);
  // Una fecha vacía no permite seleccionar esta redacción como vigente.
  if (attrs.fecha_vigencia === '') return [];
  return [{
    idNorma: attrs.id_norma,
    fechaPublicacion: boeDateToIso(attrs.fecha_publicacion),
    fechaVigencia: boeDateToIso(attrs.fecha_vigencia),
    text: versionText(children(node, 'version')),
  }];
}

function readBlock(normaId: string, node: XmlNode): Block {
  const { id, titulo } = blockAttributes.parse(node[':@']);
  return {
    source: 'boe',
    normaId,
    blockId: id,
    titulo,
    versions: elements(children(node, 'bloque'), 'version').flatMap(parseVersion),
  };
}

export function parseBlock(normaId: string, xml: string): Block {
  const [node] = elements(xmlData(xml), 'bloque');
  if (!node) throw new Error('Falta el bloque en el XML del BOE');
  return readBlock(normaId, node);
}

export function parseFullText(normaId: string, xml: string): Block[] {
  return elements(requireElement(xmlData(xml), 'texto'), 'bloque').map(node => readBlock(normaId, node));
}

function limpiar(terminos: string[]): string[] {
  return terminos.map(termino => termino.replace(/[¿?¡!"]/g, '').trim()).filter(Boolean);
}

export function buildQueryString(q: SearchQuery): string {
  return [
    ...limpiar(q.tituloWords).map(word => `titulo:${word}`),
    ...limpiar(q.textoPhrases).map(phrase => `texto:"${phrase}"`),
  ].join(' and ');
}

const rangos = new Map([
  ['Ley', 3], ['Ley Orgánica', 3], ['Real Decreto Legislativo', 3], ['Real Decreto-ley', 3],
  ['Real Decreto', 2], ['Orden', 1],
]);

export function rankNormas(ns: NormaMeta[]): NormaMeta[] {
  return ns.toSorted((a, b) =>
    Number(b.ambito === 'Estatal') - Number(a.ambito === 'Estatal') ||
    Number(a.vigenciaAgotada) - Number(b.vigenciaAgotada) ||
    (rangos.get(b.rango) ?? 0) - (rangos.get(a.rango) ?? 0),
  );
}
