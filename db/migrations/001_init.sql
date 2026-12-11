-- NUEVO-PORQUE: crea las tablas de conversaciones, caché de fuentes y gasto de modelos.
CREATE TABLE conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  title text
);

CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id),
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  audit jsonb
);

CREATE TABLE source_docs (
  source text NOT NULL,
  doc_id text NOT NULL,
  metadata jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  source_updated_at text NOT NULL,
  PRIMARY KEY (source, doc_id)
);

CREATE TABLE source_blocks (
  source text NOT NULL,
  doc_id text NOT NULL,
  block_id text NOT NULL,
  titulo text NOT NULL,
  versions jsonb NOT NULL,
  fetched_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  PRIMARY KEY (source, doc_id, block_id)
);

CREATE TABLE search_cache (
  source text NOT NULL,
  query_hash text NOT NULL,
  results jsonb NOT NULL,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (source, query_hash)
);

CREATE TABLE llm_spend (
  id serial PRIMARY KEY,
  provider text NOT NULL,
  model text NOT NULL,
  input_tokens int NOT NULL,
  output_tokens int NOT NULL,
  eur numeric(10,6) NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
