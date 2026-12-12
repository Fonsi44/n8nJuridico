-- Dos archivos elegidos pueden compartir los bytes y conservar procedencias distintas.
ALTER TABLE origenes_documento DROP CONSTRAINT origenes_documento_pkey;
ALTER TABLE origenes_documento ADD PRIMARY KEY (documento_id, proveedor, servicio, id_externo);
