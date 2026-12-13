-- El sobre incluye partes, enlaces a clientes, datos procesales y cuestiones.
-- La versión cambia al sustituir la ficha completa bajo el bloqueo del asunto.
CREATE TABLE fichas_asunto (
  expediente_id uuid PRIMARY KEY REFERENCES expedientes ON DELETE CASCADE,
  version uuid NOT NULL,
  ficha_cifrada bytea NOT NULL
);
