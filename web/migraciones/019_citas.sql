-- Citas del día civil en Europe/Madrid. La aplicación rechaza las horas
-- ambiguas o inexistentes antes de insertar, actualizar o preparar una salida.
ALTER TABLE tareas DROP CONSTRAINT tareas_clase_check,
  ADD COLUMN hora_inicio time,
  ADD COLUMN hora_fin time,
  ADD CONSTRAINT tareas_clase_check CHECK (clase IN ('tarea','plazo','cita')),
  ADD CONSTRAINT horario_cita CHECK (
    (clase <> 'cita' AND hora_inicio IS NULL AND hora_fin IS NULL)
    OR (clase = 'cita' AND hora_inicio IS NOT NULL AND hora_fin IS NOT NULL
       AND hora_inicio < hora_fin AND hora_fin < time '24:00'
       AND extract(second FROM hora_inicio) = 0 AND extract(second FROM hora_fin) = 0)
  );

CREATE OR REPLACE FUNCTION actualizar_agenda() RETURNS trigger LANGUAGE plpgsql SET search_path FROM CURRENT AS $$
BEGIN
 IF (NEW.titulo,NEW.fecha,NEW.hecha,NEW.clase,NEW.hora_inicio,NEW.hora_fin) IS DISTINCT FROM
    (OLD.titulo,OLD.fecha,OLD.hecha,OLD.clase,OLD.hora_inicio,OLD.hora_fin) THEN
   NEW.version=gen_random_uuid();
   NEW.secuencia=OLD.secuencia+1;
 END IF;
 RETURN NEW;
END $$;
