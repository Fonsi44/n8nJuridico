-- De dónde vino un documento importado: servicio, identificador externo y fecha. Sin contenido ni tokens.
CREATE TABLE origenes_documento (
  documento_id uuid PRIMARY KEY REFERENCES documentos ON DELETE CASCADE,
  proveedor text NOT NULL CHECK (proveedor IN ('google', 'microsoft')),
  servicio text NOT NULL CHECK (servicio ~ '^[a-z][a-z0-9_-]{1,30}$'),
  id_externo text NOT NULL CHECK (length(id_externo) BETWEEN 1 AND 200),
  importado timestamptz NOT NULL DEFAULT now()
);
