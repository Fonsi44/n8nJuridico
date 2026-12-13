# I2-CORREO · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-correo`, RESULTADO y diff; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: los nueve archivos permitidos (`buzon.ts`, `activas.ts`, `servicios.ts`, tres pruebas y tres recorridos).
- `rg -n 'gmail\.(readonly|send|modify|compose)|Mail\.(Send|ReadWrite)|gmail\.googleapis\.com' web/lib web/app` da rc 1
  en el worktree: no queda ningún ámbito restringido de Gmail ni permiso de envío.
- Mutación del RESULTADO: `activas.ts` y `servicios.ts` 100 %; `buzon.ts` 97,22 %.

## Hallazgos

- P3: los tres recorridos se editaron sin ejecutarse; los ejecuta el coordinador tras integrar.
- P3, #0050: el mismo problema de `web/node_modules` que en D3-CONFLICTOS-REGLAS.
- Pendiente del coordinador: `web/app/legal/[pagina]/page.tsx:72-73` sigue diciendo «lectura de Gmail y Outlook».

Aprendido: nada nuevo

## Commit

feat(integraciones): I2-CORREO, correo por .eml y Outlook sin ámbitos restringidos de Gmail

Por qué: Plan 7; leer Gmail exige la evaluación CASA y el propietario decidió no pedir esos ámbitos.
Qué: se retira gmail.readonly y la lectura de Gmail; Outlook por Graph con una raíz única; las conexiones históricas de
Gmail no dan acceso; errores sin bytes del mensaje ni identificadores.
Prueba: mutación 100 % en activas.ts y servicios.ts y 97,22 % en buzon.ts; búsqueda de ámbitos sin coincidencias.

## Nota del coordinador (13/12/2026, 22:15)

- Los tres recorridos editados (`buzon`, `integraciones` y `permisos-pendientes`) pasaron en la línea base de `main`
  (140 de 146 en `9535d1a`).
