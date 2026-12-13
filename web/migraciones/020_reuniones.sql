-- Conservar solo el último enlace confirmado de la cita, cifrado.
-- La referencia de conciliación sobrevive aunque deje de ser visible el enlace.
ALTER TABLE enlaces_salida ADD COLUMN reunion_cifrada bytea,
 ADD COLUMN permiso_pendiente uuid,
 ADD CONSTRAINT permiso_de_intento CHECK (permiso_pendiente IS NULL OR revision_pendiente IS NOT NULL),
 ADD CONSTRAINT reunion_con_recibo CHECK (reunion_cifrada IS NULL OR
   (servicio IN ('meet','teams') AND recibo IS NOT NULL AND octet_length(reunion_cifrada) BETWEEN 30 AND 2048));

CREATE FUNCTION retirar_reunion_cambiada() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
 UPDATE enlaces_salida SET reunion_cifrada=NULL
   WHERE expediente_id=OLD.expediente_id AND origen=OLD.id AND reunion_cifrada IS NOT NULL;
 RETURN NULL;
END $$;
CREATE TRIGGER retirar_enlace_cita AFTER UPDATE ON tareas FOR EACH ROW
 WHEN (OLD.version IS DISTINCT FROM NEW.version) EXECUTE FUNCTION retirar_reunion_cambiada();
CREATE TRIGGER quitar_enlace_cita AFTER DELETE ON tareas FOR EACH ROW
 WHEN (OLD.clase='cita') EXECUTE FUNCTION retirar_reunion_cambiada();

CREATE FUNCTION retirar_reunion_desconectada() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
 UPDATE enlaces_salida SET reunion_cifrada=NULL
   WHERE cuenta_id=OLD.cuenta_id AND proveedor=OLD.proveedor AND servicio=OLD.servicio
    AND sujeto=OLD.sujeto AND reunion_cifrada IS NOT NULL;
 RETURN NULL;
END $$;
CREATE TRIGGER quitar_reunion_conexion AFTER DELETE ON conexiones FOR EACH ROW
 WHEN (OLD.servicio IN ('meet','teams')) EXECUTE FUNCTION retirar_reunion_desconectada();
CREATE TRIGGER cambiar_reunion_identidad AFTER UPDATE OF sujeto,creada ON conexiones FOR EACH ROW
 WHEN ((OLD.sujeto,OLD.creada) IS DISTINCT FROM (NEW.sujeto,NEW.creada) AND OLD.servicio IN ('meet','teams'))
 EXECUTE FUNCTION retirar_reunion_desconectada();
