-- NUEVO-PORQUE: buscar títulos y frases en la misma copia que suministra los textos al chat.
CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM pg_ts_config WHERE cfgname = 'es_unaccent'
      AND cfgnamespace = current_schema()::regnamespace
  ) THEN
    CREATE TEXT SEARCH CONFIGURATION es_unaccent (COPY = pg_catalog.spanish);
  END IF;
END $$;

ALTER TEXT SEARCH CONFIGURATION es_unaccent
  ALTER MAPPING FOR word, hword, hword_part, asciiword, asciihword, hword_asciipart
  WITH public.unaccent, pg_catalog.spanish_stem;

-- RETURN vincula la configuración del esquema al definir la función, incluso si cambia search_path.
CREATE OR REPLACE FUNCTION boe_vector(text) RETURNS tsvector
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
RETURN to_tsvector('es_unaccent'::regconfig, $1);

CREATE TABLE IF NOT EXISTS boe_trozos (
  id text PRIMARY KEY,
  norma_id text NOT NULL,
  block_id text NOT NULL,
  parte integer NOT NULL,
  texto text NOT NULL,
  sha256 text NOT NULL,
  tsv tsvector GENERATED ALWAYS AS (boe_vector(texto)) STORED
);
CREATE INDEX IF NOT EXISTS boe_trozos_tsv_gin ON boe_trozos USING gin (tsv);

ALTER TABLE source_docs ADD COLUMN IF NOT EXISTS titulo_tsv tsvector
  GENERATED ALWAYS AS (boe_vector(metadata->>'titulo')) STORED;
CREATE INDEX IF NOT EXISTS source_docs_titulo_gin ON source_docs USING gin (titulo_tsv);

CREATE TABLE IF NOT EXISTS boe_trozos_marca (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  started_at timestamptz NOT NULL
);
