import proceso from 'node:child_process';
import type { Maestra } from '../claves/sobre';

function ejecutar(args: string[], input?: string) {
  const opciones = input === undefined ? {} : { input };
  return proceso.spawnSync('/usr/bin/security', args, { encoding: 'utf8', ...opciones });
}

function comprobar(status: number | null) {
  if (status !== 0) throw new Error('Error del Llavero');
}

function filtro(id: string) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,63}$/.test(id)) {
    throw new Error('Cuenta inválida');
  }
  return ['-s', 'n8njuridico-maestra', '-a', id];
}

// Solo para desarrollo. En modo interactivo cada campo debe ser un único token.
export function llavero(ruta: string) {
  if (typeof ruta !== 'string' || !/^\/[a-zA-Z0-9_./-]{1,199}$/.test(ruta)) throw new Error('Ruta inválida');
  return {
    guardar({ id, clave }: Maestra): void {
      if (clave.length !== 32) throw new Error('Longitud de clave inválida');
      // security -i recibe la orden completa por stdin. Sin -U, una cuenta existente falla.
      const orden = ['add-generic-password', ...filtro(id), '-w', clave.toString('base64'), ruta];
      comprobar(ejecutar(['-i'], orden.join(' ') + '\n').status);
    },
    leer(id: string): Maestra | null {
      const { status, stdout } = ejecutar(['find-generic-password', '-w', ...filtro(id), ruta]);
      if (status === 44) return null; // errSecItemNotFound
      comprobar(status);
      const texto = stdout.trimEnd();
      const clave = Buffer.from(texto, 'base64');
      if (clave.length !== 32 || clave.toString('base64') !== texto) throw new Error('Clave inválida');
      return { id, clave };
    },
    borrar(id: string): void {
      comprobar(ejecutar(['delete-generic-password', ...filtro(id), ruta]).status);
    },
  };
}
