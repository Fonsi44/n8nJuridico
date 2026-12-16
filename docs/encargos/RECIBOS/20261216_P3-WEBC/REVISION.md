# P3-WEBC

integrar la rama: SÍ
verificado: SÍ (parche exacto con --abbrev=7, git diff --check, lint y build, rojo del aviso previo y verde 1/1 de normas.spec.ts en Chromium con Postgres aislado, 160/160 en la repetición completa)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

P1 y P2 sin hallazgos. Resuelta la falta de evidencia de D32. La versión anterior falla por el texto, la nueva permite buscar por título y alcanzar la ficha BOE-A-1994-26003. Los fallos previos del segundo factor también aparecen en la base. La página queda fuera de la puerta de mutación.

P3. toContainText admite el párrafo oculto. Actualmente el aviso es visible. Conviene añadir toBeVisible al propio párrafo.

Aprendido: nada nuevo

## Commit

fix(web): P3-WEBC, precisar el alcance de la búsqueda de normas

Por qué: aclarar la cobertura de la copia de legislación consolidada.
Qué: precisar la búsqueda por título y comprobar el aviso y el enlace a la ficha.
Prueba: rojo y verde focal, lint, build y 160 recorridos.
