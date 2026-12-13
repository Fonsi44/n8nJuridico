-- El dueño provisiona asuntos y asignaciones. Los logins de servicio solo gestionan su contenido.
CREATE SCHEMA IF NOT EXISTS expediente;
CREATE SCHEMA IF NOT EXISTS reid;
REVOKE ALL ON SCHEMA expediente, reid FROM PUBLIC;

CREATE TABLE IF NOT EXISTS expediente.asuntos (
  despacho_id text CHECK (btrim(despacho_id) <> ''),
  expediente_id text CHECK (btrim(expediente_id) <> ''),
  PRIMARY KEY (despacho_id, expediente_id)
);

CREATE TABLE IF NOT EXISTS expediente.miembros_asunto (
  despacho_id text,
  expediente_id text,
  usuario_id text CHECK (btrim(usuario_id) <> ''),
  PRIMARY KEY (despacho_id, expediente_id, usuario_id),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.asuntos
);

CREATE TABLE IF NOT EXISTS expediente.documentos (
  despacho_id text,
  expediente_id text,
  id text,
  contenido text NOT NULL,
  PRIMARY KEY (despacho_id, expediente_id, id),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.asuntos
);

CREATE TABLE IF NOT EXISTS reid.equivalencias (
  despacho_id text,
  expediente_id text,
  id text,
  contenido text NOT NULL,
  PRIMARY KEY (despacho_id, expediente_id, id),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.asuntos
);

ALTER TABLE expediente.miembros_asunto ENABLE ROW LEVEL SECURITY;
ALTER TABLE expediente.miembros_asunto FORCE ROW LEVEL SECURITY;
ALTER TABLE expediente.asuntos ENABLE ROW LEVEL SECURITY;
ALTER TABLE expediente.asuntos FORCE ROW LEVEL SECURITY;
ALTER TABLE expediente.documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE expediente.documentos FORCE ROW LEVEL SECURITY;
ALTER TABLE reid.equivalencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE reid.equivalencias FORCE ROW LEVEL SECURITY;

-- La propia fila prueba la pertenencia. Nunca se consulta esta tabla desde su política.
DROP POLICY IF EXISTS asignacion ON expediente.miembros_asunto;
CREATE POLICY asignacion ON expediente.miembros_asunto FOR SELECT USING (
  despacho_id = nullif(current_setting('app.despacho_id', true), '')
  AND expediente_id = nullif(current_setting('app.asunto_id', true), '')
  AND usuario_id = nullif(current_setting('app.usuario_id', true), '')
);

-- reid necesita comprobar pertenencia sin poder leer miembros. El dueño puede eludir
-- RLS, por lo que aquí se verifican explícitamente las tres dimensiones.
CREATE OR REPLACE FUNCTION expediente.autorizado(despacho text, asunto text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog
RETURN despacho = nullif(current_setting('app.despacho_id', true), '')
  AND asunto = nullif(current_setting('app.asunto_id', true), '')
  AND EXISTS (
    SELECT 1 FROM expediente.miembros_asunto m
    WHERE m.despacho_id = despacho AND m.expediente_id = asunto
      AND m.usuario_id = nullif(current_setting('app.usuario_id', true), '')
  );
REVOKE ALL ON FUNCTION expediente.autorizado(text, text) FROM PUBLIC;

DROP POLICY IF EXISTS por_asunto ON expediente.asuntos;
CREATE POLICY por_asunto ON expediente.asuntos FOR SELECT
  USING (expediente.autorizado(despacho_id, expediente_id));

DROP POLICY IF EXISTS por_asunto ON expediente.documentos;
CREATE POLICY por_asunto ON expediente.documentos
  USING (expediente.autorizado(despacho_id, expediente_id))
  WITH CHECK (expediente.autorizado(despacho_id, expediente_id));

DROP POLICY IF EXISTS por_asunto ON reid.equivalencias;
CREATE POLICY por_asunto ON reid.equivalencias
  USING (expediente.autorizado(despacho_id, expediente_id))
  WITH CHECK (expediente.autorizado(despacho_id, expediente_id));

DO $permisos$
DECLARE
  exp text := current_setting('app.rol_expediente');
  identificacion text := current_setting('app.rol_reid');
BEGIN
  IF (SELECT count(*) FROM pg_roles WHERE rolname::text IN (exp, identificacion)
      AND rolcanlogin AND NOT rolsuper AND NOT rolbypassrls) <> 2 THEN
    RAISE EXCEPTION 'Se requieren dos roles de aplicación distintos sin privilegios de RLS';
  END IF;
  EXECUTE format('GRANT USAGE ON SCHEMA expediente TO %I', exp);
  EXECUTE format('GRANT SELECT ON expediente.asuntos, expediente.miembros_asunto TO %I', exp);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON expediente.documentos TO %I', exp);
  EXECUTE format('GRANT USAGE ON SCHEMA reid TO %I', identificacion);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON reid.equivalencias TO %I', identificacion);
  EXECUTE format('GRANT EXECUTE ON FUNCTION expediente.autorizado(text, text) TO %I, %I',
                 exp, identificacion);
END
$permisos$;
