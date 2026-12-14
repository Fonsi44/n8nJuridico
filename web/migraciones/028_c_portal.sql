CREATE TABLE preparaciones_portal (
  id uuid PRIMARY KEY,
  despacho_id uuid NOT NULL,
  expediente_id uuid NOT NULL,
  autor_id uuid NOT NULL REFERENCES cuentas,
  operacion_id uuid NOT NULL,
  acceso uuid NOT NULL,
  documento_id uuid,
  compartido boolean NOT NULL,
  creada timestamptz NOT NULL,
  vence timestamptz NOT NULL,
  cancelada timestamptz,
  detalle_cifrado bytea NOT NULL,
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expedientes(despacho_id, id) ON DELETE CASCADE,
  FOREIGN KEY (expediente_id, documento_id) REFERENCES documentos(expediente_id, id),
  UNIQUE (despacho_id, expediente_id, autor_id, operacion_id),
  CHECK (vence > creada),
  CHECK (cancelada IS NULL OR (creada <= cancelada AND cancelada < vence))
);
