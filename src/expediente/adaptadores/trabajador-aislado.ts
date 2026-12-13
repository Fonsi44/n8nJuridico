import { spawn, type ChildProcessWithoutNullStreams, type SpawnOptionsWithoutStdio } from 'node:child_process';
import { isAbsolute } from 'node:path';

type CrearProceso = (
  ruta: string, args: readonly string[], opciones: SpawnOptionsWithoutStdio,
) => ChildProcessWithoutNullStreams;
type Limites = Readonly<{ timeoutMs: number; maxBytes: number }>;
type Lanzador = (ejecutable: string, args: readonly string[]) => readonly string[];

export function lanzadorPara(p: NodeJS.Platform): Lanzador | null {
  if (p !== 'darwin') return null;
  return (ejecutable, args) => ['-p', '(version 1)(allow default)(deny network*)', ejecutable, ...args];
}

function positivo(n: number) {
  return Number.isSafeInteger(n) && n > 0;
}

// Node reduce a 1 ms los plazos que no caben en un entero de 32 bits con signo.
function programarPlazo(ms: number, vencer: () => void) {
  const tramo = 2 ** 31 - 1;
  let reloj: NodeJS.Timeout;
  function programar(restante: number) {
    reloj = restante > tramo
      ? setTimeout(() => programar(restante - tramo), tramo)
      : setTimeout(vencer, restante);
  }
  programar(ms);
  return () => clearTimeout(reloj);
}

async function intercambiar(hijo: ChildProcessWithoutNullStreams, entrada: Uint8Array, limites: Limites) {
  const { stdin, stdout, stderr } = hijo;
  const { timeoutMs, maxBytes } = limites;
  const fragmentos: Buffer[] = [];
  let total = 0;
  let cerrado = false;
  let cancelar: (() => void) | undefined;
  try {
    await new Promise<void>((resolver, rechazar) => {
      cancelar = programarPlazo(timeoutMs, rechazar);
      hijo.on('error', rechazar);
      stdin.on('error', rechazar);
      stdout.on('error', rechazar);
      stderr.on('error', rechazar);
      hijo.once('close', (codigo, senal) => {
        cerrado = true;
        if (codigo === 0 && senal === null) resolver();
        else rechazar();
      });
      stdout.on('data', (bytes: Buffer) => {
        if (bytes.length > maxBytes - total) {
          stdout.pause();
          rechazar();
          return;
        }
        total += bytes.length;
        fragmentos.push(Buffer.from(bytes));
      });
      stderr.resume();
      stdin.end(entrada, (error?: Error | null) => {
        if (error) rechazar();
      });
    });
    return Buffer.concat(fragmentos, total);
  } finally {
    cancelar?.();
    stdin.destroy();
    stdout.destroy();
    stderr.destroy();
    if (!cerrado && hijo.exitCode === null && hijo.signalCode === null) hijo.kill('SIGKILL');
  }
}

// El ejecutable y sus argumentos proceden de configuración interna. Los datos solo van por stdin.
export function crearEjecutor(p: NodeJS.Platform, lanzar: CrearProceso = spawn) {
  const vector = lanzadorPara(p);
  return async (
    ejecutable: string, args: readonly string[], entrada: Uint8Array, limites: Limites,
  ): Promise<Uint8Array> => {
    try {
      if (!vector || !isAbsolute(ejecutable) || !positivo(limites.timeoutMs) || !positivo(limites.maxBytes)) {
        throw new Error();
      }
      const copia = new Uint8Array(entrada);
      const hijo = lanzar('/usr/bin/sandbox-exec', vector(ejecutable, args), {
        shell: false, env: {} as NodeJS.ProcessEnv, stdio: ['pipe', 'pipe', 'pipe'],
      });
      return await intercambiar(hijo, copia, limites);
    } catch {
      throw new Error('Trabajador no disponible');
    }
  };
}

export const ejecutarAislado = crearEjecutor(process.platform);
