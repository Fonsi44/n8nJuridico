# Integraciones locales de Cotejo · 14/12/2026

Se consultó la configuración registrada en Google Cloud y Microsoft Entra con las cuentas ya
activas en el Mac. La consulta de Google se limitó al proyecto de pruebas de Cotejo indicado
por el propietario, distinto del proyecto predeterminado. No se modificó la configuración
local. Se omitieron las identidades de cuenta, las credenciales y los identificadores privados.

## Google

La consulta `gcloud services list --enabled --project=n8njuridico-web-pruebas --format='value(config.name)'`
confirmó los seis servicios de la web. Calendar figura en el catálogo con el nombre siguiente.

| Servicio | Nombre registrado |
| --- | --- |
| Gmail | `gmail.googleapis.com` |
| Drive | `drive.googleapis.com` |
| Calendar | `calendar-json.googleapis.com` |
| People | `people.googleapis.com` |
| Tasks | `tasks.googleapis.com` |
| Picker | `picker.googleapis.com` |

No hizo falta activar ninguna API. El resultado solo acredita la disponibilidad de los servicios
en el proyecto consultado. Quedan fuera de esta comprobación la pantalla de consentimiento,
las restricciones de credenciales, los intercambios de OAuth y la verificación pública de la aplicación.

## Microsoft Entra

La consulta `az ad app list` se filtró en origen por `displayName eq 'Cotejo web local'`.
Se proyectaron la audiencia, los retornos web, los campos de identidad opcionales, los permisos
declarados y la verificación del editor. Se compararon localmente los valores y solo se registraron
recuentos y coincidencias.

- Apareció un registro para cuentas de organizaciones y personales. El editor sigue sin verificar.
- Hay dos retornos web locales. Uno coincide con el de inicio de sesión que utiliza la web,
  `http://localhost:3100/api/auth/callback/microsoft-entra-id`.
  [El selector de origen](../../web/lib/cuenta/retorno.ts) sigue reservando la IP local a Google.
- En la configuración del token de identidad figura el campo opcional `xms_edov`.
- Hay un único permiso delegado declarado, `User.Read`. El registro de ese permiso no acredita
  el consentimiento de un usuario o administrador ni enumera los ámbitos solicitados dinámicamente.

La comprobación se limitó a consultas. No hubo cambios de aplicaciones, permisos, credenciales
o cuentas. No se consultó la facturación ni se conectó un expediente a ningún proveedor.
Los recorridos locales con las conexiones visibles y el motor apagado siguen siendo pruebas
con datos sintéticos. Para afirmar que un intercambio funciona hace falta el recibo de ese flujo.
