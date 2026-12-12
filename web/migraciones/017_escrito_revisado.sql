-- El generador de DOCX incluye fechas y otros metadatos variables. La
-- revisión y la confirmación deben referirse al mismo archivo, byte a byte.
ALTER TABLE borradores
 ADD COLUMN docx_cifrado bytea,
 ADD COLUMN huella_vista char(64) CHECK(huella_vista ~ '^[0-9a-f]{64}$'),
 ADD CHECK ((docx_cifrado IS NULL) = (huella_vista IS NULL));
CREATE FUNCTION descartar_archivo_borrador() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 NEW.docx_cifrado=NULL;
 NEW.huella_vista=NULL;
 RETURN NEW;
END $$;
CREATE TRIGGER actualizar_borrador BEFORE UPDATE OF version, escrito ON borradores
FOR EACH ROW EXECUTE FUNCTION descartar_archivo_borrador();
