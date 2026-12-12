-- Autorizaciones de una cuenta con un servicio externo. Los tokens se guardan cifrados (clave en WEB_TOKEN_KEY).
CREATE TABLE conexiones (
  cuenta_id uuid NOT NULL REFERENCES cuentas ON DELETE CASCADE,
  proveedor text NOT NULL CHECK (proveedor IN ('google', 'microsoft')),
  servicio text NOT NULL CHECK (servicio ~ '^[a-z][a-z0-9_-]{1,30}$'),
  alcances text[] NOT NULL,
  acceso_cifrado bytea NOT NULL,
  renovacion_cifrada bytea,
  vence timestamptz NOT NULL,
  creada timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (cuenta_id, proveedor, servicio)
);
