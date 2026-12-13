ALTER TABLE cuentas ADD COLUMN verificada boolean NOT NULL DEFAULT false;

-- Solo las altas exclusivamente de proveedor tienen procedencia inequívoca.
-- Un enlace histórico a una cuenta con clave no acredita su contenido.
UPDATE cuentas c SET verificada = true
WHERE clave IS NULL AND EXISTS (SELECT 1 FROM identidades i WHERE i.cuenta_id = c.id);

-- No hay FK al destinatario. Puede no haberse registrado todavía.
-- La baja del titular cancela también las invitaciones que emitió.
CREATE TABLE invitaciones (
  huella text PRIMARY KEY CHECK (huella ~ '^[0-9a-f]{64}$'),
  despacho_id uuid NOT NULL,
  titular_id uuid NOT NULL,
  correo text NOT NULL CHECK (correo = lower(correo)),
  vence timestamptz NOT NULL DEFAULT now() + interval '24 hours',
  UNIQUE (despacho_id, correo),
  FOREIGN KEY (despacho_id, titular_id) REFERENCES miembros(despacho_id, cuenta_id) ON DELETE CASCADE
);

-- La retirada lógica conserva el ID. Reutilizar la cola y el aviso local de
-- 011 y 012, en este orden (PostgreSQL ejecuta por nombre), antes de que
-- el resolver elimine las conexiones. Ambos triggers son AFTER UPDATE para
-- que el RETURN OLD de las funciones de baja no deshaga el cambio de correo.
CREATE TRIGGER retiro_1_preparar AFTER UPDATE OF correo ON cuentas
  FOR EACH ROW WHEN (NEW.correo = 'retirada:' || NEW.id)
  EXECUTE FUNCTION preparar_retirada_google();
CREATE TRIGGER retiro_2_avisar AFTER UPDATE OF correo ON cuentas
  FOR EACH ROW WHEN (NEW.correo = 'retirada:' || NEW.id)
  EXECUTE FUNCTION notificar_baja();
