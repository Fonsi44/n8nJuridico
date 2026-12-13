import { execFile, spawnSync, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { EventEmitter, once } from 'node:events';
import { createServer } from 'node:net';
import { PassThrough } from 'node:stream';
import { promisify } from 'node:util';
import { afterEach, expect, test, vi } from 'vitest';
import {
  crearEjecutor, ejecutarAislado, lanzadorPara,
} from '../../../src/expediente/adaptadores/trabajador-aislado';

const sandboxAplicable = process.platform === 'darwin' &&
  spawnSync('/usr/bin/sandbox-exec', ['-p', '(version 1)(allow default)', '/usr/bin/true']).status === 0;
const perfil = '(version 1)(allow default)(deny network*)';
const bin = '/opt/trabajador';

test('Darwin exige el perfil fijo sin red', () => {
  expect(lanzadorPara('darwin')?.(bin, ['--uno', 'dos tres'])).toEqual([
    '-p', perfil, bin, '--uno', 'dos tres',
  ]);
});

const limites = { timeoutMs: 100, maxBytes: 4 };
const vacia = new Uint8Array();
const privado = new Error('dato privado');
const fallo = new Error('Trabajador no disponible');

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

function simular() {
  const hijo = Object.assign(new EventEmitter(), {
    stdin: new PassThrough(), stdout: new PassThrough(), stderr: new PassThrough(),
    exitCode: null as number | null, signalCode: null as NodeJS.Signals | null,
    kill: vi.fn(() => true),
  });
  const lanzar = vi.fn(() => hijo as unknown as ChildProcessWithoutNullStreams);
  function cerrar(codigo: number | null = 0, senal: NodeJS.Signals | null = null) {
    hijo.exitCode = codigo;
    hijo.signalCode = senal;
    hijo.emit('close', codigo, senal);
  }
  function comprobarLimpieza() {
    for (const tubo of [hijo.stdin, hijo.stdout, hijo.stderr]) expect(tubo.destroyed).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  }
  return { hijo, lanzar, cerrar, comprobarLimpieza, ejecutar: crearEjecutor('darwin', lanzar) };
}

test.each(['linux', 'win32', 'freebsd', 'aix', 'android', 'openbsd', 'sunos', 'haiku', 'cygwin', 'netbsd'] as const)(
  'rechaza %s sin lanzar', async (p) => {
    const { lanzar } = simular();
    expect(lanzadorPara(p)).toBeNull();
    await expect(crearEjecutor(p, lanzar)(bin, [], vacia, limites)).rejects.toThrow(fallo);
    expect(lanzar).not.toHaveBeenCalled();
  },
);

test.skipIf(process.platform === 'darwin')('la función pública rechaza fuera de Darwin', async () => {
  await expect(ejecutarAislado(bin, [], vacia, limites)).rejects.toThrow(fallo);
});

test('rechaza una ruta relativa antes de lanzar', async () => {
  const { ejecutar, lanzar } = simular();
  await expect(ejecutar('bin/privado', [], vacia, limites)).rejects.toThrow(fallo);
  expect(lanzar).not.toHaveBeenCalled();
});

test.each(['timeoutMs', 'maxBytes'] as const)('exige %s positivo y seguro', async (campo) => {
  const { ejecutar, lanzar } = simular();
  for (const valor of [undefined, 0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '1']) {
    const invalido = { ...limites, [campo]: valor };
    await expect(ejecutar(bin, [], vacia, invalido)).rejects.toThrow(fallo);
  }
  expect(lanzar).not.toHaveBeenCalled();
});

test('solo usa tuberías, copia argumentos y bytes y espera close incluso en el límite', async () => {
  vi.useFakeTimers();
  const { ejecutar, hijo, lanzar, cerrar, comprobarLimpieza } = simular();
  const args = ['argumento con espacios', '$(literal)'];
  const entrada = Buffer.from([255, 0, 128, 1]);
  const recibido = vi.fn();
  const resultado = ejecutar(bin, args, entrada, limites).then(recibido);
  args.length = 0;
  entrada.fill(0);
  expect(lanzar.mock.calls).toEqual([[
    '/usr/bin/sandbox-exec', ['-p', perfil, bin, 'argumento con espacios', '$(literal)'],
    { shell: false, env: {}, stdio: ['pipe', 'pipe', 'pipe'] },
  ]]);
  expect(hijo.stdin.writableEnded).toBe(true);
  expect(hijo.stdin.read()).toEqual(Buffer.from([255, 0, 128, 1]));
  expect(hijo.stderr.readableFlowing).toBe(true);
  hijo.stderr.write('dato privado');
  const trozo = Buffer.from([0, 255]);
  hijo.stdout.write(trozo);
  trozo.fill(1);
  hijo.stdout.write(Buffer.from([128, 0]));
  hijo.emit('exit', 0, null);
  await vi.advanceTimersByTimeAsync(99);
  expect(recibido).not.toHaveBeenCalled();
  cerrar();
  await resultado;
  expect(recibido).toHaveBeenCalledExactlyOnceWith(expect.any(Uint8Array));
  expect([...recibido.mock.calls[0]![0]]).toEqual([0, 255, 128, 0]);
  expect(hijo.kill).not.toHaveBeenCalled();
  comprobarLimpieza();
});

test('rechaza en el primer byte de exceso sin esperar al cierre ni entregar el prefijo', async () => {
  vi.useFakeTimers();
  const { ejecutar, hijo, cerrar, comprobarLimpieza } = simular();
  const resultado = ejecutar(bin, [], vacia, limites);
  hijo.stdout.write(Buffer.from([0, 255, 0]));
  hijo.stdout.write(Buffer.from([0, 1]));
  expect(hijo.stdout.isPaused()).toBe(true);
  cerrar();
  await expect(resultado).rejects.toThrow(fallo);
  comprobarLimpieza();
  expect(hijo.kill).not.toHaveBeenCalled();
});

test.each(['exceso', 'plazo'])('mata una sola vez por %s y limpia aunque lleguen eventos tardíos', async (motivo) => {
  vi.useFakeTimers();
  const { ejecutar, hijo, cerrar, comprobarLimpieza } = simular();
  const resultado = ejecutar(bin, [], vacia, limites);
  const rechazo = expect(resultado).rejects.toThrow(fallo);
  hijo.stdout.write(Buffer.alloc(4));
  await vi.advanceTimersByTimeAsync(99);
  expect(hijo.kill).not.toHaveBeenCalled();
  if (motivo === 'exceso') hijo.stdout.write(Buffer.of(255));
  else vi.advanceTimersByTime(1);
  await rechazo;
  comprobarLimpieza();
  hijo.stdin.emit('error', privado);
  cerrar(null, 'SIGKILL');
  vi.runAllTimers();
  expect(hijo.kill).toHaveBeenCalledExactlyOnceWith('SIGKILL');
});

test.each([[0, null], [null, 'SIGTERM']] as const)(
  'si exit precede al plazo sin close, rechaza sin matar de nuevo (%s, %s)', async (codigo, senal) => {
    vi.useFakeTimers();
    const { ejecutar, hijo, comprobarLimpieza } = simular();
    const resultado = ejecutar(bin, [], vacia, limites);
    hijo.exitCode = codigo;
    hijo.signalCode = senal;
    hijo.emit('exit', codigo, senal);
    vi.advanceTimersByTime(limites.timeoutMs);
    await expect(resultado).rejects.toThrow(fallo);
    expect(hijo.kill).not.toHaveBeenCalled();
    comprobarLimpieza();
  },
);

test.each([2 ** 31 - 1, 2 ** 31])('respeta el plazo de %i ms en el límite de Node', async (timeoutMs) => {
  vi.useFakeTimers();
  const { ejecutar, hijo, comprobarLimpieza } = simular();
  const resultado = ejecutar(bin, [], vacia, { ...limites, timeoutMs });
  const rechazo = expect(resultado).rejects.toThrow(fallo);
  await vi.advanceTimersByTimeAsync(timeoutMs - 1);
  expect(hijo.kill).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  await rechazo;
  comprobarLimpieza();
});

test('rechaza si el callback de escritura falla antes de un cierre con código cero', async () => {
  const { ejecutar, hijo, cerrar } = simular();
  vi.spyOn(hijo.stdin, 'end').mockImplementation((...params: unknown[]) => {
    const callback = params.at(-1);
    if (typeof callback === 'function') callback(privado);
    return hijo.stdin;
  });
  const resultado = ejecutar(bin, [], vacia, limites);
  cerrar();
  await expect(resultado).rejects.toThrow(fallo);
});

test('oculta el error síncrono de arranque y nunca reintenta', async () => {
  const lanzar = vi.fn(() => { throw privado; });
  await expect(crearEjecutor('darwin', lanzar)(bin, [], vacia, limites)).rejects.toThrow(fallo);
  expect(lanzar).toHaveBeenCalledTimes(1);
});

test.each(['arranque', 'stdin', 'stdout', 'stderr', 'escritura'] as const)(
  'oculta errores de %s y descarta la salida parcial', async (origen) => {
    vi.useFakeTimers();
    const { ejecutar, hijo, lanzar, comprobarLimpieza } = simular();
    if (origen === 'escritura') vi.spyOn(hijo.stdin, 'end').mockImplementation(() => { throw privado; });
    const resultado = ejecutar(bin, [], vacia, limites);
    if (origen !== 'escritura') {
      hijo.stdout.write(Buffer.of(1));
      const emisor: EventEmitter = origen === 'arranque' ? hijo : hijo[origen];
      emisor.emit('error', privado);
    }
    const error = await resultado.catch((e: unknown) => e);
    expect(error).toStrictEqual(fallo);
    expect(error).not.toHaveProperty('cause');
    expect(String(error)).not.toContain('privado');
    expect(lanzar).toHaveBeenCalledTimes(1);
    expect(hijo.kill).toHaveBeenCalledExactlyOnceWith('SIGKILL');
    comprobarLimpieza();
  },
);

test.each([[1, null], [null, 'SIGTERM'], [0, 'SIGTERM'], [null, null]] as const)(
  'descarta salida con código %s y señal %s', async (codigo, senal) => {
    vi.useFakeTimers();
    const { ejecutar, hijo, cerrar, comprobarLimpieza } = simular();
    const resultado = ejecutar(bin, [], vacia, limites);
    hijo.stdout.write(Buffer.of(1));
    cerrar(codigo, senal);
    await expect(resultado).rejects.toThrow(fallo);
    expect(hijo.kill).not.toHaveBeenCalled();
    comprobarLimpieza();
  },
);

const real = { timeoutMs: 3000, maxBytes: 64 };

test.skipIf(!sandboxAplicable)('Darwin real transforma bytes sin heredar la centinela', async () => {
  vi.stubEnv('CENTINELA_TRABAJADOR', 'presente');
  const programa = `
    if ('CENTINELA_TRABAJADOR' in process.env) process.exit(1);
    process.stdout.write(require('node:fs').readFileSync(0).reverse());
  `;
  const salida = await ejecutarAislado(process.execPath, ['-e', programa], Buffer.of(0, 128, 255), real);
  expect([...salida]).toEqual([255, 128, 0]);
});

test.skipIf(!sandboxAplicable)('Darwin real permite el control y deniega con EPERM al aislado', async () => {
  let conexiones = 0;
  const servidor = createServer((socket) => {
    conexiones++;
    socket.end();
  });
  try {
    servidor.listen(0, '127.0.0.1');
    await once(servidor, 'listening');
    const direccion = servidor.address();
    if (!direccion || typeof direccion === 'string') throw new Error('Sin receptor local');
    const args = ['-e', `
      const socket = require('node:net').connect(${direccion.port}, '127.0.0.1');
      socket.once('connect', () => process.stdout.write('conectado'));
      socket.once('error', e => process.stdout.write(e.code));
    `];
    const control = await promisify(execFile)(process.execPath, args, { env: {} as NodeJS.ProcessEnv, timeout: real.timeoutMs });
    expect(control.stdout).toBe('conectado');
    expect(conexiones).toBe(1);
    const salida = await ejecutarAislado(process.execPath, args, vacia, real);
    expect([...salida]).toEqual([...Buffer.from('EPERM')]);
    expect(conexiones).toBe(1);
  } finally {
    if (servidor.listening) await new Promise<void>((resolver) => servidor.close(() => resolver()));
  }
}, 8000);
