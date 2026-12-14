// NUEVO-PORQUE: aislar esquemas fijos y roles de clúster por archivo, también bajo Stryker.
import { randomBytes } from 'node:crypto';
import pg from 'pg';

export function mantenimiento() {
  const url = new URL(process.env.DATABASE_URL!);
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.host !== '127.0.0.1:5433'
    || url.search || url.hash) throw new Error('Se requiere el Postgres Docker de pruebas');
  // La URL de CI puede nombrar chat. Nunca abrir esa base.
  url.pathname = '/postgres';
  return url;
}

function nombres(sufijo: string) {
  return {
    base: 'motor_prueba_' + sufijo,
    expediente: 'motor_expediente_' + sufijo,
    reid: 'motor_reid_' + sufijo,
  };
}

async function borrar(admin: pg.Client, sufijo: string) {
  // Únicos identificadores interpolados: prefijos fijos, milisegundos y 64 bits hexadecimales.
  if (!/^\d{13}_[a-f0-9]{16}$/.test(sufijo)) throw new Error('Sufijo temporal inválido');
  const { base, expediente, reid } = nombres(sufijo);
  await admin.query(`DROP DATABASE IF EXISTS ${base}`);
  await admin.query(`DROP ROLE IF EXISTS ${expediente}, ${reid}`);
}

async function barrer(admin: pg.Client) {
  const { rows } = await admin.query<{ nombre: string }>(`
    SELECT datname AS nombre FROM pg_database WHERE datname LIKE 'motor_prueba_%'
    UNION ALL SELECT rolname FROM pg_roles WHERE rolname LIKE 'motor_%'
  `);
  const caducados = new Set<string>();
  for (const { nombre } of rows) {
    const m = /^motor_(?:prueba|expediente|reid)_(\d{13}_[a-f0-9]{16})$/.exec(nombre);
    const sufijo = m?.[1];
    if (sufijo && Date.now() - Number(sufijo.slice(0, 13)) > 3600000) caducados.add(sufijo);
  }
  for (const sufijo of caducados) {
    const { base, expediente, reid } = nombres(sufijo);
    const activos = await admin.query(`SELECT 1 FROM pg_stat_activity
      WHERE datname=$1 OR usename IN ($2,$3)`, [base, expediente, reid]);
    if (!activos.rowCount) await borrar(admin, sufijo);
  }
}

async function crearRol(admin: pg.Client, url: URL, rol: string, conexiones: number) {
  const { rows } = await admin.query<{ clave: string }>('SELECT pg_temp.rol_motor($1) AS clave', [rol]);
  const acceso = new URL(url);
  acceso.username = rol;
  acceso.password = rows[0]!.clave;
  return new pg.Pool({ connectionString: acceso.href, max: conexiones, connectionTimeoutMillis: 750 });
}

export async function crearEntorno({ conexiones = 1 }: { conexiones?: number } = {}) {
  const url = mantenimiento();
  const admin = new pg.Client({ connectionString: url.href });
  await admin.connect();
  const sufijo = Date.now() + '_' + randomBytes(8).toString('hex');
  const { base, ...roles } = nombres(sufijo);
  url.pathname = '/' + base;
  const dueno = new pg.Pool({ connectionString: url.href, max: 1 });
  const pools = [dueno];
  const prestados = new Set<pg.PoolClient>();
  let creada = false;

  async function aplicacion(rol: string) {
    const pool = await crearRol(admin, url, rol, conexiones);
    pools.push(pool);
    pool.on('acquire', cliente => prestados.add(cliente));
    pool.on('release', (_, cliente) => prestados.delete(cliente));
    return pool;
  }

  async function cerrar() {
    try {
      // Si falla la devolución, pool.end() esperaría indefinidamente y quedarían roles de clúster.
      for (const cliente of prestados) cliente.release(true);
      await Promise.all(pools.map(pool => pool.end()));
      if (creada) await borrar(admin, sufijo);
    } finally {
      await admin.end();
    }
  }

  try {
    // Los roles son de todo el clúster. Cada barrido debe enumerarlos tras terminar el anterior.
    await admin.query('SELECT pg_advisory_lock(185273099, 56)');
    try {
      await barrer(admin);
    } finally {
      await admin.query('SELECT pg_advisory_unlock(185273099, 56)');
    }
    await admin.query(`CREATE DATABASE ${base}`);
    creada = true;
    // La contraseña se genera en el servidor y no aparece en el texto ni en los parámetros SQL.
    await admin.query(`
      CREATE FUNCTION pg_temp.rol_motor(nombre text) RETURNS text LANGUAGE plpgsql AS $$
      DECLARE clave text := gen_random_uuid()::text;
      BEGIN
        EXECUTE format('CREATE ROLE %I LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD %L', nombre, clave);
        RETURN clave;
      END $$`);
    const expediente = await aplicacion(roles.expediente);
    const reid = await aplicacion(roles.reid);
    return { url: url.href, roles, dueno, expediente, reid, cerrar };
  } catch (error) {
    await cerrar();
    throw error;
  }
}
