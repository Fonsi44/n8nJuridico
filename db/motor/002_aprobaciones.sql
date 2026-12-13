-- NUEVO-PORQUE: conservar la revisión por asunto sin persistir el texto revisado.
-- El orden binario UTF-8 no depende de la configuración regional del servidor.
CREATE FUNCTION expediente.ids_documento_validos(ids text[]) RETURNS boolean
LANGUAGE sql IMMUTABLE
RETURN NOT EXISTS (
  SELECT FROM unnest(ids) AS d(id)
  WHERE id IS NULL OR btrim(id) = '' OR length(id) > 256
) AND ids = ARRAY(SELECT DISTINCT id COLLATE "C" FROM unnest(ids) AS d(id) ORDER BY 1);
REVOKE EXECUTE ON FUNCTION expediente.ids_documento_validos(text[]) FROM PUBLIC;

CREATE TABLE expediente.estado_aprobacion (
  despacho_id text,
  expediente_id text,
  revision uuid NOT NULL,
  documentos text[] NOT NULL CHECK (expediente.ids_documento_validos(documentos)),
  conjunto text NOT NULL CHECK (conjunto ~ '^[0-9a-f]{64}$'),
  PRIMARY KEY (despacho_id, expediente_id),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.asuntos
);

CREATE TABLE expediente.huellas_pasaje (
  despacho_id text,
  expediente_id text,
  pasaje_id text NOT NULL CHECK (btrim(pasaje_id) <> '' AND length(pasaje_id) <= 256),
  pasaje text NOT NULL CHECK (pasaje ~ '^[0-9a-f]{64}$'),
  diccionario text NOT NULL CHECK (diccionario ~ '^[0-9a-f]{64}$'),
  politica text NOT NULL CHECK (politica ~ '^[0-9a-f]{64}$'),
  detectores text NOT NULL CHECK (detectores ~ '^[0-9a-f]{64}$'),
  ocr text NOT NULL CHECK (ocr ~ '^[0-9a-f]{64}$'),
  PRIMARY KEY (despacho_id, expediente_id, pasaje_id),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.estado_aprobacion
);

-- El historial sobrevive a la retirada del pasaje. Solo referencia el estado del asunto.
CREATE TABLE expediente.aprobaciones (
  despacho_id text,
  expediente_id text,
  pasaje_id text NOT NULL CHECK (btrim(pasaje_id) <> '' AND length(pasaje_id) <= 256),
  aprobacion_id uuid DEFAULT gen_random_uuid(),
  pasaje text NOT NULL CHECK (pasaje ~ '^[0-9a-f]{64}$'),
  diccionario text NOT NULL CHECK (diccionario ~ '^[0-9a-f]{64}$'),
  politica text NOT NULL CHECK (politica ~ '^[0-9a-f]{64}$'),
  detectores text NOT NULL CHECK (detectores ~ '^[0-9a-f]{64}$'),
  ocr text NOT NULL CHECK (ocr ~ '^[0-9a-f]{64}$'),
  conjunto text NOT NULL CHECK (conjunto ~ '^[0-9a-f]{64}$'),
  usuario_id text NOT NULL,
  aprobada_en timestamptz NOT NULL DEFAULT clock_timestamp(),
  invalidada_en timestamptz,
  PRIMARY KEY (despacho_id, expediente_id, aprobacion_id),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.estado_aprobacion
);

CREATE UNIQUE INDEX aprobacion_vigente ON expediente.aprobaciones
  (despacho_id, expediente_id, pasaje_id) WHERE invalidada_en IS NULL;

DO $permisos$
DECLARE
  exp text := current_setting('app.rol_expediente');
  tabla text;
BEGIN
  FOREACH tabla IN ARRAY ARRAY['estado_aprobacion', 'huellas_pasaje', 'aprobaciones'] LOOP
    EXECUTE format('ALTER TABLE expediente.%I ENABLE ROW LEVEL SECURITY', tabla);
    EXECUTE format('ALTER TABLE expediente.%I FORCE ROW LEVEL SECURITY', tabla);
    EXECUTE format('CREATE POLICY por_asunto ON expediente.%I
      USING (expediente.autorizado(despacho_id, expediente_id))
      WITH CHECK (expediente.autorizado(despacho_id, expediente_id))', tabla);
    EXECUTE format('REVOKE ALL ON expediente.%I FROM PUBLIC', tabla);
  END LOOP;
  EXECUTE format('GRANT EXECUTE ON FUNCTION expediente.ids_documento_validos(text[]) TO %I', exp);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE ON expediente.estado_aprobacion TO %I', exp);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON expediente.huellas_pasaje TO %I', exp);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE (invalidada_en) ON expediente.aprobaciones TO %I', exp);
END
$permisos$;
