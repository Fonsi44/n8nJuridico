// NUEVO-PORQUE: comprobar la RLS con conexiones reales de los dos roles del motor.
import { resolve } from 'node:path';
import type { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { conContexto, type Consulta } from '../../../src/expediente/bd/conexion';
import { migrar } from '../../../src/expediente/bd/migrar';
import { crearEntorno } from './entorno';

const a = { despachoId: 'A', usuarioId: 'ana', asuntoId: '1' };
const otro = { ...a, asuntoId: '2' };
const denegado = { code: '42501' };

test.each([
  undefined, null, {}, { ...a, despachoId: '' }, { ...a, usuarioId: ' ' },
  { ...a, asuntoId: undefined }, { ...a, despachoId: 1 },
])('rechaza contexto incompleto %j antes incluso de adquirir una conexión', async contexto => {
  const connect = vi.fn();
  const fn = vi.fn();
  await expect(conContexto({ connect } as unknown as Pool, contexto as typeof a, fn))
    .rejects.toThrow('Contexto incompleto');
  expect(connect).not.toHaveBeenCalled();
  expect(fn).not.toHaveBeenCalled();
});

test('descarta la conexión si falla también el rollback', async () => {
  const release = vi.fn();
  const query = vi.fn().mockResolvedValueOnce({}).mockResolvedValueOnce({})
    .mockRejectedValue(new Error('fallo al revertir'));
  const pool = { connect: async () => ({ release, query }) } as unknown as Pool;
  await expect(conContexto(pool, a, async () => { throw new Error('cancelar'); }))
    .rejects.toThrow('fallo al revertir');
  expect(release).toHaveBeenCalledWith(true);
});

describe.skipIf(!process.env.DATABASE_URL)('aislamiento del motor', () => {
  let bd: Awaited<ReturnType<typeof crearEntorno>>;
  beforeAll(async () => {
    // Si una mutación elimina la URL, pg no debe recurrir a otro Postgres ni iniciar autenticación.
    vi.stubEnv('PGHOST', resolve('tmp_codex/sin-postgres'));
    bd = await crearEntorno();
    await expect(migrar(bd.url, { ...bd.roles, reid: bd.roles.expediente }))
      .rejects.toThrow('Se requieren dos roles');
    await migrar(bd.url, bd.roles);
    await migrar(bd.url, bd.roles);
    // Solo el dueño provisiona asuntos y asignaciones. Los datos se escriben como aplicación.
    await bd.dueno.query(`
      INSERT INTO expediente.asuntos VALUES ('A','1'),('A','2'),('B','1'),('B','2');
      INSERT INTO expediente.miembros_asunto VALUES
        ('A','1','ana'),('A','1','bea'),('A','2','bea'),('B','1','ana'),('B','2','bea');
    `);
    for (const despachoId of ['A', 'B']) {
      for (const asuntoId of ['1', '2']) {
        const contexto = { despachoId, asuntoId, usuarioId: asuntoId === '1' ? 'ana' : 'bea' };
        for (const [rol, tabla] of tablas) {
          await conContexto(bd[rol], contexto, q => q(
            `INSERT INTO ${tabla} VALUES ($1,$2,$3,$4)`,
            [despachoId, asuntoId, 'id', despachoId + asuntoId],
          ));
        }
      }
    }
  });
  afterAll(async () => {
    vi.unstubAllEnvs();
    await bd?.cerrar();
  });

  const tablas = [
    ['expediente', 'expediente.documentos', 'reid.equivalencias'],
    ['reid', 'reid.equivalencias', 'expediente.documentos'],
  ] as const;

  test('por defecto cada pool reutiliza una sola conexión', () => {
    for (const pool of [bd.dueno, bd.expediente, bd.reid]) expect(pool.options.max).toBe(1);
  });

  test('todas las tablas del motor tienen RLS habilitada y forzada', async () => {
    const { rows } = await bd.expediente.query(`
      SELECT nspname || '.' || relname AS tabla, relrowsecurity, relforcerowsecurity
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE nspname IN ('expediente','reid') AND relkind = 'r'`);
    expect(rows.map(r => r.tabla)).toEqual(expect.arrayContaining([
      'expediente.asuntos', 'expediente.documentos', 'expediente.miembros_asunto', 'reid.equivalencias',
    ]));
    for (const fila of rows) expect(fila).toMatchObject({ relrowsecurity: true, relforcerowsecurity: true });
  });

  test('solo se ve el asunto y la asignación propia, sin recursión ni autoalta', async () => {
    const pool = bd.expediente;
    await conContexto(pool, a, async q => {
      expect((await q('SELECT * FROM expediente.asuntos', [])).rows)
        .toEqual([{ despacho_id: 'A', expediente_id: '1' }]);
      expect((await q('SELECT * FROM expediente.miembros_asunto', [])).rows)
        .toEqual([{ despacho_id: 'A', expediente_id: '1', usuario_id: 'ana' }]);
    });
    await conContexto(pool, otro, async q => {
      for (const tabla of ['asuntos', 'miembros_asunto']) {
        expect((await q(`SELECT * FROM expediente.${tabla}`, [])).rows).toEqual([]);
      }
    });
    await expect(conContexto(pool, otro, q => q(
      'INSERT INTO expediente.miembros_asunto VALUES ($1,$2,$3)', ['A','2','ana'],
    ))).rejects.toMatchObject(denegado);
    await expect(conContexto(bd.reid, a, q => q('SELECT * FROM expediente.miembros_asunto', [])))
      .rejects.toMatchObject(denegado);
  });

  for (const [rol, tabla, ajena] of tablas) {
    const insertar = `INSERT INTO ${tabla} VALUES ($1,$2,'nuevo','dato')`;
    const leer = `SELECT contenido FROM ${tabla}`;

    test(`${rol} inicia sesión sin privilegios y no puede consultar el otro esquema`, async () => {
      await conContexto(bd[rol], a, async q => {
        const { rows } = await q(`SELECT current_user, session_user, rolsuper, rolbypassrls
          FROM pg_roles WHERE rolname = current_user`, []);
        expect(rows).toEqual([{ current_user: bd.roles[rol], session_user: bd.roles[rol],
          rolsuper: false, rolbypassrls: false }]);
      });
      await expect(conContexto(bd[rol], a, q => q(`SELECT * FROM ${ajena}`, [])))
        .rejects.toMatchObject(denegado);
    });

    test(`${rol} aísla despacho y asunto incluso con identificadores repetidos`, async () => {
      const pool = bd[rol];
      for (const [ctx, esperado] of [
        [a, 'A1'], [{ ...a, despachoId: 'B' }, 'B1'], [{ ...otro, usuarioId: 'bea' }, 'A2'],
      ] as const) {
        expect((await conContexto(pool, ctx, q => q(leer, []))).rows).toEqual([{ contenido: esperado }]);
      }
      for (const destino of [['B','1'], ['A','2']]) {
        const filtro = 'WHERE despacho_id=$1 AND expediente_id=$2';
        await conContexto(pool, a, async q => {
          expect((await q(`UPDATE ${tabla} SET contenido='x' ${filtro}`, destino)).rowCount).toBe(0);
          expect((await q(`DELETE FROM ${tabla} ${filtro}`, destino)).rowCount).toBe(0);
        });
        await expect(conContexto(pool, a, q => q(insertar, destino))).rejects.toMatchObject(denegado);
        await expect(conContexto(pool, a, q => q(
          `UPDATE ${tabla} SET despacho_id=$1, expediente_id=$2, id='movido'`, destino,
        ))).rejects.toMatchObject(denegado);
      }
    });

    test(`${rol} exige pertenencia incluso al escribir en el asunto seleccionado`, async () => {
      const pool = bd[rol];
      await conContexto(pool, otro, async q => {
        expect((await q(leer, [])).rows).toEqual([]);
        expect((await q(`UPDATE ${tabla} SET contenido='x'`, [])).rowCount).toBe(0);
        expect((await q(`DELETE FROM ${tabla}`, [])).rowCount).toBe(0);
      });
      await expect(conContexto(pool, otro, q => q(insertar, ['A','2']))).rejects.toMatchObject(denegado);
    });

    test(`${rol} sin contexto o con una dimensión ausente no hay acceso`, async () => {
      const pool = bd[rol];
      expect((await pool.query(leer)).rows).toEqual([]);
      await expect(pool.query(insertar, ['A','1'])).rejects.toMatchObject(denegado);
      const cliente = await pool.connect();
      try {
        const datos = [['despacho','A'], ['usuario','ana'], ['asunto','1']];
        for (const ausente of datos) {
          await cliente.query('BEGIN');
          try {
            for (const par of datos.filter(p => p !== ausente)) {
              await cliente.query('SELECT set_config($1,$2,true)', [`app.${par[0]}_id`, par[1]]);
            }
            expect((await cliente.query(leer)).rows).toEqual([]);
            await expect(cliente.query(insertar, ['A','1'])).rejects.toMatchObject(denegado);
          } finally {
            await cliente.query('ROLLBACK');
          }
        }
      } finally {
        cliente.release();
      }
    });

    test(`${rol} la consulta parametrizada admite una sola sentencia`, async () => {
      await expect(conContexto(bd[rol], a, q => q('SELECT 1; SELECT 2', [])))
        .rejects.toMatchObject({ code: '42601' });
    });

    test(`${rol} confirma, revierte y caduca la consulta al devolver la conexión`, async () => {
      const pool = bd[rol];
      let retenida: Consulta;
      const pid = `SELECT pg_backend_pid() AS pid,
        nullif(current_setting('app.despacho_id', true),'') AS despacho,
        nullif(current_setting('app.usuario_id', true),'') AS usuario,
        nullif(current_setting('app.asunto_id', true),'') AS asunto`;
      const inicio = await pool.query(pid);
      expect(inicio.rows[0]).toMatchObject({ despacho: null, usuario: null, asunto: null });
      await conContexto(pool, a, async q => {
        expect(typeof q).toBe('function');
        expect(q).not.toHaveProperty('query');
        retenida = q;
        expect((await q(pid, [])).rows).toEqual([
          { pid: inicio.rows[0].pid, despacho: 'A', usuario: 'ana', asunto: '1' },
        ]);
        await q(insertar, ['A','1']);
      });
      expect((await pool.query(pid)).rows).toEqual(inicio.rows);
      expect((await pool.query(leer)).rows).toEqual([]);
      await conContexto(pool, a, async q => {
        await expect(retenida(leer, [])).rejects.toThrow('Consulta fuera de la transacción');
        expect((await q(`DELETE FROM ${tabla} WHERE id=$1`, ['nuevo'])).rowCount).toBe(1);
      });
      await expect(conContexto(pool, a, async q => {
        await q(insertar, ['A','1']);
        throw new Error('cancelar');
      })).rejects.toThrow('cancelar');
      expect((await pool.query(pid)).rows).toEqual(inicio.rows);
      expect((await pool.query(leer)).rows).toEqual([]);
      expect((await conContexto(pool, a, q => q(leer, []))).rows).toEqual([{ contenido: 'A1' }]);
    });
  }
});
