# #0186 P3 D32 F0-ANIOSD. src/pipeline/plan.ts admite una unidad con espacio antes de barra y período inválido. 3000 €/mensual devuelve null y 3000 € /mensual devuelve hoy. Valorar exigir período válido también con espacio y controles negativos. Fuera de las tarifas válidas de #0172.

- 2026-12-14T23:22:22Z `issue`: P3 D32 F0-ANIOSD. src/pipeline/plan.ts admite una unidad con espacio antes de barra y período inválido. 3000 €/mensual devuelve null y 3000 € /mensual devuelve hoy. Valorar exigir período válido también con espacio y controles negativos. Fuera de las tarifas válidas de #0172.
- 2026-12-15T03:46:13Z `fix`: 81b3a3a preserva la duda ante tarifas incompletas con y sin espacio tras la unidad.
