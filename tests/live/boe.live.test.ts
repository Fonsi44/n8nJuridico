// NUEVO-PORQUE: comprueba la búsqueda y el bloque de la LAU con la API oficial.
import { expect, it } from 'vitest';
import { createBoeConnector } from '../../src/sources/boe/client';

// Stryker descubre también este directorio y debe trabajar sin red.
it('encuentra la LAU y recupera las versiones de su artículo 9', async () => {
  const boe = createBoeConnector({ fetch, minIntervalMs: 1000 });
  const normas = await boe.search({ tituloWords: ['arrendamientos'], textoPhrases: ['plazo mínimo'] }, 20);
  const lau = normas.find(norma => norma.id === 'BOE-A-1994-26003');
  expect(lau).toBeDefined();
  if (!lau) throw new Error('La búsqueda del BOE no devolvió la LAU');
  const bloque = await boe.getBlock(lau.id, 'a9');
  expect(bloque.blockId).toBe('a9');
  expect(bloque.versions[0]?.text).toMatch(/^Artículo 9\. Plazo mínimo\./);
}, 45_000);
