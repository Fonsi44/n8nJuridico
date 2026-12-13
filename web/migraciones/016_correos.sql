-- El fichero MIME es un original cifrado. Los campos del remitente y el asunto
-- solo se leen al abrirlo. Los títulos opcionales los escribe el usuario.
CREATE TABLE correos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 despacho_id uuid NOT NULL, expediente_id uuid NOT NULL,
 autor_id uuid NOT NULL REFERENCES cuentas,
 titulo text CHECK (length(btrim(titulo)) BETWEEN 1 AND 120),
 tamano integer NOT NULL CHECK(tamano BETWEEN 1 AND 10485760),
 sha256 text NOT NULL CHECK(sha256 ~ '^[0-9a-f]{64}$'),
 creado timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(despacho_id,expediente_id) REFERENCES expedientes(despacho_id,id) ON DELETE CASCADE,
 UNIQUE(expediente_id,sha256), UNIQUE(despacho_id,expediente_id,id)
);
CREATE INDEX correos_por_asunto ON correos(expediente_id,creado DESC);
CREATE TABLE origenes_correo (
 despacho_id uuid NOT NULL, expediente_id uuid NOT NULL, correo_id uuid NOT NULL,
 servicio text NOT NULL CHECK(servicio IN ('local','gmail','outlook')),
 id_externo text NOT NULL CHECK(octet_length(id_externo) BETWEEN 1 AND 1024),
 importado timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(despacho_id,expediente_id,correo_id,servicio,id_externo),
 FOREIGN KEY(despacho_id,expediente_id,correo_id) REFERENCES correos(despacho_id,expediente_id,id) ON DELETE CASCADE
);
ALTER TABLE documentos ADD UNIQUE(expediente_id,id);
CREATE TABLE adjuntos_correo (
 despacho_id uuid NOT NULL, expediente_id uuid NOT NULL, correo_id uuid NOT NULL,
 orden smallint NOT NULL CHECK(orden BETWEEN 1 AND 10),
 documento_id uuid NOT NULL,
 PRIMARY KEY(despacho_id,expediente_id,correo_id,orden),
 FOREIGN KEY(despacho_id,expediente_id,correo_id) REFERENCES correos(despacho_id,expediente_id,id) ON DELETE CASCADE,
 FOREIGN KEY(expediente_id,documento_id) REFERENCES documentos(expediente_id,id)
);
CREATE INDEX adjuntos_por_documento ON adjuntos_correo(expediente_id,documento_id);
