// NUEVO-PORQUE: reutilizar el registro y bloqueo del núcleo en la base independiente del motor.
import pg from 'pg';
import { migrate } from '../../cache/migrate';

export async function migrar(url: string, roles: { expediente: string; reid: string }): Promise<void> {
  // Pool exclusivo del dueño. migrate abre varias transacciones en la misma sesión.
  const dueno = new pg.Pool({
    connectionString: url,
    max: 1,
    onConnect: async cliente => {
      await cliente.query(`SELECT set_config('app.rol_expediente',$1,false),
        set_config('app.rol_reid',$2,false)`, [roles.expediente, roles.reid]);
    },
  });
  await migrate(dueno, 'db/motor').finally(dueno.end.bind(dueno));
}
