# Integraciones con Google y Microsoft

Registro de lo creado en las consolas y del estado de cada integración. Sin secretos. Escrito el 2026-12-12 por Claude
con las cuentas ya abiertas del propietario en Brave. Las consolas se manejaron con la extensión de Claude. La de
Codex no estaba disponible.

## Google Cloud
- Proyecto «n8nJuridico web pruebas» (`n8njuridico-web-pruebas`). Sin facturación. Creado nuevo: no existía.
- Google Auth Platform: app «Cotejo (pruebas)», tipo externo, estado **Prueba**; usuario de prueba: el propietario. No se
  envió a verificación. Se aceptó la política de datos de las APIs de Google con confirmación del propietario.
- Cliente OAuth web «Cotejo web local». Orígenes `http://127.0.0.1:3100` y `http://localhost:3100`; redirecciones
  `…/api/auth/callback/google` en ambos. Se añadió `localhost` porque Auth.js construye el retorno con ese nombre.
- APIs habilitadas: Drive, Calendar, Gmail, People y Tasks.
- La web envía `Referrer-Policy: strict-origin` solo con Drive encendido (la clave está restringida por referente; con `no-referrer` Google la rechazaba).
- Picker API habilitada. Clave de API de navegador «Cotejo Picker navegador», restringida a Google Picker API y a los
  referentes `http://localhost:3100/*` y `http://127.0.0.1:3100/*`; en `.env.local` como `WEB_GOOGLE_PICKER_KEY`.
- Redirecciones del cliente para Drive: `…/api/integraciones/google/drive/retorno` en `localhost` y `127.0.0.1`.
- Secreto del cliente: en el Llavero (`cotejo-google-client-secret`) y en `web/.env.local`. Existe además una copia en
  claro del JSON descargado en `~/Downloads`; borrarla es decisión del propietario.
- A petición del propietario se cerraron seis proyectos antiguos (restaurables hasta el 11 ene 2027): CorpusHonduras OCR,
  LexHonduras, FonsiDev, Pineda y Asociados, Pineda Asociados Forms Nuevo y justicia-verdadera.

## Microsoft Entra (inquilino del propietario)
- Registro «Cotejo web local»; cuentas de cualquier inquilino de Entra ID y personales. Sin editor verificado.
- Redirección web `http://localhost:3100/api/auth/callback/microsoft-entra-id`. **Desvío del encargo:** Entra rechaza
  `127.0.0.1`. Hay que abrir la web en `localhost:3100` para entrar con Microsoft.
- Secreto «Cotejo local pruebas» (caduca 10/6/2027): en el Llavero (`cotejo-microsoft-client-secret`) y en `.env.local`.
- Permisos de Graph: ninguno añadido; cada integración los pedirá al activarse.
- Había otras apps en el inquilino; no se tocaron.

## Estado por integración
| Integración | Estado | Evidencia |
|---|---|---|
| Entrar con Google | Hecho | Recorrido real en Brave: identidad y sesión creadas; cierre de sesión probado |
| Entrar con Microsoft | Hecho con cuenta de organización | Recorrido real: primero rechazado sin `xms_edov`; tras añadir el reclamo al token de identidad, identidad y sesión creadas. Cuenta personal de Microsoft: sin probar |
| Google Picker (importar de Drive) | Código y conexión hechos; **Picker abre y lista Drive tras corregir el referente**; apagado por defecto (`WEB_GOOGLE_DRIVE`) | Conexión real con `drive.file` guardada cifrada; el Picker abre y lista Drive (antes: marco sin sesión por las cookies de terceros de Brave y «clave de desarrollador no válida» por el referente vacío). Importación sin probar: no se eligió ningún archivo porque el Drive del propietario solo contiene documentos personales y de clientes |
| OneDrive personal | Selector oficial v8, OAuth y descarga preparados, apagados por defecto (WEB_ONEDRIVE) | Comprobados localmente el formulario, el aviso, el bloqueo sin conexión, la autorización del asunto y la persistencia. Sin ensayo en cuenta real. El alcance del proveedor permite leer más de un archivo. OneDrive empresarial requiere SharePoint y queda fuera de esta configuración. |
| Calendario, correo, Docs/Word, contactos, Tasks/To Do, Meet/Teams | No empezado | — |
| Tokens cifrados (AES-256-GCM, contexto por cuenta y servicio) | Hecho, 11 pruebas | Sobre copiado a otra cuenta no se abre |
| Desconexión y revocación | Código hecho (`DELETE /api/integraciones/google/drive`), sin probar en vivo | — |

