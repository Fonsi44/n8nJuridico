-- Una cuenta de proveedor (Google, Microsoft) no tiene contraseña propia.
ALTER TABLE cuentas ALTER COLUMN clave DROP NOT NULL;
CREATE TABLE identidades (
  proveedor text NOT NULL CHECK (proveedor IN ('google', 'microsoft')),
  sujeto text NOT NULL,
  cuenta_id uuid NOT NULL REFERENCES cuentas ON DELETE CASCADE,
  creada timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (proveedor, sujeto)
);
CREATE INDEX identidades_cuenta ON identidades (cuenta_id);
