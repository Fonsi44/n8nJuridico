-- El motor conserva el identificador de destino y su ETag. La web conoce una
-- referencia aleatoria distinta por cuenta, asunto, recurso, permiso e identidad.
CREATE TABLE enlaces_salida (
 referencia uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 despacho_id uuid NOT NULL,
 expediente_id uuid NOT NULL,
 cuenta_id uuid NOT NULL,
 proveedor text NOT NULL,
 sujeto text NOT NULL,
 servicio text NOT NULL,
 origen uuid NOT NULL,
 version_enviada uuid,
 recibo uuid,
 huella char(64) CHECK(huella ~ '^[0-9a-f]{64}$'),
 confirmado timestamptz,
 FOREIGN KEY(despacho_id,expediente_id) REFERENCES expedientes(despacho_id,id) ON DELETE CASCADE,
 FOREIGN KEY(despacho_id,cuenta_id) REFERENCES miembros(despacho_id,cuenta_id) ON DELETE CASCADE,
 FOREIGN KEY(cuenta_id,proveedor,sujeto) REFERENCES identidades(cuenta_id,proveedor,sujeto) ON DELETE CASCADE,
 UNIQUE(despacho_id,expediente_id,cuenta_id,proveedor,sujeto,servicio,origen),
 CHECK(num_nonnulls(version_enviada,recibo,huella,confirmado) IN (0,4))
);
CREATE INDEX estado_salida ON enlaces_salida(expediente_id,cuenta_id,servicio);
