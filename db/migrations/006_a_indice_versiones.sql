-- NUEVO-PORQUE: recuperar redacciones por fecha jurídica sin reconstruir el índice del chat.
CREATE TABLE IF NOT EXISTS boe_trozos_versiones (
  id text PRIMARY KEY,
  norma_id text NOT NULL,
  block_id text NOT NULL,
  version text NOT NULL,
  parte integer NOT NULL,
  vigente_desde date NOT NULL,
  vigente_hasta date,
  texto text NOT NULL,
  sha256 text NOT NULL,
  derogada boolean NOT NULL,
  norma_copy_updated_at text NOT NULL,
  tsv tsvector GENERATED ALWAYS AS (boe_vector(texto)) STORED
);

CREATE INDEX IF NOT EXISTS boe_trozos_versiones_tsv_gin ON boe_trozos_versiones USING gin (tsv);
CREATE INDEX IF NOT EXISTS boe_trozos_versiones_bloque_fecha
  ON boe_trozos_versiones (norma_id, block_id, vigente_desde);
