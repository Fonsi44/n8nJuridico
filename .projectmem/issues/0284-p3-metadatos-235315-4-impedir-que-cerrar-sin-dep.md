# #0284 P3 METADATOS 235315-4. Impedir que cerrar sin depósito herede datos de Object.prototype. Usar celda sin prototipo y probarlo en aislamiento.

- 2026-12-16T23:02:42Z `issue`: P3 METADATOS 235315-4. Impedir que cerrar sin depósito herede datos de Object.prototype. Usar celda sin prototipo y probarlo en aislamiento. [src/llm/observacion.ts:23]
- 2026-12-16T23:33:09Z `fix`: 692fde73 crea la celda sin prototipo. Reproduce los casos negativos y el control positivo en hijo aislado.
