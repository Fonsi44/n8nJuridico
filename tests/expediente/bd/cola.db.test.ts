// NUEVO-PORQUE: probar exclusión, recuperación y efectos inciertos con dos conexiones reales.
import { resolve } from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { crearCola } from '../../../src/expediente/bd/cola';
import type { Concesion, Referencia, Resultado } from '../../../src/expediente/bd/cola';
import { conContexto } from '../../../src/expediente/bd/conexion';
import { migrar } from '../../../src/expediente/bd/migrar';
import { sha256 } from '../../../src/expediente/dominio/huellas';
import { claveEtapa, type EntradaEtapa } from '../../../src/expediente/dominio/idempotencia';
import { crearEntorno } from './entorno';

const contexto = { despachoId: 'A', asuntoId: '1', usuarioId: 'ana' };
const comun = {
  despachoId: 'A', expedienteId: '1', etapa: 'extracción', versionEtapa: 'v1',
  versionPolitica: 'p1', versionDiccionario: 'd1',
};
const documento = {
  ...comun, tipo: 'documento', documentoSha256: sha256('documento'), huellaEntrada: sha256('pasaje'),
} satisfies EntradaEtapa;
const conjunto = {
  ...comun, tipo: 'conjunto', documentos: [documento.documentoSha256], pasajes: [documento.huellaEntrada],
  hechos: [], aprobaciones: [], fechasConfirmadas: [], versionesRecuperadas: [],
  marcaCopia: 'copia', huellaIndice: sha256('índice'), configuracion: sha256('modelo'),
} satisfies EntradaEtapa;
const clave = claveEtapa(documento);

