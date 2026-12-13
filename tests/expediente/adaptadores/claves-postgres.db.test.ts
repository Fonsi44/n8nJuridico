// NUEVO-PORQUE: restaurar solo sobres y consultar las marcas vivas en otra base con RLS.
import { randomBytes, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import pg from 'pg';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { clavesPostgres } from '../../../src/expediente/adaptadores/claves-postgres';
import { conContexto, type Contexto } from '../../../src/expediente/bd/conexion';
import { migrar } from '../../../src/expediente/bd/migrar';
import * as sobre from '../../../src/expediente/claves/sobre';
import { crearEntorno } from '../bd/entorno';

type Entorno = Awaited<ReturnType<typeof crearEntorno>>;
type Servicio = ReturnType<typeof clavesPostgres>;
type Fila = { id_maestra: string, contenido: Buffer, equivalencias: Buffer };
const ausente = /^Asunto no disponible$/;
const asunto = (asuntoId: string, despachoId = 'A'): Contexto => ({ despachoId, asuntoId, usuarioId: 'ana' });
const par = (c: Contexto) => [c.despachoId, c.asuntoId];
const filtro = 'WHERE despacho_id=$1 AND expediente_id=$2';

async function preparar(bd: Entorno) {
  await migrar(bd.url, bd.roles);
  await bd.dueno.query(`
    INSERT INTO expediente.asuntos
      SELECT despacho, n::text FROM (VALUES ('A'),('B')) d(despacho), generate_series(1,20) n;
    INSERT INTO expediente.miembros_asunto
      SELECT despacho_id, expediente_id, 'ana' FROM expediente.asuntos;
  `);
}

describe.skipIf(!process.env.DATABASE_URL)('sobres y registro en bases independientes', () => {
  let almacen: Entorno;
  let registro: Entorno;
  const maestra = { id: randomUUID(), clave: randomBytes(32) };
  const servicio = (c: Contexto) => clavesPostgres(almacen.expediente, registro.expediente, c, maestra);
  const sobres = (c: Contexto, bd = almacen) => bd.dueno.query<Fila>(
    'SELECT id_maestra, contenido, equivalencias FROM expediente.claves_envueltas ' + filtro, par(c));
  const marcas = (c: Contexto, bd = registro) => bd.dueno.query(
    'SELECT marcado_en FROM expediente.registro_borrados ' + filtro, par(c));

  const leidas: Buffer[] = [];
  async function leer(s: Servicio, tipo: sobre.TipoClave = 'contenido') {
    const clave = await s.obtener(tipo);
    leidas.push(clave);
    expect(clave.length).toBe(32);
    return clave;
  }
  afterEach(() => {
    for (const clave of leidas.splice(0)) clave.fill(0);
    vi.restoreAllMocks();
  });

  beforeAll(async () => {
    vi.stubEnv('PGHOST', resolve('tmp_codex/sin-postgres'));
    almacen = await crearEntorno({ conexiones: 2 });
    registro = await crearEntorno({ conexiones: 2 });
    await preparar(almacen);
    await preparar(registro);
  });

  afterAll(async () => {
    maestra.clave.fill(0);
    vi.unstubAllEnvs();
    try {
      await registro?.cerrar();
    } finally {
      await almacen?.cerrar();
    }
  });

  test('dos claves independientes, autenticadas y recuperables tras cambiar de instancia', async () => {
    const c = asunto('1');
    const entrada = { ...c };
    const s = servicio(entrada);
    entrada.asuntoId = '2';
    await s.crear();
    const contenido = await leer(s);
    const equivalencias = await leer(s, 'equivalencias');
    expect(contenido.equals(equivalencias)).toBe(false);
    const otra = servicio(c);
    expect((await leer(otra)).equals(contenido)).toBe(true);
    expect((await leer(otra, 'equivalencias')).equals(equivalencias)).toBe(true);
    const fila = (await sobres(c)).rows[0]!;
    expect(fila.id_maestra === maestra.id).toBe(true);
    for (const tipo of ['contenido', 'equivalencias'] as const) {
      expect(fila[tipo].length).toBeGreaterThan(32);
      const abierta = sobre.desenvolver(maestra, { despacho: 'A', expediente: '1', tipo },
        { idMaestra: fila.id_maestra, sobre: fila[tipo] });
      leidas.push(abierta);
      expect(abierta.equals(tipo === 'contenido' ? contenido : equivalencias)).toBe(true);
    }
    expect((await sobres(c, registro)).rowCount).toBe(0);
    await expect(s.obtener('otro' as sobre.TipoClave)).rejects.toThrow(/^Tipo de clave inválido$/);
    await expect(leer(servicio(asunto('2')))).rejects.toThrow(ausente);
  });

  test('el alta concurrente tiene un solo ganador y no reemplaza el par', async () => {
    const c = asunto('3');
    const resultados = await Promise.allSettled([servicio(c).crear(), servicio(c).crear()]);
    expect(resultados.map(r => r.status).sort()).toEqual(['fulfilled', 'rejected']);
    const antes = await leer(servicio(c));
    await expect(servicio(c).crear()).rejects.toThrow(/^Ya existen claves$/);
    expect((await leer(servicio(c))).equals(antes)).toBe(true);
    expect((await sobres(c)).rowCount).toBe(1);
  });

  test('una segunda envoltura fallida limpia las dos claves y no inserta medio par', async () => {
    const c = asunto('4');
    const temporales: Buffer[] = [];
    const envolver = sobre.envolver;
    vi.spyOn(sobre, 'envolver').mockImplementation((m, ctx, clave) => {
      temporales.push(clave);
      if (ctx.tipo === 'equivalencias') throw new Error(m.id);
      return envolver(m, ctx, clave);
    });
    await expect(servicio(c).crear()).rejects.toThrow(/^Operación de claves fallida$/);
    expect(temporales.length).toBe(2);
    expect(temporales.every(b => b.equals(Buffer.alloc(32)))).toBe(true);
    expect((await sobres(c)).rowCount).toBe(0);
  });

  async function denegado(s: Servicio) {
    await expect(s.crear()).rejects.toThrow(ausente);
    await expect(leer(s)).rejects.toThrow(ausente);
    await expect(s.marcar()).rejects.toThrow(ausente);
    await expect(s.aplicarBorrado()).rejects.toThrow(ausente);
    await expect(s.borrar()).rejects.toThrow(ausente);
  }

  test('ausencia, no miembro y rol reid son indistinguibles en ambos destinos', async () => {
    const c = asunto('5');
    await servicio(c).crear();
    await denegado(servicio(asunto('ausente')));
    await denegado(servicio({ ...c, usuarioId: 'otra' }));
    await denegado(clavesPostgres(almacen.reid, registro.expediente, c, maestra));
    await denegado(clavesPostgres(almacen.expediente, registro.reid, c, maestra));
    expect((await marcas(c)).rowCount).toBe(0);
    await leer(servicio(c));
  });

  test.each(['almacén', 'registro'])('perder la asignación solo en %s impide operar', async destino => {
    const c = asunto(destino === 'almacén' ? '6' : '7');
    const s = servicio(c);
    await s.crear();
    const bd = destino === 'almacén' ? almacen : registro;
    await bd.dueno.query('DELETE FROM expediente.miembros_asunto ' + filtro, par(c));
    await denegado(s);
    expect((await sobres(c)).rowCount).toBe(1);
    expect((await marcas(c)).rowCount).toBe(0);
  });

  test('ni siquiera dos pools diferentes pueden usar la misma base', async () => {
    const c = asunto('8');
    await servicio(c).crear();
    const otro = new pg.Pool({
      connectionString: almacen.expediente.options.connectionString, max: 1, connectionTimeoutMillis: 250,
    });
    try {
      for (const pool of [otro, almacen.expediente]) {
        const s = clavesPostgres(otro, pool, c, maestra);
        await expect(leer(s)).rejects.toThrow(/^Destinos de claves inválidos$/);
        await expect(s.marcar()).rejects.toThrow(/^Destinos de claves inválidos$/);
      }
    } finally {
      await otro.end();
    }
    expect((await marcas(c, almacen)).rowCount).toBe(0);
  });

  test.each([pg.types.builtins.INET, pg.types.builtins.INT4, pg.types.builtins.BOOL])(
    'un resultado incompleto del registro (tipo SQL %i) nunca acredita ausencia', async oid => {
      // Solo esta conexión pierde el valor al decodificar la respuesta real del servidor.
      const incompleto = new pg.Pool({
        connectionString: registro.expediente.options.connectionString,
        onConnect: cliente => cliente.setTypeParser(oid, () => null),
      });
      try {
        const s = clavesPostgres(almacen.expediente, incompleto, asunto('8', 'B'), maestra);
        const error = oid === pg.types.builtins.BOOL ? /^Operación de claves fallida$/ : /^Destinos de claves inválidos$/;
        await expect(s.aplicarBorrado()).rejects.toThrow(error);
      } finally {
        await incompleto.end();
      }
    });

  test('sin permiso de lectura del registro no se interpreta que falta la marca', async () => {
    const c = asunto('9');
    const s = servicio(c);
    await s.crear();
    await s.marcar();
    const rol = registro.roles.expediente;
    await registro.dueno.query(`REVOKE SELECT ON expediente.registro_borrados FROM ${rol}`);
    try {
      await expect(leer(s)).rejects.toThrow(ausente);
      await expect(s.aplicarBorrado()).rejects.toThrow(ausente);
      await expect(servicio(asunto('10')).crear()).rejects.toThrow(ausente);
    } finally {
      await registro.dueno.query(`GRANT SELECT ON expediente.registro_borrados TO ${rol}`);
    }
    expect((await sobres(c)).rowCount).toBe(1);
    expect((await sobres(asunto('10'))).rowCount).toBe(0);
    await s.borrar();
  });

  test('sin marca no borra, no registra y conserva el sobre', async () => {
    const c = asunto('11');
    const s = servicio(c);
    await s.crear();
    const antes = await leer(s);
    expect(await s.aplicarBorrado()).toBe(false);
    await expect(s.borrar()).rejects.toThrow(ausente);
    expect((await marcas(c)).rowCount).toBe(0);
    expect((await leer(s)).equals(antes)).toBe(true);
  });

  test('marcar sin sobre es idempotente y solo deja fecha en el registro', async () => {
    const c = asunto('12');
    await servicio(c).marcar();
    const fecha = (await marcas(c)).rows[0]!.marcado_en;
    expect(fecha).toBeInstanceOf(Date);
    await servicio(c).marcar();
    expect((await marcas(c)).rows).toEqual([{ marcado_en: fecha }]);
    expect((await marcas(c, almacen)).rowCount).toBe(0);
    await expect(servicio(c).crear()).rejects.toThrow(ausente);
    expect(await servicio(c).aplicarBorrado()).toBe(true);
  });

  test('no confirma una marca que el servidor no guardó', async () => {
    const c = asunto('19');
    await registro.dueno.query(`
      CREATE FUNCTION omitir() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NULL; END $$;
      CREATE TRIGGER impedir BEFORE INSERT ON expediente.registro_borrados
        FOR EACH ROW EXECUTE FUNCTION omitir()`);
    try {
      await expect(servicio(c).marcar()).rejects.toThrow(/^Operación de claves fallida$/);
      expect((await marcas(c)).rowCount).toBe(0);
    } finally {
      await registro.dueno.query('DROP TRIGGER impedir ON expediente.registro_borrados; DROP FUNCTION omitir()');
    }
  });

  test('un sobre intercambiado no entrega material ni expone errores criptográficos', async () => {
    const c = asunto('20');
    await servicio(c).crear();
    await almacen.dueno.query('UPDATE expediente.claves_envueltas SET contenido=equivalencias ' + filtro, par(c));
    await expect(leer(servicio(c))).rejects.toThrow(/^Operación de claves fallida$/);
  });

  test('restaurar solo el par antiguo exige reaplicar la marca viva antes de servir', async () => {
    const c = asunto('13');
    const s = servicio(c);
    await s.crear();
    const otros = [servicio(asunto('13', 'B')), servicio(asunto('14'))];
    const previas = [];
    for (const otro of otros) {
      await otro.crear();
      const clave = await leer(otro);
      expect(clave.equals(await leer(s))).toBe(false);
      previas.push(clave);
    }
    const copia = (await sobres(c)).rows[0]!;
    async function restaurar() {
      await almacen.dueno.query(`INSERT INTO expediente.claves_envueltas
        (despacho_id, expediente_id, id_maestra, contenido, equivalencias) VALUES ($1,$2,$3,$4,$5)`,
      [...par(c), copia.id_maestra, copia.contenido, copia.equivalencias]);
    }
    await s.marcar();
    expect((await sobres(c)).rowCount).toBe(1);
    await s.borrar();
    expect((await sobres(c)).rowCount).toBe(0);
    await restaurar();
    for (let vez = 0; vez < 2; vez++) {
      expect(await servicio(c).aplicarBorrado()).toBe(true);
      expect((await sobres(c)).rowCount).toBe(0);
      expect((await marcas(c)).rowCount).toBe(1);
    }
    for (const intentar of [() => leer(s), () => s.crear()]) {
      await restaurar();
      await expect(intentar()).rejects.toThrow(ausente);
      expect((await sobres(c)).rowCount).toBe(0);
      expect((await marcas(c)).rowCount).toBe(1);
    }
    for (const [i, otro] of otros.entries()) expect((await leer(otro)).equals(previas[i]!)).toBe(true);
  });

  test('un DELETE sin efecto no acredita la purga, conserva la marca y permite reintentar', async () => {
    const c = asunto('15');
    const s = servicio(c);
    await s.crear();
    await s.marcar();
    await almacen.dueno.query(`
      CREATE FUNCTION omitir() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RETURN NULL; END $$;
      CREATE TRIGGER impedir BEFORE DELETE ON expediente.claves_envueltas
        FOR EACH ROW EXECUTE FUNCTION omitir()`);
    try {
      await expect(s.borrar()).rejects.toThrow(/^Operación de claves fallida$/);
      await expect(leer(s)).rejects.toThrow(/^Operación de claves fallida$/);
      expect((await sobres(c)).rowCount).toBe(1);
      expect((await marcas(c)).rowCount).toBe(1);
    } finally {
      await almacen.dueno.query('DROP TRIGGER impedir ON expediente.claves_envueltas; DROP FUNCTION omitir()');
    }
    await servicio(c).borrar();
    await s.borrar();
    expect((await sobres(c)).rowCount).toBe(0);
    expect((await marcas(c)).rowCount).toBe(1);
  });

  test('crear en carrera con marcar y borrar no deja un par recuperable', async () => {
    const c = asunto('16');
    const s = servicio(c);
    const [, borrado] = await Promise.allSettled([
      s.crear(), servicio(c).marcar().then(() => servicio(c).borrar()),
    ]);
    expect(borrado.status).toBe('fulfilled');
    expect((await marcas(c)).rowCount).toBe(1);
    expect((await sobres(c)).rowCount).toBe(0);
    await expect(leer(s)).rejects.toThrow(ausente);
    await expect(s.crear()).rejects.toThrow(ausente);
  });

  test.each([false, true])('obtener espera el bloqueo sin servir una vista antigua (lectura repetible %s)', async repetible => {
    const c = asunto('17', repetible ? 'B' : 'A');
    await servicio(c).crear();
    const lector = new pg.Pool({
      connectionString: registro.expediente.options.connectionString,
      onConnect: async cliente => {
        if (repetible) await cliente.query('SET SESSION CHARACTERISTICS AS TRANSACTION ISOLATION LEVEL REPEATABLE READ');
      },
    });
    let abierto = false;
    const adquirir = () => { abierto = true; };
    almacen.expediente.on('acquire', adquirir);
    let lectura: Promise<PromiseSettledResult<Buffer>[]> | undefined;
    try {
      await conContexto(registro.expediente, c, async q => {
        await q('SELECT pg_advisory_xact_lock(hashtext($1),hashtext($2))', par(c));
        await q('INSERT INTO expediente.registro_borrados (despacho_id, expediente_id) VALUES ($1,$2)', par(c));
        lectura = Promise.allSettled([leer(clavesPostgres(almacen.expediente, lector, c, maestra))]);
        await expect.poll(async () => (await registro.dueno.query(`
          SELECT 1 FROM pg_locks WHERE locktype='advisory' AND NOT granted
          AND database=(SELECT oid FROM pg_database WHERE datname=current_database())`)).rowCount).toBe(1);
        expect(abierto).toBe(false);
      });
    } finally {
      almacen.expediente.off('acquire', adquirir);
      await lectura;
      await lector.end();
    }
    expect((await lectura!)[0]!.status).toBe('rejected');
    if (repetible) await servicio(c).borrar();
    expect((await sobres(c)).rowCount).toBe(0);
  });

  test('RLS filtra lecturas sin WHERE y rechaza escrituras en otro asunto', async () => {
    const c = asunto('18');
    await servicio(c).crear();
    await servicio(c).marcar();
    for (const [bd, tabla] of [[almacen, 'claves_envueltas'], [registro, 'registro_borrados']] as const) {
      const leerTodo = (ctx: Contexto) => conContexto(bd.expediente, ctx,
        q => q(`SELECT expediente_id FROM expediente.${tabla}`, []));
      expect((await leerTodo(c)).rows).toEqual([{ expediente_id: '18' }]);
      expect((await leerTodo({ ...c, usuarioId: 'otra' })).rows).toEqual([]);
    }
    await expect(conContexto(registro.expediente, c, q => q(
      'INSERT INTO expediente.registro_borrados (despacho_id, expediente_id) VALUES ($1,$2)', ['A', '19'])))
      .rejects.toMatchObject({ code: '42501' });
    await expect(conContexto(almacen.expediente, c, q => q(`
      INSERT INTO expediente.claves_envueltas
      SELECT despacho_id,$1,id_maestra,contenido,equivalencias FROM expediente.claves_envueltas`, ['19'])))
      .rejects.toMatchObject({ code: '42501' });
  });

  test('la migración común fuerza RLS y concede solo las operaciones necesarias', async () => {
    for (const bd of [almacen, registro]) {
      const { rows } = await bd.dueno.query(`
        SELECT relname, relrowsecurity AND relforcerowsecurity AS rls,
          ARRAY(SELECT p FROM unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) p
            WHERE has_table_privilege($1, c.oid, p)) AS permisos,
          has_table_privilege($2, c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') AS reid
        FROM pg_class c WHERE relnamespace = 'expediente'::regnamespace
          AND relname IN ('claves_envueltas','registro_borrados') ORDER BY relname`,
      [bd.roles.expediente, bd.roles.reid]);
      expect(rows).toEqual([
        { relname: 'claves_envueltas', rls: true, permisos: ['SELECT', 'INSERT', 'DELETE'], reid: false },
        { relname: 'registro_borrados', rls: true, permisos: ['SELECT', 'INSERT'], reid: false },
      ]);
    }
  });
});
