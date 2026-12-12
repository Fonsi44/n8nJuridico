-- Los trozos anteriores quedan sin versión hasta la siguiente carga.
ALTER TABLE boe_trozos ADD COLUMN IF NOT EXISTS norma_copy_updated_at text;
