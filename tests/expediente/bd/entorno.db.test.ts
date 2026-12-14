// NUEVO-PORQUE: observar en Postgres dos barridos en espera sin depender de una carrera del catálogo.
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { expect, test, vi } from 'vitest';
import { crearEntorno, mantenimiento } from './entorno';

type Entorno = Awaited<ReturnType<typeof crearEntorno>>;

async function candados(control: pg.Client, marca: string) {
  const { rows } = await control.query<{ pid: number; granted: boolean | null }>(`
    SELECT a.pid, l.granted FROM pg_stat_activity a
    LEFT JOIN pg_locks l ON l.pid = a.pid AND l.database = a.datid
      AND l.locktype = 'advisory' AND l.classid = 185273099 AND l.objid = 56
      AND l.objsubid = 2 AND l.mode = 'ExclusiveLock'
    WHERE a.datname = current_database() AND a.application_name = $1
    ORDER BY a.pid
  `, [marca]);
  return rows;
}

async function contarRoles(control: pg.Client, roles: string[]) {
  return (await control.query('SELECT 1 FROM pg_roles WHERE rolname = ANY($1)', [roles])).rowCount;
}

async function comprobarBases(entornos: Entorno[]) {
  const bases = await Promise.all(entornos.map(async ({ dueno }) => {
    const { rows } = await dueno.query<{ base: string }>('SELECT current_database() AS base');
    return rows[0]!.base;
  }));
  expect(new Set(bases).size).toBe(2);
  expect(bases).toEqual(entornos.map(e => new URL(e.url).pathname.slice(1)));
}

async function limpiar(control: pg.Client, sembrados: string[], entornos: Entorno[]) {
  const cierres = await Promise.allSettled(entornos.map(e => e.cerrar()));
  await control.query(`DROP ROLE IF EXISTS ${sembrados.join(', ')}`);
  const bases = entornos.map(e => new URL(e.url).pathname.slice(1));
  const roles = entornos.flatMap(e => Object.values(e.roles));
  const restos = await control.query('SELECT 1 FROM pg_database WHERE datname = ANY($1)', [bases]);
  for (const cierre of cierres) if (cierre.status === 'rejected') throw cierre.reason;
  expect(restos.rowCount).toBe(0);
  expect(await contarRoles(control, [...sembrados, ...roles])).toBe(0);
}

test.skipIf(!process.env.DATABASE_URL)('serializa solo el barrido de dos entornos del motor', async () => {
  const control = new pg.Client({ connectionString: mantenimiento().href, lock_timeout: 10000 });
  const sufijo = `${Date.now() - 7200000}_${randomBytes(8).toString('hex')}`;
  const marca = 'barrido_' + sufijo;
  const roles = ['motor_expediente_' + sufijo, 'motor_reid_' + sufijo];
  let sembrados = false;
  let administradores: number[];
  let arranques: Promise<PromiseSettledResult<Entorno>[]> = Promise.resolve([]);
  await control.connect();
  try {
    await control.query('SELECT pg_advisory_lock(185273099, 56)');
    try {
      await control.query(roles.map(rol => `CREATE ROLE ${rol} NOLOGIN`).join('; '));
      sembrados = true;
      expect(await contarRoles(control, roles)).toBe(2);
      vi.stubEnv('PGAPPNAME', marca);
      // Si una regresión retiene el candado hasta cerrar, el segundo arranque debe poder fallar.
      vi.stubEnv('PGOPTIONS', '-c lock_timeout=12000');
      arranques = Promise.allSettled([crearEntorno(), crearEntorno()]);
      administradores = await vi.waitFor(async () => {
        const sesiones = await candados(control, marca);
        expect(sesiones.map(s => s.granted), 'dos administradores esperando el barrido').toEqual([false, false]);
        return sesiones.map(s => s.pid);
      }, { timeout: 4000 });
      expect(await contarRoles(control, roles)).toBe(2);
    } finally {
      await control.query('SELECT pg_advisory_unlock(185273099, 56)');
    }

    const entornos = (await arranques).map(resultado => {
      if (resultado.status === 'rejected') throw resultado.reason;
      return resultado.value;
    });
    expect(await contarRoles(control, roles)).toBe(0);
    await comprobarBases(entornos);
    expect(await candados(control, marca)).toEqual(administradores.map(pid => ({ pid, granted: null })));
  } finally {
    vi.unstubAllEnvs();
    try {
      const obtenidos = (await arranques).flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
      if (sembrados) await limpiar(control, roles, obtenidos);
    } finally {
      await control.end();
    }
  }
}, 30000);
