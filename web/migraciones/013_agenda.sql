-- Fecha civil escogida por el usuario. La versión evita actualizaciones perdidas.
ALTER TABLE tareas
 ADD COLUMN clase text NOT NULL DEFAULT 'tarea' CHECK (clase IN ('tarea','plazo')),
 ADD COLUMN version uuid NOT NULL DEFAULT gen_random_uuid(),
 ADD COLUMN uid_calendario uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
 ADD COLUMN secuencia integer NOT NULL DEFAULT 0 CHECK (secuencia>=0);
CREATE FUNCTION actualizar_agenda() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
 IF (NEW.titulo,NEW.fecha,NEW.hecha,NEW.clase) IS DISTINCT FROM
    (OLD.titulo,OLD.fecha,OLD.hecha,OLD.clase) THEN
   NEW.version=gen_random_uuid();
   NEW.secuencia=OLD.secuencia+1;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER revisar_agenda BEFORE UPDATE ON tareas
 FOR EACH ROW EXECUTE FUNCTION actualizar_agenda();
