CREATE TABLE codigos_recuperacion_mfa (
  cuenta_id uuid NOT NULL REFERENCES factores_mfa(cuenta_id) ON DELETE CASCADE,
  huella text PRIMARY KEY CHECK (huella ~ '^[0-9a-f]{64}$'),
  usado_en timestamptz
);
CREATE INDEX codigos_recuperacion_mfa_cuenta ON codigos_recuperacion_mfa (cuenta_id);
