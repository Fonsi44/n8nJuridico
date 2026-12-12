-- Fichas de demostración por asunto. No conceden derechos de acceso.
CREATE TABLE clientes(
 id uuid PRIMARY KEY,
 despacho_id uuid NOT NULL, expediente_id uuid NOT NULL,
 autor_id uuid NOT NULL REFERENCES cuentas,
 huella char(64) NOT NULL CHECK(huella ~ '^[0-9a-f]{64}$'),
 ficha_cifrada bytea NOT NULL,
 creado timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(despacho_id,expediente_id) REFERENCES expedientes(despacho_id,id) ON DELETE CASCADE,
 UNIQUE(despacho_id,expediente_id,id),
 UNIQUE(expediente_id,huella)
);
CREATE TABLE origenes_cliente(
 despacho_id uuid NOT NULL, expediente_id uuid NOT NULL, cliente_id uuid NOT NULL,
 servicio text NOT NULL CHECK(servicio IN ('manual','people','contactos')),
 huella char(64) NOT NULL CHECK(huella ~ '^[0-9a-f]{64}$'),
 origen_cifrado bytea NOT NULL,
 importado timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(despacho_id,expediente_id,cliente_id) REFERENCES clientes(despacho_id,expediente_id,id) ON DELETE CASCADE,
 PRIMARY KEY(despacho_id,expediente_id,cliente_id,servicio,huella)
);
-- Una vista previa por usuario, sesión y expediente. Solo la huella de la selección.
CREATE TABLE selecciones_cliente(
 despacho_id uuid NOT NULL, expediente_id uuid NOT NULL, cuenta_id uuid NOT NULL,
 sesion char(64) NOT NULL REFERENCES sesiones(huella) ON DELETE CASCADE,
 huella char(64) NOT NULL CHECK(huella ~ '^[0-9a-f]{64}$'),
 vence timestamptz NOT NULL DEFAULT now() + interval '5 minutes',
 FOREIGN KEY(despacho_id,expediente_id) REFERENCES expedientes(despacho_id,id) ON DELETE CASCADE,
 FOREIGN KEY(despacho_id,cuenta_id) REFERENCES miembros(despacho_id,cuenta_id) ON DELETE CASCADE,
 PRIMARY KEY(despacho_id,expediente_id,cuenta_id,sesion)
);
CREATE INDEX caducidad_contacto ON selecciones_cliente(vence);
