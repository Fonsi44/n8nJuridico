CREATE TABLE partes_horas (
  id uuid PRIMARY KEY,
  despacho_id uuid NOT NULL,
  expediente_id uuid NOT NULL,
  autor_id uuid NOT NULL REFERENCES cuentas,
  operacion_id uuid NOT NULL,
  inicio timestamptz NOT NULL,
  fin timestamptz,
  version uuid NOT NULL,
  detalle_cifrado bytea,
  FOREIGN KEY (despacho_id, expediente_id) REFERENCES expedientes(despacho_id, id) ON DELETE CASCADE,
  UNIQUE (despacho_id, expediente_id, autor_id, operacion_id),
  CHECK (fin IS NULL OR fin > inicio)
);

CREATE UNIQUE INDEX cronometro_activo ON partes_horas(despacho_id, expediente_id, autor_id)
  WHERE fin IS NULL;

-- El INSERT necesita conocer el instante devuelto por el servidor antes de cifrar la fecha.
-- Se comprueba el estado final de la fila, no la imagen provisional del INSERT.
CREATE FUNCTION exigir_detalle_horas() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM partes_horas WHERE id = NEW.id AND detalle_cifrado IS NULL) THEN
    RAISE EXCEPTION 'Falta el detalle del parte' USING ERRCODE = '23514';
  END IF;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER detalle_horas_completo AFTER INSERT OR UPDATE ON partes_horas
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (NEW.detalle_cifrado IS NULL)
  EXECUTE FUNCTION exigir_detalle_horas();
