-- La cola reparte los turnos sin bloquear la transacción durante una petición de red.
ALTER TABLE revocaciones_google ADD COLUMN ultimo_intento timestamptz;
CREATE INDEX turno_retirada ON revocaciones_google(ultimo_intento NULLS FIRST,vence,id);

-- Registro mínimo para que un sobre vencido pueda destruirse sin perder el aviso.
CREATE TABLE retiradas_vencidas (
 id uuid PRIMARY KEY,
 cuenta_id uuid REFERENCES cuentas ON DELETE SET NULL,
 servicio text NOT NULL,
 contada boolean NOT NULL DEFAULT false
);
CREATE INDEX retirada_sin_confirmar ON retiradas_vencidas(cuenta_id,servicio);
CREATE FUNCTION registrar_vencida() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
 INSERT INTO retiradas_vencidas(id,cuenta_id,servicio)
 VALUES(OLD.id,(SELECT id FROM cuentas WHERE id=OLD.cuenta_id),OLD.servicio);
 RETURN OLD;
END $$;
CREATE TRIGGER guardar_aviso_vencido AFTER DELETE ON revocaciones_google
 FOR EACH ROW WHEN(OLD.vence<=now()) EXECUTE FUNCTION registrar_vencida();

-- PostgreSQL entrega el aviso al confirmar la baja. No viaja el identificador de la cuenta.
CREATE FUNCTION notificar_baja() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM revocaciones_google WHERE cuenta_id=OLD.id) THEN
   PERFORM pg_notify('cotejo_baja_' || current_schema(),'');
 END IF;
 RETURN OLD;
END $$;
CREATE TRIGGER al_borrar_cuenta AFTER DELETE ON cuentas
 FOR EACH ROW EXECUTE FUNCTION notificar_baja();
