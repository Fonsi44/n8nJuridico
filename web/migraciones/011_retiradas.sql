-- Justificantes de uso único. El navegador recibe un localizador aleatorio.
CREATE TABLE avisos_conexion (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 cuenta_id uuid NOT NULL REFERENCES cuentas ON DELETE CASCADE,
 sesion text NOT NULL REFERENCES sesiones(huella) ON DELETE CASCADE,
 proveedor text NOT NULL,
 servicio text NOT NULL,
 resultado text NOT NULL CHECK (resultado IN ('fallida','identidad','cancelada','conectada')),
 vence timestamptz NOT NULL DEFAULT now() + interval '10 minutes'
);
CREATE INDEX avisos_pendientes ON avisos_conexion(vence);
-- La retirada pendiente carece de relación de lectura con la cuenta o el expediente.
-- Se conserva exclusivamente un sobre cifrado que permite solicitar la revocación.
CREATE TABLE revocaciones_google (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 cuenta_id uuid NOT NULL,
 servicio text NOT NULL,
 tipo text NOT NULL CHECK (tipo IN ('acceso','renovacion')),
 sobre bytea NOT NULL,
 vence timestamptz NOT NULL DEFAULT now() + interval '24 hours',
 UNIQUE(cuenta_id, servicio)
);
CREATE INDEX revocaciones_por_plazo ON revocaciones_google(vence);
CREATE FUNCTION preparar_retirada_google() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
 INSERT INTO revocaciones_google(cuenta_id,servicio,tipo,sobre)
 SELECT OLD.id,servicio,
   CASE WHEN renovacion_cifrada IS NULL THEN 'acceso' ELSE 'renovacion' END,
   COALESCE(renovacion_cifrada,acceso_cifrado)
 FROM conexiones WHERE cuenta_id=OLD.id AND proveedor='google'
 ON CONFLICT DO NOTHING;
 RETURN OLD;
END $$;
CREATE TRIGGER preparar_desconexion BEFORE DELETE ON cuentas
 FOR EACH ROW EXECUTE FUNCTION preparar_retirada_google();
