-- El sujeto debe haberse vinculado antes al entrar en Cotejo. Las concesiones
-- históricas sin sujeto se pueden retirar, pero requieren volver a conectar.
ALTER TABLE conexiones ADD COLUMN sujeto text;
ALTER TABLE conexiones ADD COLUMN version uuid NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE identidades ADD UNIQUE (cuenta_id, proveedor, sujeto);
ALTER TABLE conexiones ADD FOREIGN KEY (cuenta_id, proveedor, sujeto)
  REFERENCES identidades(cuenta_id, proveedor, sujeto) ON DELETE CASCADE;

CREATE TABLE solicitudes_conexion (
  huella text PRIMARY KEY,
  cuenta_id uuid NOT NULL REFERENCES cuentas ON DELETE CASCADE,
  sesion text NOT NULL REFERENCES sesiones(huella) ON DELETE CASCADE,
  proveedor text NOT NULL CHECK (proveedor IN ('google','microsoft')),
  servicio text NOT NULL,
  origen text NOT NULL,
  vence timestamptz NOT NULL DEFAULT now() + interval '10 minutes',
  canje boolean NOT NULL DEFAULT false,
  UNIQUE(cuenta_id, proveedor, servicio)
);
CREATE INDEX sesiones_pendientes ON solicitudes_conexion(sesion);
CREATE INDEX caducidad_solicitud ON solicitudes_conexion(vence);
