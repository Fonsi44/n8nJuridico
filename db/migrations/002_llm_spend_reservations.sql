CREATE TABLE llm_spend_reservations (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  micros numeric NOT NULL CHECK (micros >= 0),
  at timestamptz NOT NULL DEFAULT now()
);
