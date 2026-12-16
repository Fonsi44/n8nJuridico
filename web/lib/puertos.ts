export function puertosPrueba(carril: string | undefined): Readonly<{
  web: number;
  grabaciones: number;
  baseURL: string;
  estado: string;
  chat: string;
}> {
  const ordinal = ["0", "A", "B", "C", "D", "E"].indexOf(carril === undefined ? "0" : carril);
  if (ordinal < 0) throw Error("Carril de prueba inválido");

  const web = 3100 + ordinal;
  const grabaciones = 3199 + ordinal;
  const receptor = `http://127.0.0.1:${grabaciones}`;
  return {
    web,
    grabaciones,
    baseURL: `http://[::1]:${web}`,
    estado: `${receptor}/estado`,
    chat: `${receptor}/api/chat`,
  };
}
