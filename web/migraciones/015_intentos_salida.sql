-- Conservar un intento incierto aunque se pierda la transacción del recibo.
-- No se guarda el contenido, direcciones de destino ni credenciales.
ALTER TABLE enlaces_salida
 ADD COLUMN revision_pendiente uuid UNIQUE,
 ADD COLUMN huella_pendiente char(64) CHECK (huella_pendiente ~ '^[0-9a-f]{64}$'),
 ADD COLUMN version_pendiente uuid,
 ADD CONSTRAINT intento_integro CHECK(num_nonnulls(revision_pendiente,huella_pendiente,version_pendiente) IN (0,3));
