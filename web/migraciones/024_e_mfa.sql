CREATE TABLE factores_mfa (
  cuenta_id uuid PRIMARY KEY REFERENCES cuentas ON DELETE CASCADE,
  semilla_cifrada bytea,
  ultimo bigint,
  fallos integer NOT NULL DEFAULT 0 CHECK (fallos BETWEEN 0 AND 5),
  ventana_inicio timestamptz,
  CHECK ((semilla_cifrada IS NULL) = (ultimo IS NULL)),
  CHECK ((fallos = 0) = (ventana_inicio IS NULL))
);

CREATE TABLE retos_mfa (
  huella text PRIMARY KEY CHECK (huella ~ '^[0-9a-f]{64}$'),
  cuenta_id uuid NOT NULL REFERENCES cuentas ON DELETE CASCADE,
  vence timestamptz NOT NULL,
  semilla_cifrada bytea
);
CREATE INDEX retos_mfa_cuenta ON retos_mfa (cuenta_id, vence);

CREATE FUNCTION retirar_mfa() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM factores_mfa WHERE cuenta_id=NEW.id;
  DELETE FROM retos_mfa WHERE cuenta_id=NEW.id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER retiro_mfa AFTER UPDATE OF correo ON cuentas
  FOR EACH ROW WHEN (NEW.correo LIKE 'retirada:%')
  EXECUTE FUNCTION retirar_mfa();

-- Las sesiones anteriores a la exigencia del segundo factor ya no acreditan el acceso.
DELETE FROM sesiones;
