-- La creación de una copia pudo deberse a un adjunto o a la nube.
-- Solo se registra una subida directa cuando se observa, sin reconstruir el pasado.
ALTER TABLE documentos ADD COLUMN primera_subida timestamptz;
