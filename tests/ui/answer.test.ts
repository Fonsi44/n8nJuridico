// @vitest-environment jsdom
// NUEVO-PORQUE: comprueba citas, fuentes, avisos y abstenciones en el DOM.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement as h } from 'react';
import { afterEach, expect, test } from 'vitest';
import { Answer } from '../../app/components/Answer';
import { Abstention } from '../../app/components/Abstention';
import { Progress } from '../../app/components/Progress';
import { Sources } from '../../app/components/Sources';
import { answer, evidence, notice } from './fixtures';

afterEach(cleanup);

test('enlaza [E1] con la fuente que lo respalda', () => {
  render(h(Answer, { answer }));
  expect(screen.getByRole('link', { name: '[1]' }).getAttribute('href')).toBe('#fuente-1');
  expect(document.getElementById('fuente-1')).not.toBeNull();
});

test('al activar la cita queda visible el literal de la versión', () => {
  render(h(Answer, { answer }));
  const detail = document.getElementById('fuente-1')?.querySelector('details');
  expect(detail?.open).toBe(false);
  fireEvent.click(screen.getByRole('link', { name: '[1]' }));
  expect(detail?.open).toBe(true);
});

test('muestra la referencia ausente y el HTML como texto en líneas distintas', () => {
  render(h(Answer, { answer: { ...answer, text: 'Primera [E9].\n<script>alert(1)</script>' } }));
  expect(screen.getByText('Primera [E9].').tagName).toBe('P');
  expect(screen.getByText('<script>alert(1)</script>').tagName).toBe('P');
  expect(screen.queryByRole('link', { name: '[9]' })).toBeNull();
  expect(document.querySelector('script')).toBeNull();
});

test('muestra fecha, bloque y literal de la versión con un enlace seguro', () => {
  render(h(Sources, { evidence: [evidence] }));
  expect(screen.getByText('versión vigente a 01/03/2024')).toBeTruthy();
  expect(screen.getByText('Artículo 9')).toBeTruthy();
  const link = screen.getByRole('link', { name: /BOE/ });
  expect(link.getAttribute('href')).toBe(evidence.norma.url);
  expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  expect(link.getAttribute('target')).toBe('_blank');
  expect(screen.getByText(evidence.version.text).closest('details')).not.toBeNull();
});

test('explica dos búsquedas y enlaza la norma candidata', () => {
  render(h(Abstention, {
    answer: {
      kind: 'abstention', reason: 'sin_evidencia', message: 'Evidencia insuficiente.',
      tried: [{ source: 'boe', terms: 'arrendamientos' }, { source: 'boe', terms: 'plazo' }],
      candidates: [evidence.norma], notices: answer.notices,
    },
  }));
  expect(screen.getByText('Evidencia insuficiente.')).toBeTruthy();
  expect(screen.getByText(/arrendamientos/)).toBeTruthy();
  expect(screen.getByText(/plazo/)).toBeTruthy();
  expect(screen.getByText('Se buscó:')).toBeTruthy();
  expect(screen.getByText('Normas candidatas:')).toBeTruthy();
  expect(screen.getByRole('link', { name: evidence.norma.titulo }).getAttribute('href')).toBe(evidence.norma.url);
  expect(screen.getByText(notice).closest('footer')).not.toBeNull();
});

test('muestra los avisos al pie de la respuesta', () => {
  render(h(Answer, { answer }));
  expect(screen.getByText(notice).closest('footer')).not.toBeNull();
});

test('anuncia la búsqueda en la región de progreso', () => {
  render(h(Progress, { event: { type: 'searching', source: 'boe', terms: 'arrendamientos' } }));
  expect(screen.getByText('Buscando en BOE: arrendamientos').closest('[aria-live="polite"]')).not.toBeNull();
});
