---
titulo: Requisitos de Google, Microsoft, AppSource y las tiendas (I0)
fuentes: [docs/evidencia/2026-12-14-integraciones-locales.md, docs/empresa/fuentes/2026-12-13-verificacion-i0.md, https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification, https://developer.apple.com/programs/enroll/]
actualizado: 2026-12-14
---

Verificación I0 del Plan 7 (subagente, 13/12/2026, solo fuentes oficiales). Detalle y citas en el informe de
`docs/empresa/fuentes/2026-12-13-verificacion-i0.md`; lo que no consta allí va marcado «[no consta]».

## Configuración local comprobada el 14/12

La [consulta a Google y Microsoft](../../evidencia/2026-12-14-integraciones-locales.md)
confirmó los seis servicios previstos en el proyecto de pruebas de Google. En Entra constan
dos retornos web locales y el permiso delegado `User.Read`. El editor sigue sin verificar.
Estas consultas no prueban el consentimiento ni el intercambio de OAuth. Cualquier cambio
de aplicación, credenciales o permisos queda en manos del propietario.

## Google

- Restringidos (exigen CASA, anual, precio de cada evaluador): los de lectura de Gmail y `drive`, `drive.readonly`.
  Sensibles: `documents`, `gmail.send` y los de Meet. `drive.file` es no sensible y evita la revisión de ámbitos.
- Plazos: marca 2-3 días hábiles, sensibles unos 10, restringidos unas 6 semanas; sin verificar, 100 usuarios nuevos
  de por vida. Calendar, Tasks y Contacts no son restringidos (confirmado en I0; su clase concreta no consta), así que
  sin ámbitos restringidos de Gmail ni de Drive no hay CASA (plan de empresa §23). Desde I2-CORREO la web no pide
  `gmail.readonly`.

## Microsoft

- Verificación de editor gratuita, con cuenta del programa de socios, dominio propio y cuenta de trabajo de Entra.
- Los permisos delegados de la web (`Files.Read`, `Calendars.ReadWrite`, `Mail.Read`, `Tasks.ReadWrite`) no piden
  consentimiento de administrador; `Sites.Selected` sí.
- `Files.ReadWrite.AppFolder` solo vale para cuentas personales: Word en OneDrive con cuentas de trabajo necesita otro
  permiso (I2-NUBE-ESCRITOS).

## AppSource y tiendas

- Complemento de Word: certificación Microsoft 365 no obligatoria; atestación opcional y autoevaluada. Publicación en
  4-6 semanas, con Edge, Chrome, Firefox, Safari, web y Mac.
- Apple: 99 USD al año, D-U-N-S para una organización; la guía 4.2 puede rechazar una PWA envuelta sin funciones
  propias. Google Play: 25 USD una vez; cuenta personal nueva con prueba cerrada de 12 testers durante 14 días.
- Decisiones de gasto o cuenta, del propietario cuando haya dominio y marca (Plan 8): verificación de Google, cuenta de
  socio de Microsoft, cuentas de tienda (D-U-N-S gratuito primero).

Ver también [[plataforma-claude]].
