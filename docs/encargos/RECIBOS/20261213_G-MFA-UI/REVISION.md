# G-MFA-UI · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-mfa-ui`; recorridos ejecutados por el coordinador)

## Criterios fijados antes del resultado y comprobación

- Recorridos en el worktree (`.env.local` de main enlazado y retirado): 145 de 146. Pasan `cuenta.spec.ts:16` y `:129`,
  que eran la aceptación (el acceso por navegador vuelve). Solo falla `expedientes.spec.ts:48`, conocido (#0051,
  P1-INVITACION-UI).
- La prueba de carga en frío monta la página `/cuenta/mfa` (`cuenta-mfa-ui.test.tsx:5,100-102`), no solo el componente.
  La puerta no muta `app/**/*.tsx` (#0042), así que la lógica vive en `SegundoFactor`.
- El 200 de confirmación se valida con `z.object({id, correo})`, no estricto, y admite el `codigosRecuperacion` de
  G-MFA-RECUPERACIONB.
- Mutación del RESULTADO: `Acceso.tsx` 93,55 % (116 detectados, 8 supervivientes) y `SegundoFactor.tsx` 90,76 % (108 y
  11); suite web 349 de 349.

## Hallazgos

- P3: hasta G-MFA-UI-RECUPERACION, el alta no enseña códigos de recuperación (los descarta).

Aprendido: nada nuevo

## Commit

feat(cuenta): G-MFA-UI, pantalla del segundo factor que reabre el acceso por el navegador

Por qué: G-MFA cerró el acceso por formulario y por Google o Microsoft hasta tener una pantalla del segundo factor.
Qué: página /cuenta/mfa, que funciona cargada en frío con la cookie del reto; SegundoFactor para el alta (clave manual)
y la verificación; Acceso.tsx trata el 202; recorridos de cuenta con el formulario real del segundo factor.
Prueba: recorridos 145 de 146 (el fallo, conocido); mutación 93,55 % y 90,76 %; suite web 349/349.
