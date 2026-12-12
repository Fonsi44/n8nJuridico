-- NUEVO-PORQUE: distingue una norma íntegramente copiada y conserva el avance incremental.
ALTER TABLE source_docs ADD COLUMN copy_updated_at text;
ALTER TABLE source_blocks ADD COLUMN copy_position integer;

CREATE TABLE boe_copy_checkpoint (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  started_at timestamptz NOT NULL
);
