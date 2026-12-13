CREATE TABLE decisiones_conflicto (
  id uuid PRIMARY KEY,
  despacho_id uuid NOT NULL,
  expediente_id uuid NOT NULL,
  actor_id uuid NOT NULL REFERENCES cuentas,
  creada timestamptz NOT NULL DEFAULT now(),
  evidencia_cifrada bytea NOT NULL,
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expedientes(despacho_id, id)
);

CREATE INDEX conflictos_por_asunto ON decisiones_conflicto(despacho_id, expediente_id);
