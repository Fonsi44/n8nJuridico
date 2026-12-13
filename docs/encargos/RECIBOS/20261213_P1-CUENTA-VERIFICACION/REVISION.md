# P1-CUENTA-VERIFICACION · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-cuenta-verificacion` sobre `main` en `85b3aa5`)

## Pruebas repetidas por el coordinador

- Diff: los diez archivos permitidos (migración 022, `acceso.ts`, `identidad.ts`, `despacho.ts`, ruta de invitaciones,
  pruebas y el recorrido `asignaciones.spec.ts`); `app/api/despacho/route.ts` (carril C) sin tocar.
- Del RESULTADO: mutación 100 % en `acceso.ts`, `identidad.ts` y la ruta de invitaciones, y 94,12 % en `despacho.ts`;
  la integración repite el corte del 85 % por archivo (H13). El recorrido HTTP de invitación, asignación, retirada y
  reincorporación pasó con dos sesiones independientes; los dos casos de interfaz no arrancaron Chrome en el sandbox de
  Codex: los ejecuta el coordinador tras integrar.

## Hallazgos

- **P2, nueva tarjeta P1-INVITACION-UI:** `web/componentes/cuenta/Equipo.tsx` descarta la respuesta y anuncia «Miembro
  añadido al equipo»; con el flujo nuevo debe mostrar el código una vez y ofrecer el canje en la interfaz.
- Cierra los P1 #0017 y #0018 en la lógica, a falta de la interfaz y del recorrido con navegador.

Aprendido: nada nuevo

## Commit

fix(cuenta): P1-CUENTA-VERIFICACION, sin pre-secuestro de cuentas ni entrada en otro despacho (#0017, #0018)

Por qué: P1 de la auditoría D7 de la web: el alta con contraseña no verificaba el correo y una identidad verificada se
enlazaba a esa cuenta; incorporar añadía cuentas sin verificar.
Qué: cuentas verificadas solo por identidad de Google o Microsoft verificada; una identidad verificada no hereda una
cuenta sin verificar (se retira y se crea una nueva y limpia, con sesiones e integraciones revocadas); incorporar
siempre por invitación de un solo uso con aceptación en /api/cuenta/invitaciones; migración 022.
Prueba: mutación 100 % en tres archivos y 94,12 % en despacho.ts; recorrido HTTP de invitaciones con dos sesiones.