## Decisiones de seguridad de la entrada
- Auth.js (`@auth/core` 0.41.3) solo hace el intercambio con el proveedor y pide `openid email profile`. Su cookie de
  sesión se descarta; la sesión es la propia (`__Host-cotejo`, `sesiones`).
- Una identidad es `proveedor + sujeto`. El correo solo enlaza con una cuenta existente si el proveedor lo da por
  verificado: Google con `email_verified`; Microsoft con cuenta personal o con `xms_edov`. Sin eso no se entra.
- El sujeto de Microsoft incluye el inquilino. Las cuentas de proveedor no tienen contraseña.
- En Entra se añadió el reclamo opcional `xms_edov` al token de identidad de «Cotejo web local»; sin él, las cuentas de
  organización se rechazan.
- La cookie de sesión es `SameSite=Strict` y no viaja en una redirección que viene de Google o Microsoft. Por eso el retorno
  se entrega como una página propia que navega después a la mesa (`regresoPropio`); así la primera vista ya muestra la
  sesión. Comprobado en Brave con Google.
- No hay aviso visible cuando se deniega el acceso (solo `?acceso=denegado`). Pendiente.

## Variables
Nombres en `web/.env.example`; los valores solo en `web/.env.local`.

## Microsoft: lo que Microsoft no ofrece
El punto de revocación de tokens v2 no existe: desconectar borra la conexión aquí y el permiso se retira en https://myapps.microsoft.com. Las redirecciones de cada integración de Microsoft (`…/api/integraciones/microsoft/<servicio>/retorno`) hay que registrarlas en Entra al construir la ruta.

## Importaciones de documentos

En «Documentos → Importar de la nube» se pide una selección única de PDF, DOCX, JPEG o PNG público o propio sin terceros. La aplicación comprueba el permiso y la versión de acceso antes de pedir el archivo y de nuevo al guardarlo. El título es opcional. Se conservan el identificador de origen, servicio y fecha de cada procedencia, incluso cuando dos servicios aportan el mismo original. La copia cifrada se deduplica por SHA-256 dentro de cada expediente.

El [selector personal v8 de OneDrive](https://learn.microsoft.com/en-us/onedrive/developer/controls/file-pickers/?view=odsp-graph-online) se abre en una ventana al pulsar el botón. Usa la autoridad de cuentas personales y el permiso `OneDrive.ReadOnly`. La [descarga de Graph](https://learn.microsoft.com/en-us/graph/api/driveitem-get-content?view=graph-rest-1.0) requiere `Files.Read`. El selector limita la elección a un archivo, pero el alcance delegado permite leer todos los archivos del usuario. Mantener `WEB_ONEDRIVE` apagada. La cuenta de organización de la prueba de inicio de sesión no acredita la disponibilidad de un OneDrive personal.

Google usa [Picker](https://developers.google.com/workspace/drive/picker/guides/overview) con `drive.file`. Los documentos nativos requieren descargar antes un formato compatible. La clave del navegador se limita por API y origen en consola. No se ha abierto ningún archivo del propietario en esta revisión.

La prueba local usa Chrome aislado contra una base efímera. No existe una grabación depurada en `fixtures/google/` ni `fixtures/microsoft/` para el intercambio, la renovación, la ficha, los bytes o la revocación. En esta sesión no hay extensión conectada de Brave ni Chrome. Ningún test local se cuenta como recorrido del proveedor.
