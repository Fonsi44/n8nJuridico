-- Adaptador local provisional. La clave de contenido no acompaña al fichero.
CREATE TABLE claves_documentos (
  expediente_id uuid PRIMARY KEY REFERENCES expedientes,
  clave bytea NOT NULL CHECK (octet_length(clave)=32)
);

CREATE TABLE documentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id uuid NOT NULL REFERENCES expedientes,
  autor_id uuid NOT NULL REFERENCES cuentas,
  titulo text CHECK (length(btrim(titulo)) BETWEEN 1 AND 120),
  formato text NOT NULL CHECK (formato IN ('pdf','docx','png','jpeg')),
  tamano integer NOT NULL CHECK (tamano > 0),
  sha256 text NOT NULL CHECK (sha256 ~ '^[0-9a-f]{64}$'),
  paginas integer CHECK (paginas BETWEEN 1 AND 2000),
  creado timestamptz NOT NULL DEFAULT now(),
  UNIQUE (expediente_id,sha256)
);
CREATE INDEX documentos_expediente ON documentos (expediente_id,creado DESC);
