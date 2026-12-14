// NUEVO-PORQUE: recorre POST con el limitador y el gasto reales en el esquema efímero.
import type { Pool } from 'pg';
import { afterEach, expect, vi } from 'vitest';
import { createPgBoeCopyRepo } from '../../src/cache/repo';
import { PLANNER_SYSTEM, WRITER_SYSTEM, writerUserMessage } from '../../src/pipeline/prompts';
import { blocks, cargar, lau, test } from '../indice/copia';

const general = 'claude-haiku-5-5';
const pregunta = '¿Qué plazo establece el artículo 9?';
const cita = 'El plazo mínimo para la duración del contrato es de cinco años.';
const clave = 'clave-sintetica';
const solicitud = (question: string) => new Request('http://localhost/api/chat', {
  method: 'POST', body: JSON.stringify({ question }),
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

test('POST valida antes de inicializar y sanea la configuración fallida', async () => {
  vi.stubEnv('ANTHROPIC_API_KEY', undefined);
  const transporte = vi.fn(async () => Response.error());
  vi.stubGlobal('fetch', transporte);
  const { POST, runtime, dynamic } = await import('../../app/api/chat/route');
  expect(runtime).toBe('nodejs');
  expect(dynamic).toBe('force-dynamic');
  expect((await POST(solicitud(''))).status).toBe(400);
  const fallo = await POST(solicitud(pregunta));
  expect(fallo.status).toBe(503);
  expect(await fallo.json()).toStrictEqual({ message: 'Servicio sin configurar' });
  expect(transporte).not.toHaveBeenCalled();
});

async function prepararArticulo(pool: Pool, modelo: string) {
  const articulo = blocks.find(b => b.blockId === 'a9')!;
  const version = { ...articulo.versions[0]!, text: cita };
  const block = { ...articulo, versions: [version] };
  const content = writerUserMessage(pregunta, [
    { ref: 'E1', norma: lau, block, version, refDate: version.fechaVigencia },
  ], '00000000');
  const peticion = { system: WRITER_SYSTEM, messages: [{ role: 'user', content }], maxTokens: 4000, effort: 'medium' };
  const bytes = Buffer.byteLength(JSON.stringify(peticion)) + Buffer.byteLength(JSON.stringify(modelo)) + 1024;
  version.text += ' texto'.repeat(16_000).slice(0, 95_000 - bytes);
  await createPgBoeCopyRepo(pool).guardar(lau, [block]);
  await cargar(pool);
}

async function gasto(pool: Pool) {
  const cargos = (await pool.query('SELECT * FROM llm_spend ORDER BY id')).rows;
  const reservas = (await pool.query('SELECT * FROM llm_spend_reservations ORDER BY id')).rows;
  return { cargos, reservas };
}

const casos = [
  { bytes: 95_000, tokens: 95_001, rechazo: undefined },
  { bytes: 95_001, tokens: 95_000, rechazo: undefined },
  { bytes: 95_001, tokens: 95_001, rechazo: 'tokens_contados' },
  { bytes: 95_001, tokens: -1, rechazo: 'recuento_invalido' },
  { bytes: 95_001, tokens: null, rechazo: 'fallo_contador' },
];

for (const modelo of [general, 'claude-sonnet-5-5']) {
  test.skipIf(!process.env.DATABASE_URL || process.env.N8N_VERIFICAR !== '1')(
    `POST cuenta antes de reservar y liquida solo lo completado con ${modelo}`, { timeout: 35_000 },
    async ({ pool }) => {
      await prepararArticulo(pool, modelo);
      vi.stubEnv('LLM_PROVIDER', 'anthropic');
      vi.stubEnv('LLM_MODEL', general);
      vi.stubEnv('LLM_REDACTOR_MODEL', modelo);
      vi.stubEnv('ANTHROPIC_BUDGET_EUR', '100');
      vi.stubEnv('ANTHROPIC_PRICE_IN_EUR_PER_MTOK', '1');
      vi.stubEnv('ANTHROPIC_PRICE_OUT_EUR_PER_MTOK', '2');
      vi.stubEnv('ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK', '3');
      vi.stubEnv('ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK', '4');
      vi.stubEnv('VERIFICADOR', 'off');
      vi.stubEnv('IMPLICACION', 'off');
      vi.stubEnv('ESFUERZO_REDACTOR', 'medium');
      vi.stubEnv('ANTHROPIC_API_KEY', undefined);

      let caso = casos[0]!;
      const llamadas: string[] = [];
      let alContar: Awaited<ReturnType<typeof gasto>> | undefined;
      vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
        const peticion = new Request(url, init);
        const { model, system, messages } = await peticion.json();
        const ruta = new URL(peticion.url).pathname;
        if (ruta === '/v1/messages/count_tokens') {
          llamadas.push('contar ' + model);
          alContar = await gasto(pool);
          return caso.tokens === null
            ? Response.json({ error: 'detalle-privado' }, { status: 500 })
            : Response.json({ input_tokens: caso.tokens });
        }
        const planificar = system[0].text === PLANNER_SYSTEM;
        llamadas.push(ruta + ' ' + model);
        const [hoy, question] = messages[0].content.split('\n');
        const text = planificar ? JSON.stringify({
          standaloneQuestion: question, refDate: hoy.slice(7, 17), ambito: 'civil', normasCandidatas: [],
          searches: [{ source: 'boe', tituloWords: ['arrendamientos', 'urbanos'], textoPhrases: [] }],
          keyTerms: ['plazo'],
        }) : '«' + cita + '» [E1]';
        return Response.json({
          content: [{ type: 'text', text }], stop_reason: 'end_turn',
          usage: { input_tokens: planificar ? 10 : 100, output_tokens: 20 },
        });
      });

      const { POST } = await import('../../app/api/chat/route');
      expect((await POST(solicitud(pregunta))).status).toBe(503);
      vi.stubEnv('ANTHROPIC_API_KEY', clave);
      for (caso of casos) {
        llamadas.length = 0;
        alContar = undefined;
        const antes = await gasto(pool);
        const respuesta = await POST(solicitud(pregunta + (caso.bytes === 95_001 ? '!' : '')));
        const sse = await respuesta.text();
        // Sin clave, las consultas siguientes solo funcionan si se reutiliza el handler.
        vi.stubEnv('ANTHROPIC_API_KEY', undefined);
        expect(respuesta.status).toBe(200);
        expect(sse).toContain('event: final');
        expect(sse).not.toContain(clave);
        expect(sse).not.toContain('detalle-privado');
        expect(llamadas).toEqual([
          '/v1/messages ' + general,
          ...(caso.bytes > 95_000 ? ['contar ' + modelo] : []),
          ...(caso.rechazo ? [] : ['/v1/messages ' + modelo]),
        ]);
        const despues = await gasto(pool);
        const plan = expect.objectContaining({ model: general, input_tokens: 10 });
        const redaccion = expect.objectContaining({ model: modelo, input_tokens: 100 });
        if (caso.bytes > 95_000) {
          expect(alContar).toEqual({ cargos: [...antes.cargos, plan], reservas: [] });
        }
        if (caso.rechazo) {
          expect(sse).toContain('"reason":"llm_no_disponible"');
          expect(sse).toContain('"clase":"' + caso.rechazo + '"');
          expect(sse).toContain('"entradaEstimada":95001');
          expect(despues).toEqual(alContar);
        } else {
          expect(despues).toEqual({ cargos: [...antes.cargos, plan, redaccion], reservas: [] });
        }
      }
    },
  );
}
