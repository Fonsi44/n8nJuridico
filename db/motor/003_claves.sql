-- NUEVO-PORQUE: persistir el par de sobres y mantener las marcas fuera de su copia.
-- Migración común. Cada destino recibe escrituras de una sola de estas tablas.
CREATE TABLE expediente.claves_envueltas (
  despacho_id text,
  expediente_id text,
  id_maestra text NOT NULL CHECK (btrim(id_maestra) <> ''),
  contenido bytea NOT NULL,
  equivalencias bytea NOT NULL,
  PRIMARY KEY (despacho_id, expediente_id),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.asuntos
);

CREATE TABLE expediente.registro_borrados (
  despacho_id text,
  expediente_id text,
  marcado_en timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (despacho_id, expediente_id),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.asuntos
);

DO $permisos$
DECLARE
  exp text := current_setting('app.rol_expediente');
  identificacion text := current_setting('app.rol_reid');
  tabla text;
BEGIN
  FOREACH tabla IN ARRAY ARRAY['claves_envueltas', 'registro_borrados'] LOOP
    EXECUTE format('ALTER TABLE expediente.%I ENABLE ROW LEVEL SECURITY', tabla);
    EXECUTE format('ALTER TABLE expediente.%I FORCE ROW LEVEL SECURITY', tabla);
    EXECUTE format('CREATE POLICY por_asunto ON expediente.%I
      USING (expediente.autorizado(despacho_id, expediente_id))
      WITH CHECK (expediente.autorizado(despacho_id, expediente_id))', tabla);
    EXECUTE format('REVOKE ALL ON expediente.%I FROM PUBLIC, %I, %I', tabla, identificacion, exp);
    EXECUTE format('GRANT SELECT, INSERT ON expediente.%I TO %I', tabla, exp);
  END LOOP;
  EXECUTE format('GRANT DELETE ON expediente.claves_envueltas TO %I', exp);
END
$permisos$;
