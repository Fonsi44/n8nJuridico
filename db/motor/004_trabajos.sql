-- NUEVO-PORQUE: conservar la concesión y un único efecto conciliable por etapa.
CREATE TABLE expediente.trabajos (
  despacho_id text,
  expediente_id text,
  clave text CHECK (clave ~ '^[0-9a-f]{64}$'),
  creado timestamptz NOT NULL DEFAULT clock_timestamp(),
  estado text NOT NULL DEFAULT 'pendiente' CHECK (estado IN
    ('pendiente','concedido','incierto','completado','cancelado','cuarentena')),
  generacion bigint NOT NULL DEFAULT 0 CHECK (generacion >= 0),
  intentos bigint NOT NULL DEFAULT 0 CHECK (intentos BETWEEN 0 AND max_intentos),
  max_intentos bigint NOT NULL CHECK (max_intentos BETWEEN 1 AND 9007199254740991),
  trabajador text CHECK (btrim(trabajador) <> '' AND octet_length(trabajador) <= 256),
  vence_en timestamptz,
  efecto_id text CHECK (efecto_id ~ '^[0-9a-f]{64}$'),
  huella_resultado text CHECK (huella_resultado ~ '^[0-9a-f]{64}$'),
  cancelado_en timestamptz,
  conciliacion_pendiente boolean NOT NULL DEFAULT false,
  PRIMARY KEY (despacho_id, expediente_id, clave),
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expediente.asuntos,
  CHECK (generacion = intentos),
  CHECK ((estado = 'concedido') = (trabajador IS NOT NULL)),
  CHECK ((estado = 'concedido') = (vence_en IS NOT NULL)),
  CHECK ((estado = 'completado') = (huella_resultado IS NOT NULL)),
  CHECK ((estado = 'cancelado') = (cancelado_en IS NOT NULL)),
  CHECK (estado <> 'incierto' OR conciliacion_pendiente),
  CHECK (NOT conciliacion_pendiente OR (efecto_id IS NOT NULL AND estado IN ('incierto','cancelado')))
);

CREATE INDEX trabajos_turno ON expediente.trabajos (despacho_id, expediente_id, creado, clave)
  WHERE estado IN ('pendiente','concedido');

ALTER TABLE expediente.trabajos ENABLE ROW LEVEL SECURITY;
ALTER TABLE expediente.trabajos FORCE ROW LEVEL SECURITY;
CREATE POLICY por_asunto ON expediente.trabajos
  USING (expediente.autorizado(despacho_id, expediente_id))
  WITH CHECK (expediente.autorizado(despacho_id, expediente_id));

DO $permisos$
DECLARE
  exp text := current_setting('app.rol_expediente');
BEGIN
  EXECUTE format('REVOKE ALL ON expediente.trabajos FROM PUBLIC, %I, %I',
                 current_setting('app.rol_reid'), exp);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE ON expediente.trabajos TO %I', exp);
END
$permisos$;
