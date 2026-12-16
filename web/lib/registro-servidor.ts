const sitios = new Set(["render", "route", "action", "proxy"]);

type Registro =
  | { evento: "fallo_http"; estadoHttp: number }
  | { evento: "error_next"; sitio?: string };

function emitir(registro: Registro) {
  if (typeof window !== "undefined") return;
  try {
    console.error(JSON.stringify(registro));
  } catch {
    // Un fallo del registro no debe interrumpir la respuesta ni generar otro error.
  }
}

export function registrarFalloHttp(estadoHttp: number) {
  emitir({ evento: "fallo_http", estadoHttp });
}

export function registrarErrorNext(sitio: string) {
  emitir(sitios.has(sitio) ? { evento: "error_next", sitio } : { evento: "error_next" });
}
