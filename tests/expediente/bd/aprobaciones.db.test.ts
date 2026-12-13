// NUEVO-PORQUE: probar la revisión humana entre procesos con los permisos reales del motor.
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { repositorioAprobaciones } from '../../../src/expediente/bd/aprobaciones';
import { conContexto, type Contexto } from '../../../src/expediente/bd/conexion';
import { migrar } from '../../../src/expediente/bd/migrar';
import { compuesta, sha256, type Huellas } from '../../../src/expediente/dominio/huellas';
import { crearEntorno } from './entorno';

const texto = 'Contenido sintético revisado';
const h = {
  pasaje: sha256(texto), diccionario: sha256('dic'), politica: sha256('pol'),
  detectores: sha256('v1'), ocr: sha256('ocr'),
};
const revisada = compuesta(h);
const foto = new Map([['p', h]]);
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const claves = Object.keys(h) as (keyof Huellas)[];

describe.skipIf(!process.env.DATABASE_URL)('aprobaciones persistentes', () => {
  let bd: Awaited<ReturnType<typeof crearEntorno>>;
  beforeAll(async () => {
    vi.stubEnv('PGHOST', resolve('tmp_codex/sin-postgres'));
    bd = await crearEntorno({ conexiones: 2 });
    await migrar(bd.url, bd.roles);
    await migrar(bd.url, bd.roles);
  });
  afterAll(async () => {
    vi.unstubAllEnvs();
    await bd?.cerrar();
  });

  async function provisionar(asuntoId: string, despachoId = 'A'): Promise<Contexto> {
    const ids = [despachoId, asuntoId];
    await bd.dueno.query('INSERT INTO expediente.asuntos VALUES ($1,$2)', ids);
    await bd.dueno.query("INSERT INTO expediente.miembros_asunto VALUES ($1,$2,'ana')", ids);
    return { despachoId, asuntoId, usuarioId: 'ana' };
  }

  function repo(c: Contexto) {
    return repositorioAprobaciones(bd.expediente, c);
  }

  test('dos sesiones simultáneas del rol de aplicación', async () => {
    const uno = await bd.expediente.connect();
    try {
      const pid = 'SELECT pg_backend_pid() AS pid';
      const a = await uno.query(pid);
      const b = await bd.expediente.query(pid);
      expect(a.rows[0].pid).not.toBe(b.rows[0].pid);
      expect(bd.expediente.options.max).toBe(2);
      expect(bd.reid.options.max).toBe(2);
      expect(bd.dueno.options.max).toBe(1);
    } finally {
      uno.release();
    }
  });

  test('otra instancia ve la foto y el UUID. Reaprobar el mismo texto conserva el historial', async () => {
    const c = await provisionar('persistencia');
    const r = repo(c);
    expect(await r.leer()).toEqual({ revision: null, vigentes: new Map() });
    const { revision, invalidadas } = await r.actualizar(null, ['b', 'a', 'b'], foto);
    expect(revision).toMatch(uuid);
    expect(invalidadas).toEqual([]);
    const anterior = await repo(c).aprobar(revision, 'p', texto, revisada);
    expect(anterior).toMatch(uuid);
    expect(await repo(c).leer()).toEqual({ revision, vigentes: new Map([['p', anterior]]) });
    expect(await repo(c).vigente('p', anterior, h)).toBe(true);
    await bd.dueno.query('INSERT INTO expediente.miembros_asunto VALUES ($1,$2,$3)',
      [c.despachoId, c.asuntoId, 'bea']);
    const nueva = await repo({ ...c, usuarioId: 'bea' }).aprobar(revision, 'p', texto, revisada);
    expect(nueva).not.toBe(anterior);
    expect(await r.vigente('p', anterior, h)).toBe(false);
    expect(await r.vigente('p', nueva, h)).toBe(true);
    const conjunto = sha256('["a","b"]');
    await conContexto(bd.expediente, c, async q => {
      expect((await q('SELECT documentos, conjunto FROM expediente.estado_aprobacion', [])).rows)
        .toEqual([{ documentos: ['a', 'b'], conjunto }]);
      const { rows } = await q('SELECT * FROM expediente.aprobaciones ORDER BY invalidada_en NULLS LAST', []);
      const comun = {
        despacho_id: 'A', expediente_id: c.asuntoId, pasaje_id: 'p', ...h, conjunto,
        aprobada_en: expect.any(Date),
      };
      expect(rows).toEqual([
        { ...comun, usuario_id: 'ana', aprobacion_id: anterior, invalidada_en: expect.any(Date) },
        { ...comun, usuario_id: 'bea', aprobacion_id: nueva, invalidada_en: null },
      ]);
    });
  });

  const tablas = ['estado_aprobacion', 'huellas_pasaje', 'aprobaciones'];
  const denegado = { code: '42501' };

  test('las tres tablas fuerzan RLS y solo expediente puede ejecutar la validación', async () => {
    const { rows } = await bd.expediente.query(`
      SELECT relname, relrowsecurity, relforcerowsecurity FROM pg_class
      WHERE relnamespace='expediente'::regnamespace AND relkind='r' AND relname=ANY($1)`, [tablas]);
    expect(rows.map(r => r.relname).sort()).toEqual([...tablas].sort());
    for (const fila of rows) expect(fila).toMatchObject({ relrowsecurity: true, relforcerowsecurity: true });
    const permiso = await bd.expediente.query(`
      SELECT provolatile, has_function_privilege($1, oid, 'EXECUTE') AS expediente,
             has_function_privilege($2, oid, 'EXECUTE') AS reid
      FROM pg_proc WHERE oid='expediente.ids_documento_validos(text[])'::regprocedure`,
    [bd.roles.expediente, bd.roles.reid]);
    expect(permiso.rows).toEqual([{ provolatile: 'i', expediente: true, reid: false }]);
  });

  test.each(tablas)('privilegios efectivos por tabla y columna de %s', async tabla => {
    const permitidos = ['SELECT', 'INSERT'];
    if (tabla !== 'aprobaciones') permitidos.push('UPDATE');
    if (tabla === 'huellas_pasaje') permitidos.push('DELETE');
    const { rows } = await bd.expediente.query(`
      SELECT DISTINCT privilegio,
        has_table_privilege($1,attrelid,privilegio) AS tabla,
        has_table_privilege($2,attrelid,privilegio) AS reid
      FROM pg_attribute CROSS JOIN unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE',
        'REFERENCES','TRIGGER','MAINTAIN']) privilegio
      WHERE attrelid=$3::regclass AND attnum>0 AND NOT attisdropped`,
    [bd.roles.expediente, bd.roles.reid, 'expediente.' + tabla]);
    expect(rows.length).toBeGreaterThan(0);
    for (const fila of rows) {
      expect(fila.tabla).toBe(permitidos.includes(fila.privilegio));
      expect(fila.reid).toBe(false);
    }
    const columnas = await bd.expediente.query(`
      SELECT attname, privilegio,
        has_column_privilege($1,attrelid,attnum,privilegio) AS expediente,
        has_column_privilege($2,attrelid,attnum,privilegio) AS reid
      FROM pg_attribute CROSS JOIN unnest(ARRAY['SELECT','INSERT','UPDATE','REFERENCES']) privilegio
      WHERE attrelid=$3::regclass AND attnum>0 AND NOT attisdropped`,
    [bd.roles.expediente, bd.roles.reid, 'expediente.' + tabla]);
    for (const fila of columnas.rows) {
      const invalidar = fila.privilegio === 'UPDATE' && fila.attname === 'invalidada_en';
      expect(fila.expediente).toBe(invalidar || permitidos.includes(fila.privilegio));
      expect(fila.reid).toBe(false);
    }
  });

  function ejecutar(c: Contexto, sql: string, valores: unknown[] = []) {
    return conContexto(bd.expediente, c, q => q(sql, valores));
  }

  test('el rol no borra el estado ni el historial ni modifica otras columnas del historial', async () => {
    const c = await provisionar('permisos');
    for (const tabla of ['estado_aprobacion', 'aprobaciones']) {
      await expect(ejecutar(c, 'DELETE FROM expediente.' + tabla)).rejects.toMatchObject(denegado);
    }
    for (const col of ['despacho_id','expediente_id','aprobacion_id','pasaje_id', ...claves,
      'conjunto','usuario_id','aprobada_en']) {
      await expect(ejecutar(c, `UPDATE expediente.aprobaciones SET ${col}=${col}`))
        .rejects.toMatchObject(denegado);
    }
  });

  const limite = '🟢'.repeat(256);
  const invalidos = [null, '', '   ', limite + 'x'];
  const insertarEstado = `INSERT INTO expediente.estado_aprobacion
    (despacho_id, expediente_id, revision, documentos, conjunto) VALUES ($1,$2,gen_random_uuid(),$3,$4)`;
  const insertarHuellas = `INSERT INTO expediente.huellas_pasaje
    (despacho_id, expediente_id, pasaje_id, pasaje, diccionario, politica, detectores, ocr)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`;
  const insertarHistorial = `INSERT INTO expediente.aprobaciones
    (despacho_id, expediente_id, pasaje_id, pasaje, diccionario, politica, detectores, ocr,
     aprobacion_id, conjunto, usuario_id)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,gen_random_uuid(),$9,'ana')`;

  test('SQL valida incluso el id central del array y cuenta caracteres en ambas tablas de pasajes', async () => {
    const c = await provisionar('sql');
    const par = [c.despachoId, c.asuntoId];
    for (const id of invalidos) {
      await expect(ejecutar(c, insertarEstado, [...par, ['a', id, '🟣'], h.ocr]))
        .rejects.toMatchObject({ code: '23514' });
    }
    for (const documentos of [null, [' '], ['a', 'a'], ['b', 'a']]) {
      await expect(ejecutar(c, insertarEstado, [...par, documentos, h.ocr]))
        .rejects.toMatchObject({ code: documentos ? '23514' : '23502' });
    }
    const docs = ['a', limite, '🟣'];
    const conjunto = sha256(JSON.stringify(docs));
    await ejecutar(c, insertarEstado, [...par, docs, conjunto]);
    for (const id of invalidos) {
      const valores = [...par, id, ...Object.values(h)];
      const error = { code: id === null ? '23502' : '23514' };
      await expect(ejecutar(c, insertarHuellas, valores)).rejects.toMatchObject(error);
      await expect(ejecutar(c, insertarHistorial, [...valores, conjunto])).rejects.toMatchObject(error);
    }
    const validos = [...par, limite, ...Object.values(h)];
    await ejecutar(c, insertarHuellas, validos);
    await ejecutar(c, insertarHistorial, [...validos, conjunto]);
    await expect(ejecutar(c, insertarHistorial, [...validos, conjunto])).rejects.toMatchObject({ code: '23505' });
    for (const clave of claves) {
      const malas = [...par, clave, ...Object.values({ ...h, [clave]: 'A'.repeat(64) })];
      await expect(ejecutar(c, insertarHuellas, malas)).rejects.toMatchObject({ code: '23514' });
      await expect(ejecutar(c, insertarHistorial, [...malas, conjunto])).rejects.toMatchObject({ code: '23514' });
    }
  });

  async function preparar(asunto: string) {
    const c = await provisionar(asunto);
    const r = repo(c);
    const { revision } = await r.actualizar(null, ['a'], foto);
    const id = await r.aprobar(revision, 'p', texto, revisada);
    return { c, r, revision, id };
  }

  test.each(claves)('cambiar solo %s invalida únicamente el pasaje afectado', async clave => {
    const { c, r, revision, id } = await preparar(clave);
    const distinta = { ...h, [clave]: sha256('otra') };
    expect(await r.vigente('p', id, distinta)).toBe(false);
    const dos = await r.actualizar(revision, ['a'], new Map([['p', h], ['q', h]]));
    const q = await r.aprobar(dos.revision, 'q', texto, revisada);
    expect(await r.vigente('q', id, h)).toBe(false);
    const cambio = await repo(c).actualizar(dos.revision, ['a'], new Map([['p', distinta], ['q', h]]));
    expect(cambio.invalidadas).toEqual(['p']);
    expect(await r.leer()).toEqual({ revision: cambio.revision, vigentes: new Map([['q', q]]) });
    expect(await r.vigente('p', id, h)).toBe(false);
    expect(await r.vigente('q', q, h)).toBe(true);
    await expect(r.aprobar(cambio.revision, 'p', texto, revisada)).rejects.toThrow('Revisión inválida');
  });

  test('retirar y reponer pasajes o documentos no recupera autorizaciones', async () => {
    const c = await provisionar('retiradas');
    const r = repo(c);
    const pasajes = new Map([['z', h], ['a', h], ['m', h]]);
    const uno = await r.actualizar(null, ['d', 'b'], pasajes);
    const z = await r.aprobar(uno.revision, 'z', texto, revisada);
    const a = await r.aprobar(uno.revision, 'a', texto, revisada);
    const dos = await r.actualizar(uno.revision, ['b', 'd', 'b'], pasajes);
    expect(dos.revision).not.toBe(uno.revision);
    expect(dos.invalidadas).toEqual([]);
    expect(await r.vigente('z', z, h)).toBe(true);
    const tres = await r.actualizar(dos.revision, ['b', 'd'], new Map([['z', h]]));
    expect(tres.invalidadas).toEqual(['a']);
    await expect(r.aprobar(tres.revision, 'a', texto, revisada)).rejects.toThrow('Revisión inválida');
    const cuatro = await r.actualizar(tres.revision, ['b', 'd'], pasajes);
    expect(await r.vigente('a', a, h)).toBe(false);
    await r.aprobar(cuatro.revision, 'a', texto, revisada);
    const cinco = await r.actualizar(cuatro.revision, ['b'], pasajes);
    expect(cinco.invalidadas).toEqual(['a', 'z']);
    await r.aprobar(cinco.revision, 'm', texto, revisada);
    const seis = await r.actualizar(cinco.revision, ['d', 'b'], pasajes);
    expect(seis.invalidadas).toEqual(['m']);
    expect(await r.vigente('z', z, h)).toBe(false);
    expect((await r.leer()).vigentes.size).toBe(0);
    expect((await ejecutar(c, 'SELECT * FROM expediente.aprobaciones WHERE invalidada_en IS NOT NULL')).rowCount).toBe(4);
  });

  test('las invalidaciones se ordenan como cadenas JS, sin depender del orden de Postgres', async () => {
    const r = repo(await provisionar('orden'));
    const ids = ['\ue000', '🟢', 'p'];
    const pasajes = new Map(ids.map(id => [id, h]));
    const { revision } = await r.actualizar(null, [], pasajes);
    for (const id of ids) await r.aprobar(revision, id, texto, revisada);
    const baja = await r.actualizar(revision, [], new Map());
    expect(baja.invalidadas).toEqual(['p', '🟢', '\ue000']);
  });

  test('revisiones obsoletas, texto o revisión humana incorrectos no modifican el historial', async () => {
    const { c, r, revision, id } = await preparar('errores');
    await expect(r.actualizar(null, [], new Map())).rejects.toThrow('Revisión obsoleta');
    await expect(r.actualizar(id, ['b'], foto)).rejects.toThrow('Revisión obsoleta');
    await expect(r.aprobar(id, 'p', texto, revisada)).rejects.toThrow('Revisión obsoleta');
    await expect(r.aprobar(revision, 'p', 'falso', revisada)).rejects.toThrow('Revisión inválida');
    await expect(r.aprobar(revision, 'p', texto, h.pasaje)).rejects.toThrow('Revisión inválida');
    const rota = { ...h, ocr: 'incorrecta' };
    await expect(r.actualizar(revision, [], new Map([['p', rota]]))).rejects.toThrow('Huella inválida');
    expect(await r.leer()).toEqual({ revision, vigentes: new Map([['p', id]]) });
    expect((await ejecutar(c, 'SELECT * FROM expediente.aprobaciones')).rowCount).toBe(1);
    expect(await r.vigente('p', 'sin-uuid', h)).toBe(false);
  });

  test('el repositorio valida cada id y conserva los espacios y los caracteres suplementarios', async () => {
    const c = await provisionar('ids');
    const r = repo(c);
    const docs = [' a ', limite, '🟣'];
    const { revision } = await r.actualizar(null, docs, new Map([[limite, h], [' p ', h]]));
    const vigente = await r.aprobar(revision, limite, texto, revisada);
    expect(await r.vigente(limite, vigente, h)).toBe(true);
    expect((await ejecutar(c, 'SELECT documentos FROM expediente.estado_aprobacion')).rows)
      .toEqual([{ documentos: docs }]);
    await r.aprobar(revision, ' p ', texto, revisada);
    await expect(r.aprobar(revision, 'p', texto, revisada)).rejects.toThrow('Revisión inválida');
    for (const id of [...invalidos, 7, '\ud800'] as string[]) {
      await expect(r.actualizar(revision, ['a', id, 'b'], foto)).rejects.toThrow('Id inválido');
      await expect(r.actualizar(revision, [], new Map([[id, h]]))).rejects.toThrow('Id inválido');
      await expect(r.aprobar(revision, id, texto, revisada)).rejects.toThrow('Id inválido');
      await expect(r.vigente(id, vigente, h)).rejects.toThrow('Id inválido');
    }
    expect((await r.leer()).revision).toBe(revision);
  });

  test('instantáneas de contexto, documentos, pasajes y huellas antes de esperar', async () => {
    const c = await provisionar('copias');
    const mutable = { ...c };
    const huellas = { ...h };
    const docs = ['a'];
    const mapa = new Map([['p', huellas]]);
    const actualizacion = repo(mutable).actualizar(null, docs, mapa);
    mutable.asuntoId = 'ajeno';
    huellas.politica = sha256('cambio');
    docs.push('b');
    mapa.clear();
    const { revision } = await actualizacion;
    const usuario = { ...c };
    const aprobacion = repo(usuario).aprobar(revision, 'p', texto, revisada);
    usuario.usuarioId = 'bea';
    const id = await aprobacion;
    const ahora = { ...h };
    const consulta = repo(c).vigente('p', id, ahora);
    ahora.ocr = sha256('cambio');
    expect(await consulta).toBe(true);
    expect((await ejecutar(c, 'SELECT usuario_id FROM expediente.aprobaciones')).rows).toEqual([{ usuario_id: 'ana' }]);
    expect((await repo(c).actualizar(revision, ['a'], foto)).invalidadas).toEqual([]);
  });

  test('vigente coteja también el estado y las huellas almacenadas en cada consulta', async () => {
    const { c, r, id, revision } = await preparar('cotejo');
    await ejecutar(c, 'UPDATE expediente.estado_aprobacion SET documentos=$1', [['otro']]);
    expect(await r.vigente('p', id, h)).toBe(false);
    expect(await r.leer()).toEqual({ revision, vigentes: new Map() });
    await expect(r.aprobar(revision, 'p', texto, revisada)).rejects.toThrow('Revisión inválida');
    await ejecutar(c, 'UPDATE expediente.estado_aprobacion SET documentos=$1', [['a']]);
    await ejecutar(c, 'UPDATE expediente.estado_aprobacion SET conjunto=$1', [h.ocr]);
    expect(await r.vigente('p', id, h)).toBe(false);
    await ejecutar(c, 'UPDATE expediente.estado_aprobacion SET conjunto=$1', [sha256('["a"]')]);
    for (const clave of claves) {
      const cambiada = sha256('otra');
      await ejecutar(c, `UPDATE expediente.huellas_pasaje SET ${clave}=$1`, [cambiada]);
      expect(await r.vigente('p', id, h)).toBe(false);
      expect(await r.vigente('p', id, { ...h, [clave]: cambiada })).toBe(false);
      await ejecutar(c, `UPDATE expediente.huellas_pasaje SET ${clave}=$1`, [h[clave]]);
    }
    expect(await r.vigente('p', id, h)).toBe(true);
    await ejecutar(c, 'DELETE FROM expediente.huellas_pasaje');
    expect(await r.vigente('p', id, h)).toBe(false);
  });

  test('rollback de la foto completa ante un pasaje que Postgres no puede representar', async () => {
    const { c, r, revision, id } = await preparar('rollback');
    await expect(r.actualizar(revision, ['b'], new Map([['q', h], ['x\0y', h]])))
      .rejects.toMatchObject({ code: '22P05' });
    expect(await repo(c).leer()).toEqual({ revision, vigentes: new Map([['p', id]]) });
    expect(await r.vigente('p', id, h)).toBe(true);
    expect((await ejecutar(c, 'SELECT pasaje_id FROM expediente.huellas_pasaje')).rows).toEqual([{ pasaje_id: 'p' }]);
  });

  test('asunto y despacho aíslan pasajes homónimos, aun sin filtros de la aplicación', async () => {
    const { c, r, id, revision } = await preparar('aislado');
    for (const otro of [await provisionar(c.asuntoId, 'B'), await provisionar('otro')]) {
      const o = repo(otro);
      expect(await o.leer()).toEqual({ revision: null, vigentes: new Map() });
      expect(await o.vigente('p', id, h)).toBe(false);
      const alta = await o.actualizar(null, [], foto);
      await o.aprobar(alta.revision, 'p', texto, revisada);
      expect(await o.vigente('p', id, h)).toBe(false);
    }
    for (const tabla of tablas) {
      const sql = 'SELECT despacho_id, expediente_id FROM expediente.' + tabla;
      expect((await ejecutar(c, sql)).rows).toEqual([{ despacho_id: 'A', expediente_id: c.asuntoId }]);
      expect((await bd.expediente.query(sql)).rows).toEqual([]);
      await expect(conContexto(bd.reid, c, q => q(sql, []))).rejects.toMatchObject(denegado);
    }
    await expect(ejecutar(c, insertarEstado, ['B', c.asuntoId, [], h.ocr])).rejects.toMatchObject(denegado);
    const fuera = ['A', 'otro', 'q', ...Object.values(h)];
    await expect(ejecutar(c, insertarHuellas, fuera)).rejects.toMatchObject(denegado);
    await expect(ejecutar(c, insertarHistorial, [...fuera, h.ocr])).rejects.toMatchObject(denegado);
    await expect(bd.expediente.query(insertarEstado, ['A', 'otro', [], h.ocr])).rejects.toMatchObject(denegado);
    await expect(repositorioAprobaciones(bd.reid, c).vigente('p', id, h)).rejects.toMatchObject(denegado);
    await expect(repo({ ...c, usuarioId: '' }).leer()).rejects.toThrow('Contexto incompleto');
    expect(await r.vigente('p', id, h)).toBe(true);
    await bd.dueno.query('DELETE FROM expediente.miembros_asunto WHERE despacho_id=$1 AND expediente_id=$2',
      [c.despachoId, c.asuntoId]);
    for (const sinAcceso of [r, repo({ ...c, asuntoId: 'inexistente' }), repo({ ...c, usuarioId: 'bea' })]) {
      const error = 'Asunto no disponible';
      await expect(sinAcceso.leer()).rejects.toThrow(error);
      await expect(sinAcceso.actualizar(null, [], foto)).rejects.toThrow(error);
      await expect(sinAcceso.aprobar(revision, 'p', texto, revisada)).rejects.toThrow(error);
      await expect(sinAcceso.vigente('p', id, h)).rejects.toThrow(error);
    }
    for (const tabla of tablas) expect((await ejecutar(c, 'SELECT * FROM expediente.' + tabla)).rows).toEqual([]);
  });

  test('dos actualizaciones concurrentes sobre la misma revisión solo confirman una', async () => {
    const { c, revision, r } = await preparar('paralelas');
    const actualizar = (id: string) => repo(c).actualizar(revision, [id], new Map([[id, h]]));
    const resultados = await Promise.allSettled([actualizar('q'), actualizar('z')]);
    const ganador = resultados.findIndex(x => x.status === 'fulfilled');
    expect(ganador).toBeGreaterThanOrEqual(0);
    expect(resultados[1 - ganador]).toMatchObject({ status: 'rejected', reason: new Error('Revisión obsoleta') });
    const final = await r.leer();
    expect(resultados[ganador]).toMatchObject({ value: { revision: final.revision, invalidadas: ['p'] } });
    const id = ['q', 'z'][ganador]!;
    expect((await ejecutar(c, 'SELECT pasaje_id FROM expediente.huellas_pasaje')).rows).toEqual([{ pasaje_id: id }]);
    expect((await ejecutar(c, 'SELECT documentos FROM expediente.estado_aprobacion')).rows)
      .toEqual([{ documentos: [id] }]);
  });

  test('dos altas concurrentes con revisión null producen un único estado', async () => {
    const c = await provisionar('alta-doble');
    const resultados = await Promise.allSettled([
      repo(c).actualizar(null, ['b'], foto), repo(c).actualizar(null, ['a'], foto),
    ]);
    const { revision } = await repo(c).leer();
    expect(revision).toMatch(uuid);
    expect(resultados).toContainEqual({ status: 'fulfilled', value: { revision, invalidadas: [] } });
    expect(resultados).toContainEqual({ status: 'rejected', reason: new Error('Revisión obsoleta') });
  });

  test('con aprobación y actualización simultáneas nunca queda activa la revisión anterior', async () => {
    const { c, r, revision, id } = await preparar('simultaneas');
    const [aprobacion, cambio] = await Promise.allSettled([
      r.aprobar(revision, 'p', texto, revisada), repo(c).actualizar(revision, ['b'], foto),
    ]);
    expect(cambio).toMatchObject({ status: 'fulfilled', value: { invalidadas: ['p'] } });
    if (aprobacion.status === 'fulfilled') {
      expect(await r.vigente('p', aprobacion.value, h)).toBe(false);
    } else {
      expect(aprobacion.reason).toEqual(new Error('Revisión obsoleta'));
    }
    expect(await r.vigente('p', id, h)).toBe(false);
    expect((await r.leer()).vigentes.size).toBe(0);
  });

  test.each(['alta', 'aprobación'])('la segunda escritura espera al bloqueo y relee tras el commit de %s', async modo => {
    const c = await provisionar('espera-' + modo);
    const r = repo(c);
    const primera = modo === 'alta' ? null : await r.actualizar(null, ['a'], foto);
    const par = [c.despachoId, c.asuntoId];
    // El primer escritor mantiene el bloqueo aun cuando todavía no existe fila que bloquear.
    const { espera, segunda, revision } = await conContexto(bd.expediente, c, async q => {
      await q("SELECT pg_advisory_xact_lock(hashtextextended($1::text || '/' || $2::text, 0))", par);
      const intento = primera ? r.aprobar(primera.revision, 'p', texto, revisada) : r.actualizar(null, [], foto);
      const segunda = Promise.allSettled([intento]);
      const fin = Date.now() + 1000;
      let espera = false;
      while (!espera && Date.now() < fin) {
        const bloqueados = await q(`SELECT FROM pg_locks WHERE locktype='advisory'
          AND NOT granted AND pg_backend_pid()=ANY(pg_blocking_pids(pid))`, []);
        espera = bloqueados.rowCount === 1;
      }
      const sql = primera
        ? 'UPDATE expediente.estado_aprobacion SET revision=gen_random_uuid()'
        : insertarEstado;
      const valores = primera ? [] : [...par, ['a'], sha256('["a"]')];
      const { rows } = await q(sql + ' RETURNING revision', valores);
      return { espera, segunda, revision: rows[0]!.revision };
    });
    expect(await segunda).toMatchObject([{ status: 'rejected', reason: new Error('Revisión obsoleta') }]);
    expect(espera).toBe(true);
    expect(await r.leer()).toEqual({ revision, vigentes: new Map() });
  });

});
