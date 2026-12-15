# H16-GANCHOSH · #0154

integrar la rama: NO
verificado: SÍ (61 pruebas focales, 391 de herramientas, saber lint y mutación focal de normas.mjs. Medición general incompleta).

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude).
D32 sustituido por revisión independiente de Codex (propietario, 14/12).

## Hallazgos

El único archivo del parche es herramientas/lib/normas-cobertura.test.mjs. Las expectativas siguientes impiden integrarlo.

1. P2, línea 387. La prueba exige denegar curl -only pese a tener destino explícito. Repetí ambas grafías sobre un archivo local. Tanto -only como -o nly guardaron el cuerpo en nly con stdout vacío. evaluarBash deniega la primera y admite la segunda. Registrada la discrepancia en #0229.
2. P2, línea 178. La prueba trata git commit -a -- docs como una confirmación viable. Git rechazó esa combinación con código 128 en un repositorio temporal con --dry-run. Retirar la expectativa y revisar la semántica de las demás órdenes.
3. P3, línea 151. El doble devuelve docs/evidencia/a incluso para git add -f -- notas desde docs. El adaptador de gancho.mjs filtra por las rutas solicitadas. Comprobar tanto resultados posibles como argumentos.

## Mediciones

Cotejé los JSON con el fuente. La base registra 597 eliminados de 1201. Repetí la focal del archivo completo con normas*.test.mjs y obtuve 1070 eliminados, 125 supervivientes y 6 agotados. El 89,09 % excluye agotados del numerador. La general con todas las suites alcanzó 18 de 1201 en mi repetición antes del límite de 284 s (salida 124). No hay dictamen de la general. El lint se repitió correctamente con el Git del worktree tras detectar que GIT_DIR inválido impedía consultar el repositorio.

Aprendido: nada nuevo

## Commit

test(ganchos): ampliar la cobertura de las normas de herramientas

Se devuelve la entrega para corregir las expectativas y los dobles antes de integrar.
