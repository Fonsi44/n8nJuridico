# F1-FUTURAS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-futuras`; base `chat` comprobada antes y después)

## Pruebas repetidas por el coordinador

- Diff: `src/indice/cargar-versiones.ts` (punto de entrada `main` con guarda, como `cargar.ts`) y su prueba de base.
- Mutación del RESULTADO: `cargar-versiones.ts` 100 % (36 mutantes: 29 eliminados, 3 por tiempo, 4 sin compilar).
- La base real `chat` no cambió: `boe_trozos` 528.303 filas y `boe_trozos_versiones` 673.221, con la misma huella de
  ids antes y después (md5 0cb348e… y f11d608…).

## Cambios del coordinador

- `package.json`: script `indice:cargar-versiones`, igual que `indice:cargar`.

## Hallazgos

- P3: quién recarga a diario `boe_trozos_versiones` sigue sin dueño (la sincronización de las 12:00 o F1-PROVEEDOR);
  queda en el plan 5.

Aprendido: nada nuevo

## Commit

feat(indice): F1-FUTURAS, las versiones aún no vigentes se cargan y se buscan desde la copia

Por qué: #0013, 68 normas aún no vigentes no tenían trozos y eran invisibles; el modo «todas» ya incluye las futuras.
Qué: prueba de extremo a extremo con una norma solo futura y dos intervalos; punto de entrada ejecutable de
cargar-versiones y script indice:cargar-versiones.
Prueba: mutación 100 % en cargar-versiones.ts; base chat sin cambios (mismos recuentos y huellas).
