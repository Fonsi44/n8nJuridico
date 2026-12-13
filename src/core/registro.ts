// NUEVO-PORQUE: centraliza los eventos del servidor y limita los datos que pueden salir por stderr.
const eventos = ['error_inesperado', 'modelo_no_disponible'] as const;
type Evento = typeof eventos[number];
const permitidos = new Set([
  'sitio', 'clase', 'estadoHttp', 'codigo', 'intento', 'duracionMs', 'modelo', 'version', 'nombreError',
]);

function identificador(valor: unknown): string {
  return typeof valor === 'string' && /^[a-z0-9_.:-]{1,64}$/i.test(valor) ? valor : '[omitido]';
}

export function campoDeError(error: unknown): string {
  return identificador(error instanceof Error ? error.name : undefined);
}

export function registrar(evento: Evento, campos: object): void {
  if (!eventos.includes(evento)) return;
  const registro: Record<string, string | number> = { evento };
  for (const clave of Object.keys(campos)) {
    if (!permitidos.has(clave)) continue;
    const valor = (campos as Record<string, unknown>)[clave];
    registro[clave] = typeof valor === 'number' && Number.isFinite(valor) ? valor : identificador(valor);
  }
  process.stderr.write(JSON.stringify(registro) + '\n');
}
