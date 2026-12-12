CREATE TABLE actividad_despacho (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  despacho_id uuid NOT NULL REFERENCES despachos,
  actor_id uuid NOT NULL REFERENCES cuentas,
  detalle text NOT NULL,
  fecha timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX historial_despacho ON actividad_despacho (despacho_id,id DESC);

CREATE TABLE expedientes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  despacho_id uuid NOT NULL REFERENCES despachos,
  creador_id uuid NOT NULL REFERENCES cuentas,
  nombre text NOT NULL CHECK (length(btrim(nombre)) BETWEEN 1 AND 120),
  compartido boolean NOT NULL DEFAULT false,
  creado timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX carpetas_despacho ON expedientes (despacho_id,creado DESC);
CREATE INDEX carpetas_titular ON expedientes (creador_id,creado DESC);

CREATE TABLE actividad (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  expediente_id uuid NOT NULL REFERENCES expedientes,
  actor_id uuid NOT NULL REFERENCES cuentas,
  detalle text NOT NULL,
  fecha timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX historial_expediente ON actividad (expediente_id,id DESC);

CREATE TABLE notas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id uuid NOT NULL REFERENCES expedientes,
  autor_id uuid NOT NULL REFERENCES cuentas,
  texto text NOT NULL CHECK (length(btrim(texto)) BETWEEN 1 AND 4000),
  creada timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notas_expediente ON notas (expediente_id,creada DESC);
CREATE TABLE tareas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id uuid NOT NULL REFERENCES expedientes,
  autor_id uuid NOT NULL REFERENCES cuentas,
  titulo text NOT NULL CHECK (length(btrim(titulo)) BETWEEN 1 AND 200),
  fecha date NOT NULL,
  hecha boolean NOT NULL DEFAULT false
);
CREATE INDEX tareas_expediente ON tareas (expediente_id,fecha);

-- Solo se asocia el turno elegido. El resto del hilo permanece en la cuenta del autor.
CREATE TABLE guardados (
  expediente_id uuid NOT NULL REFERENCES expedientes,
  turno_id uuid NOT NULL REFERENCES turnos,
  autor_id uuid NOT NULL REFERENCES cuentas,
  creado timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(expediente_id,turno_id)
);
CREATE INDEX guardados_expediente ON guardados (expediente_id,creado DESC);
