# P1-INVITACION-RECORRIDOS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-invitacion-recorridos`; suite de recorridos ejecutada por el coordinador)

## Comprobaciones del coordinador

- Diff: `utiles.ts` con el ayudante `invitarYAceptar` y cinco recorridos. No toca producto.
- Las aserciones retiradas de los specs (`expect(incorporar.status()).toBe(200)`) pasan al ayudante, que comprueba el
  estado de la invitación y del canje.
- Suite completa en el worktree (`.env.local` de main enlazado y retirado): 142 de 146. Cuatro fallos, todos conocidos:
  - `cuenta.spec.ts:16` y `:129`: entran por el formulario, que espera a G-MFA-UI (rotura planificada de G-MFA).
  - `expedientes.spec.ts:48`: invita con el botón de la pantalla de equipo, y `Equipo.tsx` descarta el código; queda
    para P1-INVITACION-UI.
  - `visor.spec.ts:101`: inestable (falló una de dos repeticiones y pasó la otra) y ajeno a este cambio (#0055).
- Con esto pasan cinco de los seis recorridos de #0051.

## Hallazgos

- P3: `expedientes.spec.ts:48` necesita la interfaz de invitaciones (P1-INVITACION-UI).

Aprendido: nada nuevo

## Commit

test(recorridos): P1-INVITACION-RECORRIDOS, la incorporación invita y acepta la invitación

Por qué: #0051; desde P1-CUENTA-VERIFICACION incorporar solo crea una invitación y los recorridos nunca la aceptaban.
Qué: invitarYAceptar en utiles.ts (invita el titular y canjea el invitado con conCuenta) y su uso en clientes, correos,
documentos, expedientes y redaccion.
Prueba: suite de recorridos 142 de 146 en el worktree; los cuatro fallos, conocidos y explicados.

## Nota del coordinador (13/12/2026, 22:45)

- Causa exacta de `expedientes.spec.ts:48`: el servidor sí devuelve el código (`web/lib/cuenta/despacho.ts:134` lo pone
  en `message` en las dos vías). El recorrido lee el cuerpo de la respuesta capturada con `waitForResponse` después de
  que la pantalla recargue, y Playwright ya no lo conserva, así que `json()` da null. Es de la prueba, no del
  producto. Lo cierra P1-INVITACION-UI leyendo el código en la pantalla.
