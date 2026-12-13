CREATE TABLE cuentas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  correo text NOT NULL UNIQUE CHECK (correo = lower(correo)),
  clave text NOT NULL,
  creada timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sesiones (
  huella text PRIMARY KEY,
  cuenta_id uuid NOT NULL REFERENCES cuentas ON DELETE CASCADE,
  vence timestamptz NOT NULL
);
CREATE INDEX sesiones_vencimiento ON sesiones (vence);
CREATE INDEX sesiones_cuenta ON sesiones (cuenta_id);

CREATE TABLE despachos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL DEFAULT 'Mi despacho' CHECK (length(btrim(nombre)) BETWEEN 1 AND 100)
);
CREATE TABLE miembros (
  despacho_id uuid NOT NULL REFERENCES despachos,
  cuenta_id uuid NOT NULL REFERENCES cuentas,
  rol text NOT NULL CHECK (rol IN ('titular','miembro')),
  alta timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (despacho_id, cuenta_id)
);
CREATE UNIQUE INDEX titular_despacho ON miembros (despacho_id) WHERE rol='titular';
CREATE INDEX membresias ON miembros (cuenta_id, despacho_id);

CREATE TABLE consumo (
  cuenta_id uuid NOT NULL REFERENCES cuentas,
  dia date NOT NULL,
  consultas integer NOT NULL CHECK (consultas > 0),
  PRIMARY KEY (cuenta_id, dia)
);

-- El identificador de la web pertenece a una cuenta. El del núcleo se resuelve en el servidor.
CREATE TABLE conversaciones (
  id uuid PRIMARY KEY,
  cuenta_id uuid NOT NULL REFERENCES cuentas,
  remota uuid NOT NULL,
  titulo text NOT NULL,
  actualizada timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX historial_cuenta ON conversaciones (cuenta_id, actualizada DESC, id);

CREATE TABLE turnos (
  id uuid PRIMARY KEY,
  conversacion_id uuid NOT NULL REFERENCES conversaciones,
  orden bigint GENERATED ALWAYS AS IDENTITY,
  pregunta text NOT NULL CHECK (length(pregunta) BETWEEN 1 AND 4000),
  respuesta jsonb NOT NULL,
  creado timestamptz NOT NULL DEFAULT now(),
  UNIQUE (conversacion_id, orden)
);
