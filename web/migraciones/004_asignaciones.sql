-- Conservar los lectores que ya tenían acceso sin incorporar altas posteriores.
ALTER TABLE expedientes ADD CONSTRAINT asunto_por_despacho UNIQUE (despacho_id,id);
ALTER TABLE expedientes ADD COLUMN acceso uuid NOT NULL DEFAULT gen_random_uuid();

CREATE TABLE asignaciones (
  despacho_id uuid NOT NULL,
  expediente_id uuid NOT NULL,
  cuenta_id uuid NOT NULL,
  PRIMARY KEY (despacho_id,expediente_id,cuenta_id),
  FOREIGN KEY (despacho_id,expediente_id) REFERENCES expedientes(despacho_id,id) ON DELETE CASCADE,
  FOREIGN KEY (despacho_id,cuenta_id) REFERENCES miembros(despacho_id,cuenta_id) ON DELETE CASCADE
);

INSERT INTO asignaciones (despacho_id,expediente_id,cuenta_id)
  SELECT e.despacho_id,e.id,m.cuenta_id FROM expedientes e
  JOIN miembros m ON e.despacho_id=m.despacho_id
  WHERE e.compartido AND m.rol='miembro';
