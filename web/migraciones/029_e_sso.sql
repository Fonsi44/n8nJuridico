CREATE TABLE vinculos_sso (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  despacho_id uuid NOT NULL,
  cuenta_id uuid NOT NULL,
  indice text NOT NULL CHECK (indice ~ '^[0-9a-f]{64}$'),
  UNIQUE (despacho_id, indice),
  FOREIGN KEY (despacho_id, cuenta_id) REFERENCES miembros(despacho_id, cuenta_id) ON DELETE CASCADE
);

CREATE TABLE intentos_sso (
  huella text PRIMARY KEY CHECK (huella ~ '^[0-9a-f]{64}$'),
  vinculo_id uuid NOT NULL REFERENCES vinculos_sso(id) ON DELETE CASCADE,
  vence timestamptz NOT NULL
);
CREATE INDEX intentos_sso_vinculo ON intentos_sso (vinculo_id);