describe.skipIf(!process.env.DATABASE_URL)('cola por asunto', () => {
  let bd: Awaited<ReturnType<typeof crearEntorno>>;

  beforeAll(async () => {
    vi.stubEnv('PGHOST', resolve('tmp_codex/sin-postgres'));
    bd = await crearEntorno({ conexiones: 2 });
    await migrar(bd.url, bd.roles);
    await bd.dueno.query(`
      INSERT INTO expediente.asuntos VALUES ('A','1'),('A','2'),('B','1');
      INSERT INTO expediente.miembros_asunto VALUES ('A','1','ana'),('A','2','bea'),('B','1','ana');
    `);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    if (!bd) return;
    await bd.cerrar();
    const url = new URL(bd.url);
    const base = url.pathname.slice(1);
    url.pathname = '/postgres';
    const admin = new pg.Client({ connectionString: url.href });
    await admin.connect();
    try {
      const restos = await admin.query(`
        SELECT datname FROM pg_database WHERE datname=$1
        UNION ALL SELECT rolname FROM pg_roles WHERE rolname IN ($2,$3)`,
      [base, bd.roles.expediente, bd.roles.reid]);
      expect(restos.rows).toEqual([]);
    } finally {
      await admin.end();
    }
  });

  beforeEach(async () => {
    await bd.dueno.query('DELETE FROM expediente.trabajos');
  });

  test('la RLS y los permisos impiden leer, crear o cambiar trabajos ajenos', async () => {
    const insertar = 'INSERT INTO expediente.trabajos(despacho_id, expediente_id, clave, max_intentos) VALUES ($1,$2,$3,2)';
    const leer = 'SELECT * FROM expediente.trabajos';
    const actualizar = 'UPDATE expediente.trabajos SET max_intentos=3';
    const denegado = { code: '42501' };
    const valores = ['A', '1', clave];
    const rol = bd.expediente;
    await conContexto(rol, contexto, q => q(insertar, valores));
    await conContexto(rol, contexto, async q => {
      expect((await q(leer, [])).rows).toHaveLength(1);
      expect((await q(actualizar, [])).rowCount).toBe(1);
    });
    for (const ajeno of [
      { ...contexto, usuarioId: 'bea' }, { ...contexto, despachoId: 'B' },
      { ...contexto, asuntoId: '2', usuarioId: 'bea' },
    ]) {
      await conContexto(rol, ajeno, async q => {
        expect((await q(leer, [])).rows).toEqual([]);
        expect((await q(actualizar, [])).rowCount).toBe(0);
      });
      await expect(conContexto(rol, ajeno, q => q(insertar, valores))).rejects.toMatchObject(denegado);
    }
    await expect(conContexto(rol, contexto, q => q('DELETE FROM expediente.trabajos', [])))
      .rejects.toMatchObject(denegado);
    await expect(conContexto(rol, contexto, q => q("UPDATE expediente.trabajos SET expediente_id='2'", [])))
      .rejects.toMatchObject(denegado);
    for (const sql of [leer, actualizar, insertar]) {
      await expect(conContexto(bd.reid, contexto, q => q(sql, sql === insertar ? valores : [])))
        .rejects.toMatchObject(denegado);
    }
  });

  function cola() {
    return crearCola(bd.expediente, contexto);
  }

  async function fila(id = clave) {
    const { rows } = await bd.dueno.query(`
      SELECT *, generacion::float8 AS generacion, intentos::float8 AS intentos,
        max_intentos::float8 AS max_intentos FROM expediente.trabajos WHERE clave=$1`, [id]);
    expect(rows).toHaveLength(1);
    return rows[0];
  }

  test.each([documento, conjunto])('encolar $tipo persiste solo la clave estable y no reinicia', async entrada => {
    const id = claveEtapa(entrada);
    const copia = { ...contexto };
    const inicial = crearCola(bd.expediente, copia);
    copia.usuarioId = 'otra';
    expect(await Promise.all([inicial.encolar(entrada, 2), cola().encolar(entrada, 2)])).toEqual([id, id]);
    const original = await fila(id);
    expect(original).toEqual({
      despacho_id: 'A', expediente_id: '1', clave: id, creado: expect.any(Date),
      estado: 'pendiente', intentos: 0, generacion: 0, max_intentos: 2, trabajador: null,
      vence_en: null, efecto_id: null, huella_resultado: null, cancelado_en: null, conciliacion_pendiente: false,
    });
    expect(await cola().encolar(entrada, 1)).toBe(id);
    expect(await fila(id)).toEqual(original);
  });

  test('no admite entradas de otra pareja ni distingue asunto sin acceso de inexistente', async () => {
    for (const cambio of [{ despachoId: 'B' }, { expedienteId: '2' }]) {
      await expect(cola().encolar({ ...documento, ...cambio }, 1)).rejects.toThrow('Trabajo no disponible');
    }
    for (const asuntoId of ['2', 'ausente']) {
      const ajena = crearCola(bd.expediente, { ...contexto, asuntoId });
      await expect(ajena.encolar({ ...documento, expedienteId: asuntoId }, 1))
        .rejects.toThrow('Trabajo no disponible');
    }
    expect((await bd.dueno.query('SELECT * FROM expediente.trabajos')).rows).toEqual([]);
  });

  const invalidos = [0, -1, 0.1, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1];
  test.each(invalidos)('rechaza el presupuesto %s', async limite => {
    await expect(cola().encolar(documento, limite)).rejects.toThrow('Entero positivo seguro');
  });

  const duracion = 60_000;
  const trabajador = 'lector-1';

  async function conceder(maxIntentos = 2) {
    await cola().encolar(documento, maxIntentos);
    const concesion = await cola().tomar(trabajador, duracion);
    expect(concesion).not.toBeNull();
    return concesion!;
  }

  async function vencer() {
    await bd.dueno.query(`UPDATE expediente.trabajos SET vence_en=clock_timestamp() - interval '1 second'
      WHERE clave=$1`, [clave]);
  }

  test('dos consumidores no obtienen la misma concesión y otra instancia ve su vencimiento', async () => {
    await cola().encolar(documento, Number.MAX_SAFE_INTEGER);
    const tomas = await Promise.all(['uno', 'dos'].map(id => cola().tomar(id, duracion)));
    const actual = await fila();
    expect(tomas.filter(Boolean)).toEqual([
      { clave, generacion: 1, trabajador: actual.trabajador, venceEn: actual.vence_en },
    ]);
    expect(['uno', 'dos']).toContain(actual.trabajador);
    expect(actual).toMatchObject({
      estado: 'concedido', intentos: 1, max_intentos: Number.MAX_SAFE_INTEGER, vence_en: expect.any(Date),
    });
    expect(await cola().recuperarVencidas()).toBe(0);
    expect(await fila()).toEqual(actual);
  });

  test('salta el primero bloqueado y ordena por creación y clave para los empates', async () => {
    const ids = await Promise.all([documento, conjunto, { ...documento, etapa: 'otra' }]
      .map(entrada => cola().encolar(entrada, 1)));
    const [primero, segundo, tercero] = ids.sort().reverse();
    await bd.dueno.query(`UPDATE expediente.trabajos SET creado=CASE WHEN clave=$1
      THEN '2000-01-01'::timestamptz ELSE '2001-01-01'::timestamptz END`, [primero]);
    await conContexto(bd.expediente, contexto, async q => {
      await q('SELECT FROM expediente.trabajos WHERE clave=$1 FOR UPDATE', [primero]);
      expect((await cola().tomar(trabajador, duracion))?.clave).toBe(tercero);
    });
    expect((await cola().tomar(trabajador, duracion))?.clave).toBe(primero);
    expect((await cola().tomar(trabajador, duracion))?.clave).toBe(segundo);
  });

  test('solo tomar recupera la vencida con presupuesto y aumenta ambas cuentas', async () => {
    await conceder();
    await vencer();
    const anterior = await fila();
    expect(await cola().recuperarVencidas()).toBe(0);
    expect(await fila()).toEqual(anterior);
    expect(await cola().tomar(trabajador, duracion)).toMatchObject({ clave, trabajador, generacion: 2 });
    expect(await fila()).toMatchObject({ generacion: 2, intentos: 2, estado: 'concedido' });
  });

  test.each(['recuperarVencidas', 'tomar'])('%s aísla la última concesión caducada aun estando sola', async via => {
    await conceder(1);
    await vencer();
    if (via === 'tomar') expect(await cola().tomar('otro', duracion)).toBeNull();
    else expect(await cola().recuperarVencidas()).toBe(1);
    const final = await fila();
    expect(final).toMatchObject({ estado: 'cuarentena', intentos: 1, trabajador: null, vence_en: null });
    expect(await cola().recuperarVencidas()).toBe(0);
    expect(await fila()).toEqual(final);
  });

  test.each(invalidos)('rechaza la duración %s antes de conceder', async ms => {
    await expect(cola().tomar(trabajador, ms)).rejects.toThrow('Entero positivo seguro');
  });

  test.each(['', ' ', 'ñ'.repeat(129), '\uD800', '\0', 1])('rechaza trabajador inválido %j', async id => {
    await expect(cola().tomar(id as string, duracion)).rejects.toThrow('Trabajador inválido');
  });

  test('admite 256 bytes de identificador y revierte si la fecha excede el rango de Date', async () => {
    const id = 'ñ'.repeat(128);
    await cola().encolar(documento, 1);
    await expect(cola().tomar(id, Number.MAX_SAFE_INTEGER)).rejects.toThrow('Vencimiento fuera de rango');
    expect((await cola().tomar(id, 1))?.generacion).toBe(1);
  });

  const resultado = sha256('resultado');
  const noVigente = 'Concesión no vigente';

  test('el latido parte del reloj de la BD y no confía en la fecha del cliente', async () => {
    const actual = await conceder();
    const reloj = async () => (await bd.dueno.query('SELECT clock_timestamp() AS hora')).rows[0].hora.getTime();
    const antes = await reloj();
    await cola().latir({ ...actual, venceEn: new Date(0) }, 2 * duracion);
    const despues = await reloj();
    const vencimiento = (await fila()).vence_en.getTime();
    expect(vencimiento).toBeGreaterThanOrEqual(antes + 2 * duracion);
    expect(vencimiento).toBeLessThanOrEqual(despues + 2 * duracion);
    await expect(cola().latir(actual, Number.MAX_SAFE_INTEGER)).rejects.toThrow('Vencimiento fuera de rango');
    expect((await fila()).vence_en.getTime()).toBe(vencimiento);
  });

  test('completar publica una sola huella y dos fallos agotan otro trabajo', async () => {
    const actual = await conceder();
    await expect(cola().completar(actual, 'texto libre')).rejects.toThrow('Huella inválida');
    const intentos = await Promise.allSettled([resultado, sha256('otro')].map(h => cola().completar(actual, h)));
    expect(intentos.filter(i => i.status === 'fulfilled')).toHaveLength(1);
    expect(await fila()).toMatchObject({
      estado: 'completado', huella_resultado: intentos[0]?.status === 'fulfilled' ? resultado : sha256('otro'),
    });
    const segunda = await cola().encolar(conjunto, 2);
    await cola().fallar((await cola().tomar(trabajador, duracion))!);
    expect(await fila(segunda)).toMatchObject({ estado: 'pendiente', intentos: 1 });
    await cola().fallar((await cola().tomar(trabajador, duracion))!);
    expect(await fila(segunda)).toMatchObject({ estado: 'cuarentena', intentos: 2 });
  });

  test('cancelar revoca la concesión y conserva el primer instante de cancelación', async () => {
    const actual = await conceder();
    await cola().cancelar(clave);
    const final = await fila();
    expect(final).toMatchObject({ estado: 'cancelado', cancelado_en: expect.any(Date), trabajador: null, vence_en: null });
    await expect(cola().completar(actual, resultado)).rejects.toThrow(noVigente);
    await expect(cola().cancelar(clave)).rejects.toThrow('Trabajo no disponible');
    expect(await fila()).toEqual(final);
  });

  test.each(invalidos)('latir rechaza la duración %s', async ms => {
    await expect(cola().latir(await conceder(), ms)).rejects.toThrow('Entero positivo seguro');
  });

  const confirmado = { tipo: 'confirmado', huellaResultado: resultado } as const;
  const noEjecutado = { tipo: 'no_ejecutado' } as const;
  const desconocido = { tipo: 'desconocido' } as const;
  const noConciliable = 'Referencia no vigente';

  test('tras una caída no se reenvía, ni se concilia con una generación antigua', async () => {
    const actual = await conceder();
    const primera = await cola().iniciarEfecto(actual);
    expect(primera).toEqual({ clave, generacion: 1, efectoId: sha256(JSON.stringify(['efecto/v1', clave])) });
    const guardada = await fila();
    expect(guardada).toMatchObject({
      estado: 'incierto', efecto_id: primera.efectoId, conciliacion_pendiente: true,
      trabajador: null, vence_en: null, huella_resultado: null,
    });
    const nueva = cola();
    await nueva.conciliar(primera, desconocido);
    expect(await nueva.tomar(trabajador, duracion)).toBeNull();
    await expect(nueva.fallar(actual)).rejects.toThrow(noVigente);
    await expect(nueva.conciliar({ ...primera, efectoId: sha256('otro') }, confirmado)).rejects.toThrow(noConciliable);
    await expect(nueva.conciliar({ ...primera, clave: sha256('otra') }, confirmado)).rejects.toThrow(noConciliable);
    await expect(nueva.conciliar(primera, { ...confirmado, huellaResultado: 'cuerpo' }))
      .rejects.toThrow('Huella inválida');
    await expect(nueva.conciliar(primera, { tipo: 'otro' } as unknown as Resultado))
      .rejects.toThrow('Resultado inválido');
    expect(await fila()).toEqual(guardada);
    await nueva.conciliar(primera, noEjecutado);
    const segunda = await nueva.iniciarEfecto((await nueva.tomar(trabajador, duracion))!);
    expect(segunda).toEqual({ ...primera, generacion: 2 });
    for (const respuesta of [confirmado, noEjecutado, desconocido]) {
      await expect(nueva.conciliar(primera, respuesta)).rejects.toThrow(noConciliable);
    }
    await nueva.conciliar(segunda, noEjecutado);
    expect(await fila()).toMatchObject({ estado: 'cuarentena', conciliacion_pendiente: false });
  });

  test.each([true, false])('una sola conciliación gana bajo concurrencia con cancelación previa %s', async cancelar => {
    const ref = await cola().iniciarEfecto(await conceder());
    if (cancelar) await cola().cancelar(clave);
    const original = await fila();
    expect(original.conciliacion_pendiente).toBe(true);
    const respuestas = await Promise.allSettled([confirmado, noEjecutado].map(r => cola().conciliar(ref, r)));
    expect(respuestas.filter(r => r.status === 'fulfilled')).toHaveLength(1);
    expect(respuestas.find(r => r.status === 'rejected')?.reason.message).toBe(noConciliable);
    const publicado = !cancelar && respuestas[0]?.status === 'fulfilled';
    expect(await fila()).toMatchObject({
      estado: cancelar ? 'cancelado' : publicado ? 'completado' : 'pendiente',
      huella_resultado: publicado ? resultado : null, cancelado_en: original.cancelado_en,
      efecto_id: ref.efectoId, conciliacion_pendiente: false,
    });
  });

  test('cancelado con efecto solo permite conciliar esa referencia sin publicar', async () => {
    const ref = await cola().iniciarEfecto(await conceder());
    await cola().cancelar(clave);
    const cancelado = await fila();
    await expect(cola().conciliar({ ...ref, generacion: 2 }, noEjecutado)).rejects.toThrow(noConciliable);
    await cola().conciliar(ref, desconocido);
    expect(await fila()).toEqual(cancelado);
    await cola().conciliar(ref, confirmado);
    expect(await fila()).toEqual({ ...cancelado, conciliacion_pendiente: false });
    await expect(cola().conciliar(ref, confirmado)).rejects.toThrow(noConciliable);
  });

  test('ausencia, falta de membresía y otra pareja dan la misma respuesta sin alterar el original', async () => {
    const actual = await conceder();
    const original = await fila();
    const otras = [
      { ...contexto, usuarioId: 'bea' }, { ...contexto, asuntoId: 'ausente' },
      { ...contexto, despachoId: 'B' }, { ...contexto, asuntoId: '2', usuarioId: 'bea' },
    ].map(c => crearCola(bd.expediente, c));
    for (const ajena of otras) {
      expect(await ajena.tomar(trabajador, duracion)).toBeNull();
      expect(await ajena.recuperarVencidas()).toBe(0);
      await expect(ajena.completar(actual, resultado)).rejects.toThrow(noVigente);
      await expect(ajena.cancelar(clave)).rejects.toThrow('Trabajo no disponible');
      await expect(ajena.iniciarEfecto(actual)).rejects.toThrow(noVigente);
    }
    expect(await fila()).toEqual(original);
    const ref = await cola().iniciarEfecto(actual);
    const incierta = await fila();
    for (const ajena of otras) {
      await expect(ajena.conciliar(ref, confirmado)).rejects.toThrow(noConciliable);
    }
    expect(await fila()).toEqual(incierta);
  });

  const escrituras = ['latir', 'fallar', 'completar', 'iniciarEfecto'] as const;
  function escribir(op: typeof escrituras[number], c: Concesion) {
    switch (op) {
      case 'latir': return cola().latir(c, duracion);
      case 'completar': return cola().completar(c, resultado);
      case 'fallar': return cola().fallar(c);
      case 'iniciarEfecto': return cola().iniciarEfecto(c);
    }
  }

  test.each(escrituras)('%s valida la hora tras esperar el bloqueo de la fila', async op => {
    const actual = await conceder();
    const dueno = await bd.dueno.connect();
    let pendiente;
    try {
      await dueno.query('BEGIN');
      await dueno.query('SELECT FROM expediente.trabajos WHERE clave=$1 FOR UPDATE', [clave]);
      pendiente = expect(escribir(op, actual)).rejects.toThrow(noVigente);
      // El trabajador ya empezó su transacción. Fijar entonces la caducidad distingue now() del reloj real.
      await vi.waitFor(async () => {
        const { rowCount } = await dueno.query(`SELECT FROM pg_stat_activity
          WHERE datname=current_database() AND pg_backend_pid()=ANY(pg_blocking_pids(pid))`);
        expect(rowCount).toBe(1);
      }, { interval: 5 });
      await dueno.query('UPDATE expediente.trabajos SET vence_en=clock_timestamp() WHERE clave=$1', [clave]);
      await dueno.query('COMMIT');
    } finally {
      await dueno.query('ROLLBACK');
      dueno.release();
    }
    await pendiente;
    expect(await fila()).toMatchObject({ estado: 'concedido', huella_resultado: null, efecto_id: null });
  });

  test.each(escrituras)('%s no admite una identidad distinta ni al mismo trabajador de otra generación', async op => {
    const vieja = await conceder();
    await vencer();
    const nueva = (await cola().tomar(trabajador, duracion))!;
    const antes = await fila();
    for (const falsa of [vieja, { ...nueva, trabajador: 'otro' }, { ...nueva, clave: sha256('otra') }]) {
      await expect(escribir(op, falsa)).rejects.toThrow(noVigente);
    }
    expect(await fila()).toEqual(antes);
  });

  // Cada celda vacía es un rechazo (o ningún candidato para tomar y recuperar).
  const operaciones = [
    'encolar', 'tomar', 'recuperar', ...escrituras, 'cancelar', 'confirmado', 'no_ejecutado', 'desconocido',
  ] as const;
  type Operacion = typeof operaciones[number];
  type Caso = {
    nombre: string; estado: string; agotado?: boolean; vencido?: boolean; pendiente?: boolean;
    destinos: Partial<Record<Operacion, string>>;
  };
  const cancelar = { cancelar: 'cancelado' };
  const vigentes = { ...cancelar, latir: 'concedido', completar: 'completado', iniciarEfecto: 'incierto' };
  const inciertos = { ...cancelar, confirmado: 'completado', desconocido: 'incierto' };
  const casos: Caso[] = [
    { nombre: 'pendiente', estado: 'pendiente', destinos: { ...cancelar, tomar: 'concedido' } },
    { nombre: 'vigente', estado: 'concedido', destinos: { ...vigentes, fallar: 'pendiente' } },
    { nombre: 'última vigente', estado: 'concedido', agotado: true,
      destinos: { ...vigentes, fallar: 'cuarentena' } },
    { nombre: 'vencida', estado: 'concedido', vencido: true, destinos: { ...cancelar, tomar: 'concedido' } },
    { nombre: 'última vencida', estado: 'concedido', vencido: true, agotado: true,
      destinos: { ...cancelar, tomar: 'cuarentena', recuperar: 'cuarentena' } },
    { nombre: 'incierto', estado: 'incierto', pendiente: true,
      destinos: { ...inciertos, no_ejecutado: 'pendiente' } },
    { nombre: 'incierto agotado', estado: 'incierto', pendiente: true, agotado: true,
      destinos: { ...inciertos, no_ejecutado: 'cuarentena' } },
    { nombre: 'cancelado con efecto pendiente', estado: 'cancelado', pendiente: true,
      destinos: { confirmado: 'cancelado', desconocido: 'cancelado', no_ejecutado: 'cancelado' } },
    { nombre: 'cancelado resuelto', estado: 'cancelado', destinos: {} },
    { nombre: 'completado', estado: 'completado', destinos: {} },
    { nombre: 'cuarentena', estado: 'cuarentena', agotado: true, destinos: {} },
  ];

  const ref: Referencia = { clave, generacion: 1, efectoId: sha256('efecto') };
  async function preparar(caso: Caso) {
    await bd.dueno.query(`
      INSERT INTO expediente.trabajos (despacho_id, expediente_id, clave, estado, generacion, intentos,
        max_intentos, trabajador, vence_en, efecto_id, huella_resultado, cancelado_en, conciliacion_pendiente)
      VALUES ('A','1',$1,$2,1,1,$3, CASE WHEN $2='concedido' THEN $4 END,
        CASE WHEN $2='concedido' THEN clock_timestamp() + $5::interval END,
        CASE WHEN $2 NOT IN ('pendiente','concedido') THEN $6 END,
        CASE WHEN $2='completado' THEN $7 END,
        CASE WHEN $2='cancelado' THEN clock_timestamp() END, $8)`,
    [clave, caso.estado, caso.agotado ? 1 : 2, trabajador, caso.vencido ? '-1 hour' : '1 hour',
      ref.efectoId, sha256('anterior'), caso.pendiente ?? false]);
  }

  function operar(op: Operacion, c: Concesion) {
    switch (op) {
      case 'encolar': return cola().encolar(documento, 3);
      case 'tomar': return cola().tomar(trabajador, duracion);
      case 'recuperar': return cola().recuperarVencidas();
      case 'cancelar': return cola().cancelar(clave);
      case 'confirmado': return cola().conciliar(ref, confirmado);
      case 'no_ejecutado': return cola().conciliar(ref, noEjecutado);
      case 'desconocido': return cola().conciliar(ref, desconocido);
      default: return escribir(op, c);
    }
  }

  async function comprobarOperacion(op: Operacion, c: Concesion, destino?: string) {
    const promesa = operar(op, c);
    if (op === 'encolar') return expect(await promesa).toBe(clave);
    if (op === 'recuperar') return expect(await promesa).toBe(destino ? 1 : 0);
    if (op === 'tomar' && destino !== 'concedido') return expect(await promesa).toBeNull();
    if (destino) {
      await promesa;
      return;
    }
    const error = op === 'cancelar' ? 'Trabajo no disponible' : escrituras.some(e => e === op) ? noVigente : noConciliable;
    await expect(promesa).rejects.toThrow(error);
  }

  describe.each(casos)('$nombre', caso => {
    test.each(operaciones)('%s', async op => {
      await preparar(caso);
      const antes = await fila();
      const destino = caso.destinos[op];
      await comprobarOperacion(op, { clave, generacion: 1, trabajador, venceEn: antes.vence_en }, destino);
      const despues = await fila();
      if (!destino || op === 'desconocido') {
        expect(despues).toEqual(antes);
        return;
      }
      expect(despues.estado).toBe(destino);
      expect(despues.huella_resultado).toBe(destino === 'completado' ? resultado : null);
      expect(despues.conciliacion_pendiente).toBe(destino === 'incierto' || (op === 'cancelar' && !!caso.pendiente));
      expect(despues.cancelado_en).toEqual(destino === 'cancelado' ? expect.any(Date) : null);
      if (destino === 'concedido') {
        expect(despues.vence_en).not.toEqual(antes.vence_en);
        expect(despues.generacion).toBe(op === 'tomar' ? 2 : 1);
      } else {
        expect(despues).toMatchObject({ trabajador: null, vence_en: null, generacion: 1, intentos: 1 });
      }
    });
  });

  test('una identidad de usuario no codificable no hereda la membresía de U+FFFD', async () => {
    await bd.dueno.query("INSERT INTO expediente.miembros_asunto VALUES ('A','1',chr(65533))");
    const valida = crearCola(bd.expediente, { ...contexto, usuarioId: '\uFFFD' });
    await valida.encolar(documento, 1);
    const antes = await fila();
    const tomarComoOtro = async () => {
      const invalida = crearCola(bd.expediente, { ...contexto, usuarioId: '\uD800' });
      await invalida.tomar(trabajador, duracion);
    };
    await expect(tomarComoOtro()).rejects.toThrow('Contexto incompleto');
    expect(await fila()).toEqual(antes);
  });

  test('tampoco se sustituye el trabajador en las escrituras', async () => {
    await cola().encolar(documento, 1);
    const c = (await cola().tomar('\uFFFD', duracion))!;
    await expect(cola().completar({ ...c, trabajador: '\uD800' }, resultado)).rejects.toThrow('Trabajador inválido');
    await cola().completar(c, resultado);
  });

  test('recupera varias vencidas sin esperar por una fila bloqueada ni tocar la vigente', async () => {
    const ids = [];
    for (const etapa of ['a','b','c','d']) {
      const id = await cola().encolar({ ...documento, etapa }, 1);
      expect((await cola().tomar(trabajador, duracion))?.clave).toBe(id);
      ids.push(id);
    }
    const [bloqueada, , , activa] = ids;
    const vigente = await fila(activa);
    await bd.dueno.query('UPDATE expediente.trabajos SET vence_en=clock_timestamp() WHERE clave<>$1', [activa]);
    await conContexto(bd.expediente, contexto, async q => {
      await q('SELECT FROM expediente.trabajos WHERE clave=$1 FOR UPDATE', [bloqueada]);
      expect(await cola().recuperarVencidas()).toBe(2);
    });
    expect(await cola().recuperarVencidas()).toBe(1);
    expect(await cola().recuperarVencidas()).toBe(0);
    expect(await fila(activa)).toEqual(vigente);
  });
});
