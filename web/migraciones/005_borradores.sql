-- El escrito de trabajo es privado incluso en un asunto compartido.
-- Solo se conservan identificadores de cita, nunca una copia editable del literal.
CREATE TABLE borradores (
 expediente_id uuid NOT NULL REFERENCES expedientes ON DELETE CASCADE,
 cuenta_id uuid NOT NULL REFERENCES cuentas ON DELETE CASCADE,
 version uuid NOT NULL DEFAULT gen_random_uuid(),
 escrito jsonb NOT NULL CHECK (jsonb_typeof(escrito)='object'),
 actualizado timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(expediente_id,cuenta_id)
);
