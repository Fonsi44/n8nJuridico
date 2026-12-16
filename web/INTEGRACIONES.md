# Integraciones con Google y Microsoft

> **Nota (13/12/2026).** Algunos límites de este documento son de la fase de Codex de escritorio y quedan superados por la
> beta completa del plan de empresa (§5): solo BOE, sin verificación de Google, sin OneDrive empresarial ni SharePoint, sin
> borrado de expedientes y cuota diaria por cuenta. Mandan los planes 6 a 8 y el plan de ejecución en paralelo. Siguen
> vigentes: sin datos de terceros antes de la fase G del motor, ninguna salida sin la puerta del motor y ningún pago ni
> cuenta nueva sin el propietario.

El [estado por integración](#estado-por-integración) distingue los recorridos con proveedores de las comprobaciones locales de Cotejo. El registro de las consolas y las primeras pruebas en Brave proceden de la entrega de Claude del 12 de diciembre de 2026. Se usó su extensión con las cuentas ya abiertas del propietario. En la continuación de Codex no hubo una extensión oficial conectada a Brave o Chrome. No se repitió el registro ni se modificaron los consentimientos desde esta sesión.

## Google Cloud
- Proyecto «n8nJuridico web pruebas» (`n8njuridico-web-pruebas`). Sin facturación. Creado nuevo: no existía.
- Google Auth Platform: app «Cotejo (pruebas)», tipo externo, estado **Prueba**; usuario de prueba: el propietario. No se
  envió a verificación. Se aceptó la política de datos de las APIs de Google con confirmación del propietario.
- Cliente OAuth web «Cotejo web local». Orígenes `http://127.0.0.1:3100` y `http://localhost:3100`; redirecciones
  `…/api/auth/callback/google` en ambos. Se añadió `localhost` porque Auth.js construye el retorno con ese nombre.
- Inventario histórico de APIs habilitadas en Google Cloud: Drive, Calendar, Gmail, People y Tasks. La habilitación de Gmail en la consola es independiente de las opciones de Cotejo.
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
- Para entrar con Microsoft, la aplicación utiliza `http://localhost:3100/api/auth/callback/microsoft-entra-id`.
  La mención anterior a un solo retorno registrado estaba desactualizada. El 14/12 se comprobaron dos retornos
  web locales en Entra, entre ellos el que usa este inicio de sesión.
- Secreto «Cotejo local pruebas» (caduca 10/6/2027): en el Llavero (`cotejo-microsoft-client-secret`) y en `.env.local`.
- La indicación de que no había permisos declarados estaba desactualizada. El 14/12 figura `User.Read`
  delegado. Los permisos declarados y los consentimientos concedidos son comprobaciones distintas.
  Véase [el informe de consultas](../docs/evidencia/2026-12-14-integraciones-locales.md).
- Había otras apps en el inquilino; no se tocaron.

## Estado por integración
| Integración | Estado | Evidencia |
|---|---|---|
| Entrar con Google | Entrada registrada en Brave. Retornos locales revisados. | Se probaron en Brave la identidad, la sesión y su cierre. Falta repetir el intercambio tras ajustar el origen de la IP. |
| Entrar con Microsoft | Entrada registrada con cuenta de organización. | El primer intento se rechazó sin `xms_edov`. Tras añadir el reclamo al token de identidad se crearon la identidad y la sesión. Falta repetir el intercambio y probar la cuenta personal. |
| Google Picker (importar de Drive) | Código y conexión hechos; **Picker abre y lista Drive tras corregir el referente**; apagado por defecto (`WEB_GOOGLE_DRIVE`) | Conexión real con `drive.file` guardada cifrada; el Picker abre y lista Drive (antes: marco sin sesión por las cookies de terceros de Brave y «clave de desarrollador no válida» por el referente vacío). Importación sin probar: no se eligió ningún archivo porque el Drive del propietario solo contiene documentos personales y de clientes |
| OneDrive personal | Selector oficial v8, OAuth y descarga preparados, apagados por defecto (WEB_ONEDRIVE) | Comprobados localmente el formulario, el aviso, el bloqueo sin conexión, la autorización del asunto y la persistencia. Sin ensayo en cuenta real. El alcance del proveedor permite leer más de un archivo. OneDrive empresarial requiere SharePoint y queda fuera de esta configuración. |
| Google Calendar y Outlook | Agenda y recordatorio local disponibles. Preparados la propuesta y el control de versiones para el motor. Salidas apagadas. | Verificados el calendario civil, los permisos, la preparación de altas y cambios y el bloqueo sin motor. Sin envío ni confirmación de las cuentas externas. |
| Importación local de correo | Disponible con el almacén configurado. Para Gmail, descargue el original .eml desde el proveedor y seleccione el archivo. La lectura delegada de Gmail se retiró. | Verificados el original, los adjuntos y el acceso al expediente. |
| Correo de Outlook | Lectura delegada de un mensaje por Message-ID, apagada por defecto (`WEB_OUTLOOK`). El .eml local también está disponible. | Verificada localmente la retirada del permiso durante una operación. Sin consulta real del buzón. |
| Google Docs y Word en OneDrive | Preparación desde el borrador privado. Salidas apagadas. | Verificados el DOCX, las notas, la huella y la invalidación al editar. Pendiente el motor y la conversión o carga real. |
| Contactos de Google y Outlook | Alta manual disponible. Búsqueda individual tras bandera. | Comprobados los permisos, el aislamiento de fichas y la selección caducable. Pendiente la consulta a cada proveedor. |
| Google Tasks y Microsoft To Do | Tareas con fecha y estado preparadas para el motor. Salidas apagadas. | Verificados el cambio de día, la reapertura, los permisos y la revisión. Pendientes las listas reales. |
| Google Meet y Microsoft Teams | Propuesta de evento y recuperación privada del enlace preparadas. Salidas apagadas. | Verificados en local el horario, la versión, el titular del enlace y la retirada del permiso. Pendientes el motor y los recibos de los proveedores. |
| Tokens cifrados (AES-256-GCM, contexto por cuenta y servicio) | Hecho, 11 pruebas | Sobre copiado a otra cuenta no se abre |
| Desconexión y revocación | Panel y retirada local incluso con el servicio apagado. Google tiene revocación por proyecto y Microsoft requiere retirada manual en el proveedor. | Sin recorrido remoto nuevo. |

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
- La mesa muestra un aviso cuando se rechaza la identificación externa. En el retorno de una integración, un aviso de un solo uso se vincula a la cuenta y la sesión que iniciaron el flujo.

## Variables
Nombres en `web/.env.example`; los valores solo en `web/.env.local`.

## Microsoft: lo que Microsoft no ofrece
Microsoft no ofrece un punto de revocación v2 de un permiso delegado individual. Cotejo retira el acceso local y el usuario completa la retirada en [Microsoft personal](https://account.live.com/consent/Manage) o [Microsoft de trabajo](https://myapps.microsoft.com/). La opción de invalidar todas las sesiones del usuario afectaría a otros productos y queda excluida.

## Importaciones de documentos

En «Documentos → Importar de la nube» se pide una selección única de PDF, DOCX, JPEG o PNG público o propio sin terceros. La aplicación comprueba el permiso y la versión de acceso antes de pedir el archivo y de nuevo al guardarlo. El título es opcional. Se conservan el identificador de origen, servicio y fecha de cada procedencia, incluso cuando dos servicios aportan el mismo original. La copia cifrada se deduplica por SHA-256 dentro de cada expediente.

El [selector personal v8 de OneDrive](https://learn.microsoft.com/en-us/onedrive/developer/controls/file-pickers/?view=odsp-graph-online) se abre en una ventana al pulsar el botón. Usa la autoridad de cuentas personales y el permiso `OneDrive.ReadOnly`. La [descarga de Graph](https://learn.microsoft.com/en-us/graph/api/driveitem-get-content?view=graph-rest-1.0) requiere `Files.Read`. El selector limita la elección a un archivo, pero el alcance delegado permite leer todos los archivos del usuario. Mantener `WEB_ONEDRIVE` apagada. La cuenta de organización de la prueba de inicio de sesión no acredita la disponibilidad de un OneDrive personal.

Google usa [Picker](https://developers.google.com/workspace/drive/picker/guides/overview) con `drive.file`. Los documentos nativos requieren descargar antes un formato compatible. La clave del navegador se limita por API y origen en consola. No se ha abierto ningún archivo del propietario en esta revisión.

La prueba local usa Chrome aislado contra una base efímera. No existe una grabación depurada en `fixtures/google/` ni `fixtures/microsoft/` para el intercambio, la renovación, la ficha, los bytes o la revocación. En esta sesión no hay extensión conectada de Brave ni Chrome. Ningún test local se cuenta como recorrido del proveedor.

## Vínculo y permisos del panel

La página privada `/integraciones` pertenece a la cuenta. Antes de enlazar un servicio, entre con el proveedor desde la mesa. La navegación de autorización pide el permiso del servicio y la identidad OpenID. La nueva autorización comprueba el identificador previamente enlazado, el emisor, la firma, el destinatario, la caducidad y el valor único de la solicitud. Para Microsoft se incorpora el inquilino al identificador. Se ha retirado la lectura de la foto que ofrece de forma predeterminada el proveedor de Auth.js.

Se reutilizan los retornos consignados en el registro anterior, sin cambiar las consolas. En Google se mantiene `/api/integraciones/google/drive/retorno` en los dos orígenes locales. Los permisos posteriores usan el mismo retorno y la solicitud guardada decide qué servicio se autorizó. Para Microsoft se utiliza `http://localhost:3100/api/auth/callback/microsoft-entra-id`. Los estados de conexión de Cotejo tienen un prefijo propio y se contrastan con una cookie firmada, una solicitud de un solo uso y una sesión local vigente. Las demás respuestas de identificación siguen en Auth.js. El nuevo flujo no se ha verificado en cuentas reales.

Los permisos previos sin sujeto enlazado necesitan desconexión y una nueva autorización. El acceso caducado requiere renovación y el servidor descarta cualquier respuesta tardía después de una desconexión. [Microsoft documenta la rotación del permiso de renovación](https://learn.microsoft.com/en-us/entra/identity-platform/refresh-tokens). Las claves públicas siguen las especificaciones de [Google](https://developers.google.com/identity/openid-connect/openid-connect) y [Microsoft](https://learn.microsoft.com/en-us/entra/identity-platform/v2-protocols-oidc).

[Google revoca todos los permisos del proyecto para la identidad elegida](https://developers.google.com/identity/protocols/oauth2/web-server#tokenrevoke). Las concesiones se piden por separado y sin combinar alcances. El diálogo informa de la extensión de la retirada. La pantalla de Google también permite [revisar las conexiones](https://myaccount.google.com/connections).

### Seguimiento de las retiradas

Las migraciones 010 a 012 enlazan la solicitud y el permiso con la identidad, preparan la retirada tras la baja y conservan el aviso si vence el plazo. Google mantiene una única credencial cifrada por servicio en la cola, inutilizable desde el flujo de conexión. Se puede reintentar desde el panel durante 24 horas. En una baja, la orden de operador descrita en [el manual](README.md#retirada-y-baja-de-cuenta) recibe un aviso sin contenido después de la confirmación de PostgreSQL si está en ejecución. Sin esa orden la cola persiste. Cada lote intenta como máximo diez retiradas y cuenta todas las que faltan. Al caducar el sobre, la siguiente limpieza lo elimina y conserva la indicación de revisión manual para las cuentas activas. La prueba local de la cola confirma la notificación y la retirada del acceso local. La confirmación del proveedor sigue sin comprobarse.

## Calendarios y puerta del motor

El archivo local `.ics` está disponible para una tarea, un plazo o una cita del expediente. Las citas se descargan con horas en UTC, sin enlaces ni invitados. Se interpretan en la zona de Madrid y no se pueden exportar como recordatorio de día completo. Las opciones de nube están apagadas. `WEB_GOOGLE_CALENDAR` y `WEB_OUTLOOK_CALENDAR` permiten estudiar cada destino. Para pedir el permiso delegado o transmitir hace falta además el proveedor de motor con su puerta de salida. Sin él la interfaz avisa del bloqueo y el servidor rechaza la operación. Ninguna variable por sí sola concede acceso.

- [Google Calendar](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert) requiere `calendar.events.owned`. La propuesta utiliza el calendario principal, un identificador de creación opaco compatible con base32hex y fechas civiles con fin exclusivo. Para [actualizar](https://developers.google.com/workspace/calendar/api/v3/reference/events/update) hace falta verificar el evento, su versión y sus participantes antes de aplicar cambios. Se debe conservar el resto del recurso.
- [Outlook](https://learn.microsoft.com/en-us/graph/api/user-post-events?view=graph-rest-1.0) requiere `Calendars.ReadWrite`. La creación utiliza `transactionId`. El [evento de día completo](https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0) usa medianoche y la misma zona en ambos extremos. La propuesta utiliza la zona de Madrid. La puerta debe verificar si el buzón admite esa zona antes del envío. Una [actualización](https://learn.microsoft.com/en-us/graph/api/event-update?view=graph-rest-1.0) conserva el identificador de destino.
- La propuesta para ambos es privada, sin invitados, sin descripción interna ni nombre o identificador del asunto. La marca privada no garantiza que un administrador del proveedor no pueda verla. El permiso de escritura es más amplio que un solo evento. La puerta debe rechazar modificaciones si el recurso dejó de ser propio, cambió fuera de Cotejo o tiene invitados.

Las migraciones 014 y 015 pertenecen a la web. Guardan por usuario, identidad, servicio y expediente la referencia opaca, la versión, la huella y el último recibo, y permiten señalar una entrega incierta sin guardar el texto. El usuario decide la actualización de la fecha desde «Calendario». Cada intento pendiente se consulta por su referencia antes de considerar un nuevo envío. La confirmación de una revisión que el motor haya descartado será siempre inválida. El motor deberá conservar el identificador y la versión externos para impedir duplicados y aplicar estas comprobaciones en cada reintento.

No hay adaptador de red del motor disponible ni respuestas reales de las API de calendario. No se han modificado los consentimientos ni enviado eventos.

### Comprobación de las copias importadas

En un asunto de prueba abra «Cotejar» junto al documento o al mensaje. El servidor comprueba de nuevo el acceso al expediente, descifra la copia y compara su longitud y su SHA-256 con el registro del alta. Para un mensaje comprueba también la cantidad y el orden de los adjuntos, sus huellas respecto al MIME y los documentos que se conservan. Si falta uno, la ficha del correo no se valida.

La ficha presenta las vías de incorporación que constan y su fecha en Madrid. Un adjunto se identifica por el título elegido para el correo o su referencia y la posición en el mensaje. Los nombres de archivo, cabeceras, identificadores del proveedor y permisos quedan fuera. El listado general no recibe la huella.

Para la aceptación, elija en «Cotejar» la misma copia pública o propia desde el dispositivo. Para correo elija el original .eml completo. El navegador compara el tamaño y, si coincide, calcula la huella con Web Crypto. No envía la copia, su nombre ni su huella al servidor. Guardar de nuevo un documento o reexportar un correo puede cambiar sus bytes aunque el texto sea el mismo. Una coincidencia acredita igualdad de las copias cotejadas, sin certificar autoría, validez de una firma o fecha de emisión. La comparación tampoco consulta la versión que se encuentre en la nube.

## Mensaje local y adjuntos

La importación local usa el archivo .eml elegido por el usuario. Está disponible con el almacén configurado y no requiere autorización de Gmail ni de Outlook. La procedencia se registra como «local», con huella SHA-256 del original e instante de incorporación. Los adjuntos remiten al mensaje por su posición, incluso si un documento ya existía. Un archivo descargado por el usuario no acredita qué servicio produjo el mensaje.

El original completo y las copias de los documentos se cifran con la clave del asunto. El índice no incluye cabeceras del correo. La vista de lectura devuelve texto, remitente declarado y enlaces a los adjuntos del propio expediente. El HTML se convierte localmente en texto y no se cargan imágenes externas. Las pruebas se realizaron con archivos propios de la batería local, sin acceder a buzones. El alcance real de la lectura delegada requiere evaluación separada.

## Gmail

Descargue el original .eml desde Gmail con «Descargar mensaje» y selecciónelo en «Importar correo» con el almacén configurado. Cotejo retiró el permiso de lectura delegada de Gmail. La conexión de lectura sigue retirada aunque se suministre la antigua variable `WEB_GMAIL`.

## Correo de Outlook

El servicio de entrada recibe el valor de la cabecera Message-ID de un único mensaje. No ofrece navegación del buzón ni sincronización en segundo plano. La dirección del servidor es fija y el filtro se compone en el servidor a partir de un identificador acotado. Si hay más de una coincidencia, otra página o un original sin esa cabecera exacta, se rechaza la importación. Al guardar se conservan el identificador de recurso del proveedor y la fecha. Los adjuntos siguen ligados a esa procedencia y al mismo expediente.

Correo de Outlook está apagado por defecto y se controla mediante `WEB_OUTLOOK`. Requiere autorización específica de la identidad de Microsoft vinculada, con el permiso delegado `Mail.Read`. El servidor pide [identificadores inmutables](https://learn.microsoft.com/en-us/graph/outlook-immutable-id), [filtra por internetMessageId](https://learn.microsoft.com/en-us/graph/api/user-list-messages?view=graph-rest-1.0) y solicita el [original MIME](https://learn.microsoft.com/en-us/graph/api/message-get?view=graph-rest-1.0). No solicita enviar ni modificar mensajes.

El permiso abarca la lectura del buzón. La integración reutiliza las redirecciones de la sección de conexiones. También puede descargar el .eml desde Outlook e importarlo localmente con el almacén configurado. Quedan pendientes las comprobaciones con el proveedor. Las pruebas locales se limitan a las solicitudes, los permisos, la validación del original y la incorporación al expediente.

### Permiso durante las descargas

Correo de Outlook, Google Drive y OneDrive vuelven a comprobar la versión del permiso y el acceso al expediente antes de cada lectura y bajo bloqueo en la transacción de alta. Una petición ya en curso puede terminar tras retirar el permiso. El resultado pendiente no se incorpora si cambió el acceso. La caducidad que cuenta para el original de OneDrive es la del permiso temporal de Graph. De este último solo se usa la fecha en memoria durante la operación.

## Escritos en Google Docs y Word en OneDrive

Ambos destinos permanecen apagados y necesitan una autorización por servicio. El registro de cada proyecto y las redirecciones se conservan. No se han pedido consentimientos nuevos.

- `WEB_GOOGLE_DOCS` prepara una copia editable mediante [conversión de Microsoft Word a Google Docs en Drive](https://developers.google.com/workspace/drive/api/guides/manage-uploads#import-docs). Usa `drive.file` en una concesión separada de la importación. El tipo de destino es `application/vnd.google-apps.document`. La conversión podría modificar la disposición de las notas y debe comprobarse en la copia creada.
- `WEB_ONEDRIVE_WORD` prepara el DOCX para la [carpeta de la aplicación en OneDrive](https://learn.microsoft.com/en-us/graph/onedrive-sharepoint-appfolder), con `Files.ReadWrite.AppFolder` delegado. El motor deberá resolver `special/approot`, comprobar el ámbito y realizar la [carga](https://learn.microsoft.com/en-us/graph/api/driveitem-put-content?view=graph-rest-1.0) dentro de esa carpeta. Si la cuenta no admite esa operación con este permiso, se rechaza la entrega.

La puerta deberá comprobar que la ubicación de destino no está compartida y rechazar un conflicto de nombre. Se crea una copia independiente por versión guardada y destino. La referencia de conciliación es estable para el borrador privado de cada cuenta en ese expediente y servicio. La versión concreta forma parte de la clave de idempotencia. Una versión ya confirmada no permite volver a enviarla al mismo destino. El motor deberá conservar su relación con el recurso externo y las huellas en su registro de entregas.

Sin el motor privado, las banderas solo muestran la interfaz bloqueada. Pendientes las confirmaciones de los proveedores, la conservación real de las referencias tras la conversión y los recorridos en Brave.

## Fichas y libretas de contactos

Las opciones `WEB_GOOGLE_CONTACTS` y `WEB_OUTLOOK_CONTACTS` permanecen apagadas. Cada autorización es independiente. El permiso permite leer toda la libreta. El formulario limita la búsqueda a una dirección completa introducida por el usuario y advierte del alcance antes de enviarla al proveedor. Solo se admite una ficha propia de prueba sin datos de terceros.

- [Google People](https://developers.google.com/people/api/rest/v1/people/searchContacts) con `https://www.googleapis.com/auth/contacts.readonly`. Se descarta la primera consulta vacía que requiere la caché. Después se pide la coincidencia entre contactos, con nombre y direcciones y un máximo de dos resultados. People admite prefijos. Se exige un solo resultado y se coteja la dirección exacta.
- [Contactos de Outlook](https://learn.microsoft.com/en-us/graph/api/user-list-contacts?view=graph-rest-1.0) con `https://graph.microsoft.com/Contacts.Read`. El filtro busca la dirección en la carpeta predeterminada. Se descartan listas ambiguas o paginadas. En ambas libretas el identificador de origen se conserva cifrado y se omiten las otras direcciones.

El servidor entrega una selección cifrada por cinco minutos, vinculada a la sesión, la cuenta, el asunto, su acceso y la versión de la conexión. La siguiente búsqueda válida en esa sesión y expediente sustituye a la anterior. Al confirmar se revalida el permiso y se consume la selección incluso si se detecta un conflicto de nombre o se supera la cuota. La base solo conserva la huella de la selección hasta usarla, sustituirla o purgarla al preparar otra. Al cerrar sesión se elimina.

En esta tanda no se ha consultado una libreta. Falta comprobar en las consolas los permisos, el alcance real de cada búsqueda con una ficha propia autorizada, la selección, la confirmación y la retirada del permiso. No hay respuestas grabadas de esas APIs.

## Google Tasks y Microsoft To Do

En las tareas del expediente se puede preparar una creación o una actualización. Los plazos no admiten esta operación. El usuario ve la fecha y el estado de la versión elegida y edita el título que se quiere llevar a la lista. El servidor obtiene la fecha y el estado bajo el mismo bloqueo de versión. Nunca acepta una lista, un destinatario ni un estado desde el navegador.

- `WEB_GOOGLE_TASKS` pide `https://www.googleapis.com/auth/tasks`. [Google Tasks](https://developers.google.com/workspace/tasks/reference/rest/v1/tasks) usa `due` como día previsto y descarta la hora. Se expresa como medianoche UTC. El motor deberá resolver la [lista predeterminada](https://developers.google.com/workspace/tasks/reference/rest/v1/tasklists/get) mediante `@default`. Se propone el estado `needsAction` o `completed` al [crear](https://developers.google.com/workspace/tasks/reference/rest/v1/tasks/insert) o [actualizar](https://developers.google.com/workspace/tasks/reference/rest/v1/tasks/patch) la tarea.
- `WEB_MICROSOFT_TODO` pide `https://graph.microsoft.com/Tasks.ReadWrite`. La [lista de To Do](https://learn.microsoft.com/en-us/graph/api/resources/todotasklist?view=graph-rest-1.0) debe tener `wellknownListName=defaultList`, pertenecer al usuario y estar sin compartir. Se propone la fecha de vencimiento a medianoche de Madrid, con estado `notStarted` o `completed` al [crear](https://learn.microsoft.com/en-us/graph/api/todotasklist-post-tasks?view=graph-rest-1.0) y al [actualizar](https://learn.microsoft.com/en-us/graph/api/todotask-update?view=graph-rest-1.0). El estado y el día deberán cotejarse en la respuesta del proveedor.

Ambos permisos dan acceso de lectura y escritura a las listas y tareas del titular. El uso se restringe a la lista predeterminada privada y la tarea creada por esa conexión. El motor deberá resolver la identidad, comprobar la lista y conservar el identificador de la tarea y su versión. Si hay cambios en el proveedor o la recepción queda en duda, deberá conciliar antes de reintentar. No se presupone que una segunda creación sea idempotente.

Las dos opciones permanecen apagadas. Se comprobaron la solicitud de permisos, la propuesta y la gestión local de cambios sin consentimientos ni envíos externos. Faltan la puerta de salida, la validación del destino real, la grabación autorizada y el recorrido en Brave.

## Google Meet y Microsoft Teams

«Reunión en línea» se aplica a una cita pendiente con hora de inicio y fin en Madrid. El usuario elige un único proveedor por operación, revisa el título y el horario y solicita una revisión al motor. La propuesta ocupa esa franja en el calendario, con visibilidad privada y sin invitados, descripción de la cita, referencias del asunto ni datos de los clientes. El acceso es independiente del de los recordatorios, aunque ambos permisos de calendario tienen un alcance mayor que un evento.

- `WEB_GOOGLE_MEET` pide `https://www.googleapis.com/auth/calendar.events.owned`. [Google Calendar con Meet](https://developers.google.com/workspace/calendar/api/guides/create-events) debe admitir `hangoutsMeet` en el calendario principal. En la creación se proponen un identificador estable y un `conferenceData.createRequest` propio del evento, con `conferenceDataVersion=1`. La creación de la conferencia es asíncrona. Ante `pending`, la puerta debe consultar la misma referencia hasta conocer el resultado. Una actualización conserva la conferencia ya creada.
- `WEB_MICROSOFT_TEAMS` pide `https://graph.microsoft.com/Calendars.ReadWrite`. El calendario predeterminado debe incluir `teamsForBusiness` entre sus [proveedores de reuniones admitidos](https://learn.microsoft.com/en-us/graph/outlook-calendar-online-meetings). Para el alta se proponen `transactionId`, `isOnlineMeeting` y `onlineMeetingProvider`. Graph mantiene el proveedor una vez habilitado. Una actualización preserva el bloque de información de la reunión. El motor deberá comprobar `onlineMeeting.joinUrl` antes de confirmar.

Se aplican las comprobaciones de [versión y entrega](#calendarios-y-puerta-del-motor). El recibo de una reunión debe incluir el enlace del mismo proveedor. El contrato solo acepta HTTPS en `meet.google.com` con código en tres grupos o en `teams.microsoft.com/l/meetup-join/` con el contexto codificado de organización y organizador (`Tid` y `Oid`). Otras variantes, incluidos los enlaces personales y abreviados de Teams, quedan pendientes de muestras autorizadas. Una respuesta incierta exige conciliar el recibo antes de intentar otra entrega.

La migración 020 conserva el enlace cifrado con una clave derivada para ese propósito. Su lectura queda vinculada al titular, expediente, cita, versión, servicio, referencia y recibo. La página recibe únicamente la disponibilidad del enlace para la cuenta actual. Al pulsar «Abrir reunión» se comprueban de nuevo la sesión, el acceso, la cita y el permiso antes de navegar sin referente. El enlace se excluye del archivo local, del índice compartido y del registro de actividad.

Editar, cerrar o eliminar la cita, desconectar el servicio o volver a autorizarlo retira el enlace local. Una confirmación tardía conserva el recibo para evitar duplicados, sin restaurar el enlace de un permiso anterior. Los cambios locales no cancelan la reunión externa. La actualización exige otra revisión. Para cancelar un evento ya entregado hay que gestionarlo con su proveedor.

No se ha solicitado ningún consentimiento nuevo, transmitido una cita ni abierto una reunión real. La puerta de salida del motor y los recibos de ambas cuentas siguen pendientes.

## Gestión de permisos en la cuenta

En [Conexiones](http://localhost:3100/integraciones), el recuento de permisos guardados y el de retiradas por revisar son independientes. Una autorización antigua se puede retirar aunque se haya apagado el servicio. El recuento de la pestaña indica cuántos servicios se muestran para ese proveedor. El estado de la fila indica si está disponible.

La desconexión bloquea temporalmente las demás operaciones del listado y el cambio de proveedor. Al terminar, el resultado recibe el foco y queda fuera de las filas que pueden desaparecer. Con Microsoft incluye los enlaces oficiales al portal personal y al de trabajo para retirar el consentimiento. El aviso de esa operación se conserva durante la actualización de la lista. Si se recarga la página, los enlaces siguen disponibles en «Permisos». No hay seguimiento en Cotejo de la decisión que se tome en el portal de Microsoft.

### Revisar un permiso sin perder lo escrito

Los formularios de Google Drive, OneDrive, Correo de Outlook y ambas libretas de contactos enlazan a la fila del servicio en una pestaña aparte. El enlace contiene únicamente la ruta de Conexiones y un fragmento como `#servicio-drive`. Se abre sin referente y sin acceso a la ventana original. El foco pasa al servicio y, si está disponible, Tab lleva a su acción. Los datos del formulario permanecen en la pestaña del expediente. Hay que volver a marcar la confirmación de uso.

Si falta el permiso de archivos, la respuesta local 409 mantiene abierto el diálogo y muestra cómo continuar. Iniciar una autorización requiere una acción expresa en Conexiones. Escape cancela la espera de la comprobación local. El diálogo cede el foco al selector del proveedor solo al disponer del permiso. La ventana provisional que necesita OneDrive se cierra si falta el permiso o se cancela la espera.

## Origen del acceso en la máquina local

La comprobación de la vista compilada detectó que al abrir `127.0.0.1`, Next suministraba a Auth.js una URL normalizada a `localhost`. El origen del navegador se conserva ahora al entrar y al volver con Google. Tanto la identificación como la autorización de un servicio usan la misma lista de orígenes registrados.

Para iniciar sesión con Microsoft, la aplicación utiliza el retorno de `localhost`. Desde la IP se abre la [mesa de localhost](http://localhost:3100/mesa#iniciar-sesion) en otra pestaña. El fragmento solo abre el diálogo local de acceso y se retira de la barra de direcciones. El usuario elige si continúa con Microsoft. No se transfieren consultas, datos del formulario ni cookies entre los dos orígenes. Puede abrir directamente `localhost:3100` para trabajar con ambos proveedores en la misma sesión.

Las [pruebas locales de acceso](README.md#acceso-por-las-dos-direcciones-locales) examinan el catálogo y los botones. Para comprobar un error y una cancelación se pulsa «Continuar con Google» con la primera solicitud bloqueada en el navegador. Ninguna petición de identificación llega al servidor ni al proveedor. Los resultados anteriores en Brave corresponden a la versión que se probó en aquel momento. Falta repetir esos recorridos tras los cambios de origen.

## Identidad de los proveedores en la interfaz

Las marcas identifican una acción de la cuenta. La portada comercial conserva la identidad de Cotejo. Los recursos se sirven desde la propia aplicación. No hace falta cargar un script del proveedor, una fuente remota ni un píxel externo para mostrar el diálogo de acceso.

| Superficie | Recurso y alcance |
| --- | --- |
| Continuar con Google | [Guía de identidad](https://developers.google.com/identity/branding-guidelines) y [símbolo G oficial](https://developers.google.com/static/identity/images/g-logo.png). Texto localizado, G multicolor sobre fondo blanco, contorno y separación de la versión web. [Google Sans](https://fonts.google.com/specimen/Google+Sans) Medium solo en este control. Se incluye la [licencia OFL 1.1](public/proveedores/OFL-google-sans.txt). |
| Iniciar sesión con Microsoft | [Guía de Microsoft Entra](https://learn.microsoft.com/es-es/entra/identity-platform/howto-add-branding-in-apps) y [pictograma oficial](https://learn.microsoft.com/en-us/entra/identity-platform/media/howto-add-branding-in-apps/ms-symbollockup_mssymbol_19.png). Se usa en la entrada a la identificación. En la IP, una indicación asociada al enlace explica el paso previo por localhost. Segoe UI se utiliza cuando ya está instalada. |
| Conectar Google Drive y elegir un archivo | [Reglas específicas de Google Drive](https://developers.google.com/workspace/drive/api/guides/branding) y [recurso oficial](https://www.gstatic.com/images/branding/productlogos/drive_2026/v2/web-64dp/logo_drive_2026_color_2x_web_64dp.png). Las acciones incluyen el nombre completo y una descripción emergente. El símbolo se muestra únicamente cuando la acción está disponible en la interfaz. |
| Servicios y selectores | Cada uno de los catorce servicios tiene un pictograma funcional de Lucide y su nombre. Los filtros siguen identificando a los proveedores con texto. Los nombres, los estados y las confirmaciones se pueden leer sin interpretar colores ni iconos. |

Las guías de [iconos de Google](https://partnermarketinghub.withgoogle.com/brands/google/branding-guidelines/how-to-show-googles-brand/), [compatibilidad y atribución](https://partnermarketinghub.withgoogle.com/brands/google/use-cases/product-co-branding/) y [marcas de Microsoft](https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks) condicionan el uso de sus recursos. La [referencia del selector de OneDrive](https://learn.microsoft.com/en-us/onedrive/developer/controls/file-pickers/?view=odsp-graph-online#branding-guidance) distingue expresamente la cuenta personal y la de trabajo. Se reserva cualquier otra marca gráfica hasta confirmar una autorización específica. Las atribuciones están en el [aviso legal](http://127.0.0.1:3100/legal/aviso), pendiente de revisión del propietario antes de publicar.

## Lo que falta para la aceptación

La cuenta de desarrollo, las credenciales de las consolas y las autorizaciones de uso de datos son decisiones distintas. El entorno de esta entrega permite la comprobación local. Para una aceptación posterior, el coordinador deberá acotar las operaciones autorizadas con datos públicos o propios sin terceros. No repetir las altas de aplicaciones.

1. Repetir en el navegador autorizado la identificación y la salida con Google desde la IP y localhost, y con Microsoft desde localhost. Distinguir la cuenta personal de la de organización. Comprobar la sesión propia de Cotejo y la autorización incremental con la misma identidad.
2. Para cada entrada autorizada, contrastar el elemento elegido con la copia recibida, su origen y su fecha. Usar [Cotejar](#comprobación-de-las-copias-importadas) con el archivo del dispositivo y verificar el SHA-256. En correo, contrastar el original y todos los adjuntos. Conservar los permisos amplios apagados mientras no se admita su alcance. El selector de OneDrive personal no limita el permiso de lectura a un solo archivo.
3. Verificar la renovación y la retirada del permiso de una cuenta de prueba. En Google, tener en cuenta el efecto sobre los demás servicios de la misma identidad. En Microsoft, comprobar la retirada manual en el portal adecuado. Una retirada local no acredita la revocación en el proveedor.
4. Antes de probar las salidas, el núcleo debe proporcionar la puerta privada de la sección 6.4. Tras una aprobación vigente, comprobar una sola entrega de los datos revisados. Verificar que cambiar el contenido exige una revisión nueva, que conciliar una entrega incierta evita duplicados y que las reuniones solo muestran el enlace al titular.
5. Conservar únicamente respuestas reales depuradas y autorizadas en `web/fixtures/google/` y `web/fixtures/microsoft/`. Excluir credenciales, cabeceras de autenticación, contenido privado y enlaces de incorporación o de descarga. Documentar la operación, el resultado y sus límites antes de activar el servicio. Sin grabación válida, la prueba del proveedor continúa pendiente.
