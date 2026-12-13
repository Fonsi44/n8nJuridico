import { Pool, type PoolClient } from "pg";
import { z } from "zod";

export const esquemaPrueba = z.string().regex(/^web_prueba_[a-f0-9]{24}$/);
export function esquema() {
  const propio = process.env.WEB_ESQUEMA_PRUEBA;
  if (propio !== undefined && propio !== "") return esquemaPrueba.parse(propio);
  if (process.env.NODE_ENV === "test") throw Error("Falta el esquema de prueba.");
  return "public";
}

const recursos = globalThis as typeof globalThis & { poolCotejo?: Pool };
function conexiones() {
  if (!recursos.poolCotejo) {
    const url = z.url({ protocol: /^postgres(ql)?$/ }).safeParse(process.env.WEB_DATABASE_URL);
    if (!url.success) throw Error("Falta configurar la base de Cotejo.");
    recursos.poolCotejo = new Pool({
      connectionString: url.data,
      max: 5,
      connectionTimeoutMillis: 4000,
      statement_timeout: 10000,
      idle_in_transaction_session_timeout: 15000,
      allowExitOnIdle: true,
    });
  }
  return recursos.poolCotejo;
}
export async function cerrarWeb() {
  await recursos.poolCotejo?.end();
  delete recursos.poolCotejo;
}
type Operacion<T> = (cliente: PoolClient) => Promise<T>;

export async function enWeb<T>(operacion: Operacion<T>) {
  const cliente = await conexiones().connect();
  try {
    const { rows } = await cliente.query<{ propia: boolean }>(
      "SELECT current_database()='web' AND current_user='web' AND session_user='web' AS propia",
    );
    if (rows[0]?.propia !== true) throw Error("Se requiere la base y el rol propios de la web.");
    return await operacion(cliente);
  } finally {
    cliente.release();
  }
}

export function transaccion<T>(operacion: Operacion<T>): Promise<T> {
  const destino = esquema();
  return enWeb(async (cliente) => {
    await cliente.query("BEGIN");
    try {
      // Sin alternativa a public si falta el esquema desechable.
      await cliente.query("SELECT pg_catalog.set_config('search_path',$1,true)", [destino]);
      const { rows } = await cliente.query<{ nombre: string }>(
        "SELECT pg_catalog.current_schema() AS nombre",
      );
      if (rows[0]?.nombre !== destino) throw Error("Esquema de trabajo incorrecto.");
      const resultado = await operacion(cliente);
      await cliente.query("COMMIT");
      return resultado;
    } catch (error) {
      await cliente.query("ROLLBACK");
      throw error;
    }
  });
}
