# Cotejo

> **Nota (13/12/2026).** Algunos límites de este documento son de la fase de Codex de escritorio y quedan superados por la
> beta completa del plan de empresa (§5): solo BOE, sin verificación de Google, sin OneDrive empresarial ni SharePoint, sin
> borrado de expedientes y cuota diaria por cuenta. Mandan los planes 6 a 8 y el plan de ejecución en paralelo. Siguen
> vigentes: sin datos de terceros antes de la fase G del motor, ninguna salida sin la puerta del motor y ningún pago ni
> cuenta nueva sin el propietario.

Aplicación autónoma en `web/`, sobre Next.js 16.5.1, React 19.3.1 y TypeScript 6.0.3. Utiliza Node 24 y pnpm 12.8.1. Desde el worktree, instale con `pnpm -C web install --frozen-lockfile`. Para desarrollo use `pnpm -C web dev`. Para servir la compilación, `pnpm -C web start`. Ambos escuchan únicamente en [127.0.0.1:3100](http://127.0.0.1:3100/).

## Rutas y diseño

La portada está en `/`, el método en `/metodo` y la mesa en `/mesa`. El marco reparte el trabajo entre el carril de expedientes, el centro y los folios. En escritorio se puede ocultar el carril y ajustar el ancho de los folios con el tirador o con las flechas de izquierda y derecha. Por debajo de 960 px los folios pasan a un diálogo y hasta 760 px también los expedientes. Abra las órdenes con Cmd o Ctrl y K, use las flechas verticales para recorrerlas y cierre con Esc. Las búsquedas de órdenes admiten nombres sin tildes.

`app/tokens.css` centraliza colores, tipos locales y dimensiones. En la primera visita se usa el tema claro. La cookie de preferencia se valida en el servidor. El modo del sistema sigue el dispositivo mediante CSS. El proxy de Next crea un nonce por solicitud. `next/font/local` precarga los WOFF2 latinos instalados con Fontsource. El registro oficial `@shadcn` se configura en `components.json`. Las primitivas adaptadas a los tokens están en `componentes/ui/` y utilizan Radix, Lucide y CSS local. El plan y las revisiones visuales están en [DISENO.md](./DISENO.md).

## Comprobaciones

Deje libres el puerto 3100 en la interfaz IPv6 local y el 3199 en la interfaz IPv4 local para Playwright. Se utiliza Chrome local en modo sin interfaz. Las capturas se regeneran en `web/test-results/vistas/`.

```sh
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web test
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
```

### Acceso por las dos direcciones locales

Con la vista compilada en servicio y los dos clientes de acceso configurados, abra [la mesa en la IP](http://127.0.0.1:3100/mesa) o [en localhost](http://localhost:3100/mesa). Google conserva el origen de la pestaña que inició la operación. Microsoft requiere `localhost`. Desde la IP, «Iniciar sesión con Microsoft» abre otra pestaña con el diálogo de acceso. Para iniciar la identificación, vuelva a elegir Microsoft en esa pestaña. Los dos orígenes conservan sesiones independientes.

Los dos botones de acceso muestran sus símbolos oficiales junto al texto. El [aviso legal](http://127.0.0.1:3100/legal/aviso) recoge las atribuciones. Cada servicio de Conexiones tiene un icono de función que se repite al elegirlo en el expediente. Los [recursos y límites de uso](INTEGRACIONES.md#identidad-de-los-proveedores-en-la-interfaz) se documentan por separado.

El recorrido de lectura de la vista local se ejecuta por separado, con el puerto 3100 de IPv6 libre y sin la batería de pruebas general en curso.

```sh
node herramientas/pesado.mjs ejecutar -- pnpm -C web exec playwright test --config=playwright.acceso.config.ts
```

El navegador de prueba usa un contexto vacío, comprueba los retornos de ambos servicios, abre la segunda pestaña local y revisa la accesibilidad de los diálogos. Solo permite lecturas locales y limita la API al catálogo de acceso. Dos casos comprueban también que un intento fallido o interrumpido no afecte a la siguiente apertura. Bloquean en el navegador la primera petición de identificación antes de que llegue a Cotejo. El recorrido falla si no están configurados los dos clientes. No comprueba el consentimiento ni el intercambio con Google o Microsoft.

## Chat y fuentes

El navegador envía JSON al mismo origen, a `/api/chat`. `lib/chat/contrato.ts` valida con Zod los tipos del núcleo sin importarlo. El lector conserva los eventos parciales hasta completar el marco UTF-8. Solo las frases aprobadas reciben un folio. Una cita se ilumina dentro del bloque si el fragmento se encuentra literalmente. La presentación de Markdown admite texto y una lista cerrada de elementos sin interpretar HTML, imágenes ni enlaces arbitrarios.

La copia se consulta con `WEB_BOE_DATABASE_URL` en modo de solo lectura. En páginas generales se indica la actualización más reciente de las normas de la copia. En los folios se utiliza la fila de la norma. Los avisos del núcleo se transcriben completos.

Playwright controla el puerto 3199 durante las pruebas. `recorridos/grabaciones.mjs` sirve los bytes de las tres grabaciones de `fixtures/`. Los tests no necesitan servicios de IA.

## Visor de normas

En `/normas` la búsqueda contrasta las palabras con el título de `source_docs`. No busca en el articulado. La navegación a `/normas/BOE-A-1994-26003?articulo=9` distingue el artículo 9 del 9 bis. Se lee primero el índice ordenado por `copy_position` de esa norma, después el bloque seleccionado por identificador. En la vista independiente la referencia es la última redacción de la copia, sin inferir su aplicabilidad. El folio del chat conserva la aplicada en la respuesta.

El buscador también ofrece accesos al plazo mínimo del alquiler, las vacaciones anuales y el derecho de desistimiento. Dentro de una norma, el filtro admite un título o un número con sufijo. Intro abre una coincidencia inequívoca. «Copiar enlace al artículo» lleva al bloque identificado en la última redacción de la copia, aunque se esté comparando otra fecha. Si se deniega el portapapeles, queda seleccionada la URL para copiarla a mano.

En la regla de vigencia las marcas corresponden a redacciones en orden cronológico. La distancia entre marcas no mide días. El rombo identifica la referencia. La comparación parte de la redacción elegida y llega a la de referencia. Se puede leer cualquiera completa. Si la copia no contiene la misma redacción que la cita, el folio mantiene el texto recibido y avisa sin atribuir otra versión.

La consulta local y la prueba de navegador pueden coexistir. Para ello use `pnpm -C web start` con el puerto fijo 3100. Playwright usa exclusivamente el bucle local IPv6 `[::1]` en el mismo puerto y rechaza reutilizar un servidor ajeno.

## Portada y contenido editorial

La demostración pública lee en el servidor la respuesta grabada del alquiler y contrasta sus versiones con la copia local. No envía preguntas ni ofrece como propia una respuesta a lo que escriba el visitante. Los cuatro temas mantienen su posición. F1 identifica el mismo artículo. El subrayado se limita al texto de la grabación dentro del párrafo y «Preparar cita» incluye su referencia. En el modo de comparación se retiran los controles de la versión aplicada. La coincidencia literal no certifica la interpretación. Las fotografías se sirven desde `public/fotos/` mediante `getImageProps`. Autores, fichas de Wikimedia Commons y licencias en `/creditos`. Las páginas de aviso legal, privacidad y condiciones son borradores y requieren la revisión del propietario.

En móvil, «Abrir navegación» da acceso a las mismas secciones públicas que la barra de escritorio. Los tres borradores legales se enlazan entre sí. En el área personal, el índice del expediente lleva a las secciones y abre la lista de actividad.

El método admite un archivo opcional `web/content/metricas.json`, con un array de objetos `{ nombre, valor, unidad, fecha }`, valor numérico y fecha ISO. Este formato se propone al núcleo para las mediciones autorizadas. Si falta o no es válido, se omite la sección. La ruta de precios necesita tanto `WEB_PRECIOS=1` como planes aprobados en `config/planes.ts`.

Desde `/#ejemplo` se alternan la respuesta de la LAU y la abstención de auditoría. La muestra pública no transfiere el identificador de conversación. «Preparar cita» selecciona el literal y su procedencia sin tocar el portapapeles. La copia solo se intenta al pulsar el botón del diálogo. [Estudio de marketing y diseño](./ESTUDIO.md).

## Preferencias de teclado y límites del buscador

Con la paleta abierta, escriba parte de la orden y pulse Intro o active el botón correspondiente. Intro sin filtro conserva el borrador. El atajo de la barra para enfocar el compositor se activa o desactiva desde la paleta. La cookie de preferencia se llama `atajo_barra`. El atajo no interviene en editores ni en diálogos.

`WEB_BUSQUEDA_TEXTO=0` reserva el selector de ámbito. Mientras no haya proveedor del índice del núcleo, el adaptador tipado de `config/indice.ts` queda sin conexión y no se ofrece el selector. Una petición expresa de texto no se convierte en búsqueda por título.

## Base propia, cuentas y conversación

Tome `.env.example` como lista de nombres. Cargue la configuración local sin versionar secretos. Antes de iniciar la aplicación ejecute `pnpm -C web db:migrar`. Aplica en una transacción las migraciones numeradas de `migraciones/`, comprueba sus huellas y se detiene si se modifica una ya aplicada. La base y el rol tienen que llamarse `web`. Se utiliza el esquema público de esa base propia.

| Variable | Uso |
| --- | --- |
| `WEB_DATABASE_URL` | Postgres de la web. Único destino de migraciones y escrituras. |
| `WEB_BOE_DATABASE_URL` | Copia consultada únicamente con SELECT sobre `source_docs` y `source_blocks`. |
| `CHAT_API_URL` | URL completa del POST del núcleo, solo en el servidor. Sin valor devuelve 503. Para una vista local aislada deje la variable vacía. |
| `WEB_CUOTA_DIARIA` | Consultas por cuenta y día civil en Europe/Madrid. Valor normal 20. Cero o un valor inválido impiden el envío. |
| `WEB_ESQUEMA_PRUEBA` | Reservada al entorno de pruebas. Déjela vacía fuera de las pruebas. |

La cuenta se crea o se abre en el carril de la mesa. Las contraseñas de 12 a 128 caracteres se derivan con scrypt y sal aleatoria. La sesión dura siete días. La cookie de sesión es Secure, HttpOnly y SameSite Strict. Se necesita HTTPS fuera del bucle local. Solo se conserva en base la huella SHA-256 del identificador de sesión. El alta crea un despacho propio con su titular. El cliente no elige el rol.

El proxy valida la sesión, la propiedad de la conversación y la cuota antes del envío. Una petición admitida consume una plaza aunque se interrumpa o falle después, ya que el núcleo podría haber comenzado a trabajar. El servidor transmite el SSE sin modificarlo y conserva la pregunta y el evento final validado en una transacción. Los errores sin resultado no crean un turno.

Los encabezados de respuesta `X-Conversacion` y `X-Turno` identifican los registros locales. Al continuar se pasa la referencia local en `conversationId` y el servidor resuelve el identificador original del núcleo dentro de la cuenta. También acepta la referencia del núcleo si esa cuenta tiene exactamente una conversación con ella. Así se pueden reutilizar grabaciones con el mismo identificador sin mezclar historiales. Los datos de la cuenta y los folios privados se sirven con caché privada sin almacenamiento.

Playwright crea un esquema aleatorio `web_prueba_…` antes de las pruebas y lo destruye en la limpieza. Vitest hace lo mismo en sus pruebas de escritura. Ambos usan las migraciones reales. En el esquema temporal no hay alternativa al esquema público si falta una tabla. La configuración de prueba solo admite el servicio de grabaciones de 3199.

## Despacho, expedientes y permisos

En `/despacho` el titular puede modificar el nombre e incorporar o retirar cuentas registradas. Una cuenta puede participar como miembro en otros despachos. `/api/despacho` deriva la pertenencia de la sesión. Los expedientes nuevos se crean privados en el despacho propio. El titular elige a quién asigna el asunto desde «Compartir» y puede revisar la lista con «Gestionar acceso». Un miembro nuevo no hereda los asuntos anteriores. Salir del despacho elimina sus asignaciones y reincorporarse no las recupera. Las personas asignadas pueden leer la carpeta compartida, añadir notas, crear y resolver tareas y archivar consultas propias. Al retirar acceso, el historial del expediente permanece.

`GET` y `POST /api/expedientes` listan y crean carpetas. El acceso a `/expedientes/[id]` y las operaciones de `GET` y `PATCH /api/expedientes/[id]` pasan por `conExpediente` en `lib/expedientes/permisos.ts`. Un guardado revela al equipo solo el turno elegido con su pregunta, respuesta o abstención y fuentes. Las altas desde la interfaz incluyen `compartidoEsperado` y la versión de permisos `accesoEsperado` como precondiciones. La subida binaria transmite esta última en `X-Version-Acceso`. La petición de compartir incluye los identificadores elegidos en `miembros`. Por compatibilidad, la primera orden de compartir que omite esa lista asigna a los miembros presentes. Cambiar una lista existente exige la versión vigente de permisos. Si el ámbito ha cambiado, la operación devuelve 409 y pide revisar el acceso. Los permisos se calculan en el servidor.

## Contratos de trabajo futuro

`lib/nucleo/contratos.ts` describe dos propuestas con validación en tiempo de ejecución. Los proveedores están ausentes. Las banderas privadas de `config/nucleo.ts` quedan apagadas y no se publican rutas ni accesos de menú.

- `WEB_COMPROBADOR=0`. Para `POST /api/expedientes/:id/comprobacion` se propone el cuerpo `{ documentoId }` y hallazgos con fragmento, observación y procedencia.
- `WEB_GASTO=0`. El flujo todavía no informa del gasto. El adaptador solo muestra una cantidad decimal y moneda válidas que el núcleo entregue en el futuro.

## Documentos locales antes del motor

Esta etapa admite exclusivamente documentos públicos o propios sin datos de terceros. Los expedientes reales de clientes requieren la fase previa del apartado 9 del [diseño del motor](../docs/superpowers/specs/2026-12-12-motor-expedientes-design.md). Faltan, entre otras garantías, el gestor de claves, la separación de trabajadores, el antimalware, la autorización del motor por asunto y el borrado verificable.

Use `WEB_MOTOR=0` y `WEB_PREGUNTAR_DOCUMENTO=0`. Para habilitar las subidas configure `WEB_ALMACEN_DIR` con un directorio privado, absoluto, existente y fuera del repositorio. Configure `WEB_LIMITE_DOCUMENTO_MB` entre 1 y 64, por defecto 20, en unidades de 1.048.576 bytes. El límite se aplica a la lectura del cuerpo incluso sin Content-Length. En pruebas se usa 1 y solo se admite el directorio desechable del esquema, en `web/.cache/almacenes`. No se utiliza el directorio de trabajo del propietario en pruebas.

El botón «Subir documento» envía el cuerpo binario sin nombre a `POST /api/expedientes/[id]/documentos`. Se requiere confirmar el uso autorizado y el ámbito de lectura. El título es opcional, de hasta 120 caracteres. La respuesta 201 indica alta y la 200 identifica un duplicado en el mismo asunto. Un cambio de ámbito devuelve 409. GET lista las fichas y GET con el identificador de documento sirve una descarga privada. Los enlaces y el nombre de descarga emplean identificadores.

`lib/documentos/repositorio.ts` define `RepositorioDocumentos`. El adaptador local usa `conExpediente` para lista, ficha, lectura y alta. La persistencia se separa entre metadatos de Postgres y un original de nombre SHA-256 por asunto e identificador, cifrado con AES-256-GCM y clave aleatoria de contenido por expediente en la base propia. Se verifica la huella al leer. Si se interrumpe el proceso entre la escritura y la confirmación de Postgres puede quedar un archivo huérfano sin ficha. No se reutiliza. Este almacenamiento es provisional hasta migrar al motor, único dueño definitivo.

Se admite PDF, DOCX, PNG y JPEG. Se comprueba el contenido con PDF.js, lectura acotada de ZIP y Sharp. El visor no ejecuta acciones de documentos. El tope local es de 50 archivos y 2.000 páginas contabilizadas. La paginación de DOCX queda indeterminada hasta disponer de lector del motor. El límite de imagen suelta es de 25 megapíxeles. La validación de estructura no certifica que un archivo esté libre de malware.

### Cotejar una copia sin volver a subirla

Desde Documentos o Correo, abra «Cotejar» y elija una copia del dispositivo. También puede abrir la huella SHA-256 del original para contrastarla por otro medio. La copia elegida permanece en el navegador. La fecha es la de incorporación al asunto. Para correo se compara el .eml completo y se revisan los adjuntos guardados. [Alcance del cotejo](INTEGRACIONES.md#comprobación-de-las-copias-importadas).

La operación de lectura pasa por `RepositorioDocumentos.cotejar` y la autorización del asunto. La migración 021 registra la primera subida directa de un documento, incluso si ya existía como adjunto o importación. Las subidas anteriores a esta migración pueden carecer de ese dato. No se infiere su origen. Los ficheros siguen deduplicados por huella dentro del expediente.

## Visor de PDF y búsqueda local

El título del PDF abre `/expedientes/[id]/documentos/[documento]`, con ambos identificadores opacos. PDF.js y el trabajador se sirven desde la instalación local. Se dibuja una página a la vez. Use el número de página e Intro para saltar, más y menos para ampliar o reducir y el porcentaje para ajustar el ancho. «Leer como texto» muestra una vista que se adapta a pantallas estrechas. Si falta texto nativo se informa de ello. No se hace OCR en la web.

Seleccione texto o pulse «Seleccionar página» y después «Buscar la norma citada». El reconocimiento en el navegador contempla leyes, leyes orgánicas, decretos y reales decretos con número y año, con artículo opcional. Si hay varias referencias, elija una. El POST privado a `/api/expedientes/[id]/documentos/[documento]/norma` solo acepta la clase, número con año y, en su caso, el artículo. Se compara el encabezado del título en `source_docs` y se localiza el bloque por el título del índice. Una coincidencia de ley sin coincidencia inequívoca de artículo permite abrir el índice. La detección revisa como máximo los primeros 100.000 caracteres seleccionados y ofrece hasta 20 referencias distintas. No resuelve abreviaturas de normas ni remisiones implícitas. No existe envío directo de un fragmento al chat ni a un buscador externo.

## Revisión del expediente

`WEB_MOTOR=0` y `WEB_PREGUNTAR_DOCUMENTO=0` son el estado de partida. Para la migración se necesita un proveedor de servidor de `config/motor.ts` que implemente a la vez `RepositorioDocumentos` y `ServicioMotor`. Ningún valor de configuración por sí solo conecta un servicio ni activa el envío desde el visor. La web no llama a modelos ni crea una aprobación. El botón local «Buscar la norma citada» sigue disponible.

- `contratos/motor.ts` recoge la propuesta de intercambio de los apartados 6, 7 y 10. Se revisó también la versión 4 del documento en `b4f605a`. El adaptador futuro deberá firmar la identidad y el ámbito, volver a autorizar en el motor y aplicar la precondición de versión de forma atómica.
- La vista `/expedientes/[id]/motor` y las operaciones GET y PATCH de `/api/expedientes/[id]/motor` quedan en 404 sin proveedor. Con proveedor requieren sesión y asignación a través de `conExpediente`. Se contrasta el ámbito autorizado con usuario, despacho y expediente. La lectura devuelve una proyección validada y «Actualizar» la vuelve a solicitar. El contrato de estado continuo del motor es un flujo de progreso pendiente de conexión.
- PATCH admite únicamente `expediente_id`, `huella_entrada` y `orden`. El servidor relee el estado y valida la orden con esa revisión. Una diferencia de versión devuelve 409. Los intervalos son semiabiertos en unidades UTF-16. Las posiciones que presenta el editor empiezan en uno. Para asignar una identidad se exige que figure en las candidatas de la mención y que esté confirmada.
- La aprobación requiere revisar todas las páginas y resolver menciones ambiguas, fusiones y combinaciones pendientes. Se solicita con las huellas de pasajes, conjunto, diccionario, política, detectores y OCR. La decisión solo surte efecto cuando el motor devuelve el estado. Un cambio requiere volver a revisar.
- Para reproducir las comprobaciones sin un motor, ejecute `node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e motor.spec.ts` tras compilar. Las escenas de `pruebas/ejemplo-motor.ts` se montan por Playwright en memoria con `recorridos/taller` y esbuild. No hay un modo de demostración en producción ni una ruta para cargar los ejemplos.

### Lectura de resultados y versiones

Hasta tener una aprobación vigente del conjunto, `lib/motor/resultados.ts` excluye hechos, contradicciones, cuestiones y dictámenes de la respuesta al navegador. El control de referencias contrasta documento, página y pasaje. La comprobación de literalidad y de relación de premisas corresponde al motor. La interfaz nunca genera hechos, calcula vencimientos ni elige la ley aplicable.

«Hechos» ordena las fechas conocidas, señala la incertidumbre, separa las retiradas y permite filtrar por partes, cuantías o plazos. «Contradicciones» requiere una relación verificada. «Cuestiones» incluye el fundamento de la fecha y conserva la abstención. La fecha solo se confirma mediante una orden expresa. «Dictamen» mantiene las entradas, la marca de IA, el modelo, la versión del motor, el aviso y el motivo de los fallos. Las versiones anteriores conservan sus fuentes originales. Una huella, aprobación o fecha que ya no coincide también fuerza la etiqueta de lectura histórica.

Las citas documentales de la versión actual abren el contexto de la página en el propio panel. Los enlaces a la ley desde dictámenes y folios se fijan con `bloque`, `redaccion` y `fijada`. Por ejemplo, [LAU, artículo 9, redacción de marzo de 2019](http://127.0.0.1:3100/normas/BOE-A-1994-26003?bloque=a9&redaccion=2019-03-06&fijada=BOE-A-2019-3108#articulo). Se necesita una coincidencia única en la copia. La URL contiene datos públicos de la ley y preserva la fecha privada del asunto. Los enlaces ordinarios sin versión mantienen la última redacción como referencia de lectura.

## Redacción local

Desde el expediente, «Redactar escrito» abre `/expedientes/[id]/redaccion`. Hay un borrador privado por cuenta y asunto, incluso en los expedientes compartidos. «Guardar borrador» lo persiste en la base propia. «Eliminar borrador» pide confirmación. Hay que guardar los cambios que se quieran conservar antes de abandonar la página. Las plantillas de informe, solicitud y comunicación cambian los encabezados y las indicaciones, manteniendo el texto. El límite es de 50.000 caracteres en el cuerpo, 170 en el título y 40 inserciones.

En «Citas guardadas» se buscan los fragmentos literales de las consultas guardadas en el asunto. Se toma la frase aceptada, su folio y la coincidencia del literal en la redacción citada. El botón del apartado fija el destino. Se puede seleccionar el punto de inserción dentro del texto. La cita queda como bloque con referencia numerada y enlace a la nota al pie. Los avisos de las consultas siguen en el panel.

La migración `005_borradores.sql` y GET, PUT y DELETE de `/api/expedientes/[id]/borrador` usan la cuenta de la sesión y la función central de permisos. En la primera escritura se envía `version: null`. A partir de ahí el cliente debe enviar la versión que leyó. Los cambios concurrentes devuelven 409. Se conservan el contenido escrito por el profesional y los identificadores de las citas. El servidor reconstruye las referencias a partir del turno guardado. No se envía el borrador al chat.

### Descarga de escritos

«Exportar» se habilita al escribir en un apartado o insertar una cita. El cuadro indica el título, los apartados con contenido y las notas. Descarga el texto actual, incluidos los cambios sin guardar, como `escrito.docx` o `escrito.pdf`. Para conservar los cambios en la cuenta hay que pulsar «Guardar borrador». Los adjuntos, el nombre del asunto, las preguntas y los datos de autor de los turnos quedan fuera de la descarga.

`POST /api/expedientes/[id]/exportar` recibe un objeto JSON con `formato` (`docx` o `pdf`) y `escrito` con el esquema del editor. Exige cuenta y acceso actual al expediente. El servidor resuelve las citas por identificador y consulta la fecha de actualización de las normas en `source_docs` en la copia de solo lectura. La respuesta es un adjunto con caché privada sin almacenamiento. Los archivos se generan en memoria. Esta ruta no exporta a un servicio en la nube y no interviene en la aprobación de contenido para terceros.

El archivo de Word conserva párrafos editables, notas al pie nativas y campos de página. Word puede sustituir las fuentes locales si no están instaladas en el equipo. El PDF se compone en A4 con subconjuntos de fuentes locales incrustados. Reserva espacio para las notas en la página de la cita, parte las líneas largas y numera las páginas. Si faltan glifos, una cita no cabe con su fuente o se exceden 120 páginas, el editor propone descargar el archivo de Word. La preparación de ambos formatos tiene un tope de 2.500 párrafos, incluidos título y encabezados. Se omiten los apartados vacíos.

## Documentos de la nube

Tras migrar, las banderas `WEB_GOOGLE_DRIVE` y `WEB_ONEDRIVE` controlan por separado la interfaz y las rutas de importación. De forma predeterminada están apagadas. Hace falta un almacén local configurado. No habilite OneDrive con la política de acceso a un solo archivo. Microsoft exige un permiso de lectura más amplio. Consulte [el registro de integraciones](INTEGRACIONES.md) antes de configurar consentimientos o credenciales.

Para comprobar ambos formularios sin credenciales de usuario, tras compilar ejecute `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e integraciones.spec.ts`. Esta variable se limita al servidor efímero de Playwright. No se envían formularios al proveedor en estas pruebas.

## Conexiones de la cuenta

En la mesa, abra «Conexiones» debajo de su correo. Se necesita sesión. Las autorizaciones se asignan a una persona, y las copias importadas quedan bajo los permisos del asunto. Los identificadores y las credenciales se obtienen del entorno del servidor. `AUTH_SECRET` debe ser aleatorio e independiente de `WEB_TOKEN_KEY`, que codifica exactamente 32 bytes en base64. Los identificadores y secretos de Google y Microsoft aparecen por nombre en `.env.example`. La clave restringida del selector de Google se entrega al navegador exclusivamente al abrirlo. Configurar una clave no activa una integración.

Use [localhost:3100](http://localhost:3100/) para Microsoft. Entre con el proveedor para vincular primero la identidad a su cuenta. Al conectar un servicio, Cotejo comprueba la firma del identificador OpenID, el emisor y la identidad enlazada. La solicitud caduca en diez minutos y deja de ser válida al cerrar la sesión. La configuración de retorno, las cuentas probadas y sus límites figuran en [INTEGRACIONES.md](INTEGRACIONES.md). La aplicación no descarga fotos de perfil de Microsoft.

La llave AES-GCM protege el acceso y la renovación de cada autorización en Postgres. Si el acceso está a punto de vencer, se solicita uno nuevo al utilizar el servicio. Cada actualización comprueba la versión de la conexión, incluso tras renovar. No se reutiliza el permiso de renovación de un alta anterior. Los permisos antiguos sin sujeto vinculado requieren una autorización nueva. Los tests utilizan claves locales aleatorias y mantienen las solicitudes a proveedores bloqueadas.

Desde «Importar de la nube», «Importar correo» y «Añadir cliente», el enlace a «Conexiones» abre otra pestaña con el foco en el servicio elegido. Revise el permiso y vuelva al formulario original. Los campos siguen ahí mientras la pestaña esté abierta. Confirme de nuevo que puede incorporar el contenido. Si falta el permiso del selector de archivos, Cotejo lo indica en el mismo formulario. Puede cerrar con Escape para cancelar la espera.

Para revisar las seis entradas en la base desechable y sin iniciar sesión en los proveedores, tras compilar ejecute `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e permisos-pendientes.spec.ts integraciones.spec.ts`.

### Retirada y baja de cuenta

El servidor borra el acceso local en cuanto se solicita la desconexión. Aun con el servicio apagado, retire los permisos anteriores desde el panel. Google revoca el proyecto completo para esa identidad. Si el proveedor no lo confirma, el panel permite reintentarlo. Microsoft requiere eliminar el consentimiento desde su portal.

Las migraciones 011 y 012 preparan la retirada de Google al dar de baja una cuenta en la base. No se ofrece borrado de expedientes de clientes en esta fase. Solo la tabla de retiradas conserva un sobre cifrado temporal por servicio con su contexto de descifrado y un vencimiento de 24 horas. Tras una baja autorizada, el operador puede ejecutar `pnpm -C web db:revocar` para procesar hasta diez retiradas y purgar las vencidas. Esta orden contacta con el punto de revocación de Google y requiere autorización para operar en vivo. Devuelve únicamente contadores. El código de salida 1 indica que queda alguna retirada sin confirmar, que venció su plazo o que se produjo un error. El comando da preferencia a los permisos aún sin intentar y espera al menos 30 segundos para repetir un intento. Cuenta todos los permisos pendientes, incluidos los que no han entrado en el lote. Al vencer el plazo, la siguiente limpieza destruye el sobre y deja un aviso en Conexiones mientras la cuenta siga activa y el servicio no se vuelva a autorizar. El plazo es una decisión provisional de esta demostración, pendiente de la política de conservación del propietario.

Para procesar las bajas al confirmar la transacción, el operador puede mantener abierto `pnpm -C web db:revocar --escuchar` durante una operación autorizada. Atiende un lote al arrancar y otro por aviso de baja de PostgreSQL, sin identificadores en el canal. Se detiene con Control+C. No se inicia con Next. Sin el proceso activo, las retiradas quedan en la cola y la próxima ejecución las recupera. No ejecute estas órdenes durante las pruebas aisladas. Los tests del mecanismo de baja usan un esquema temporal y la red de proveedores cerrada.

## Agenda del expediente

La migración 013 distingue tareas y plazos. Las fechas son civiles. El profesional elige el día y comprueba por su cuenta el vencimiento. Al crear, editar o completar una anotación se controla el acceso al asunto. El editor guarda con la versión que se abrió para evitar sobrescribir un cambio posterior.

«Calendario» permite descargar un recordatorio de día completo en formato iCalendar. El servidor relee el asunto y su versión, y compone el archivo con la fecha elegida y el título que se acaba de revisar. Utiliza un identificador aleatorio independiente del expediente y una secuencia por versión. No añade asistentes, enlaces, avisos automáticos ni el texto interno de la anotación. Tras una corrección, vuelva a descargarlo y revise si la aplicación de destino actualiza el evento o crea otra copia. La descarga es local y no conecta con servicios externos.

### Entregas a servicios externos

`contratos/salidas.ts` concreta la parte web de la propuesta de salida de la especificación del motor (§§6.4, 7 y 10). El proveedor privado sigue pendiente. Los permisos de salida requieren una bandera por servicio, `WEB_MOTOR=1` y el proveedor con `ServicioSalida`. Las pruebas de interfaz pueden mostrar la opción con la bandera del servicio. No pueden iniciar la autorización de escritura ni enviar mientras falte el motor. La web no construye `ContenidoAprobado`, no posee cliente de escritura para esos servicios y no organiza reintentos externos.

La puerta recibe una propuesta con referencia, permiso, versión, destino, datos finales y contexto autorizado. El motor debe firmar su revisión y validar la aprobación humana sobre esa versión exacta. La web reconstruye la propuesta con los datos actuales antes de confirmar. Si varían el origen, el acceso, la conexión, el contenido o las huellas, la revisión se invalida. El intento se registra antes de entregar. La confirmación de la puerta y la consulta de recepción admiten cancelación a los ocho segundos. Un fallo de registro local deja la referencia pendiente hasta conciliar con el motor, sin repetir la operación a ciegas. El motor debe resolver la credencial dentro de la puerta, rechazar entregas sin autorización vigente y garantizar idempotencia incluso con peticiones tardías.

En la agenda, `WEB_GOOGLE_CALENDAR` y `WEB_OUTLOOK_CALENDAR` controlan las dos propuestas. Véanse [permisos y estado real](INTEGRACIONES.md#calendarios-y-puerta-del-motor).

### Un correo en el expediente

La migración 016 añade mensajes, procedencias y la relación ordenada entre adjuntos y documentos. Con el almacén configurado, elija «Importar correo» en «Correo» y seleccione el archivo .eml original. Descárguelo desde Gmail con «Descargar mensaje» o desde Outlook web en formato .eml. Cotejo retiró el permiso de lectura delegada de Gmail. La conexión de lectura sigue retirada aunque se suministre la antigua variable `WEB_GMAIL`. Elija solo un correo público o propio sin datos de terceros, incluidas las cabeceras, los destinatarios y los adjuntos. El título es opcional y visible en el índice. La aplicación no autentica al remitente ni garantiza la fecha que figura en el mensaje.

El límite por mensaje completo es el menor entre 10 MB y `WEB_LIMITE_DOCUMENTO_MB`. Cada expediente admite hasta 50 mensajes. Un mensaje admite hasta 200.000 caracteres de texto y diez adjuntos PDF, DOCX, JPEG o PNG, incluidas las imágenes incorporadas. Un adjunto incompatible o un correo anidado impide la incorporación de todo el lote. Los adjuntos consumen el cupo normal de documentos. El mismo archivo, identificado por su SHA-256 dentro del asunto, solo se almacena una vez. La lectura de un mensaje existente mantiene el máximo de 10 MB aunque se reduzca el límite de entrada.

El repositorio comprueba el permiso al abrir cada mensaje o documento y antes y después de preparar las altas. Si se rechaza la confirmación, otra transacción comprueba los registros persistidos y permite retirar únicamente los cifrados nuevos sin registro. Si el proceso termina abruptamente o la base sigue inaccesible, se pueden conservar cifrados sin registrar. Antes de retirar cualquier fichero habría que conciliar el directorio con las tablas de documentos y correos. La eliminación verificable del motor sigue siendo requisito para tratar datos reales.

### Seleccionar un mensaje de Outlook

El correo de Outlook está apagado por defecto (`WEB_OUTLOOK`). Requiere una autorización específica de lectura de la identidad de Microsoft vinculada al iniciar sesión. El permiso `Mail.Read` abarca la lectura del buzón. Consulte el alcance y las comprobaciones locales en [Integraciones](INTEGRACIONES.md#correo-de-outlook).

En Outlook web, abra «Ver detalles del mensaje» y copie el valor de Message-ID, entre ángulos. La opción de Outlook en «Importar correo» usa ese valor para buscar un único mensaje. Los identificadores complejos que el filtro no pueda representar requieren la vía local .eml. La aplicación no muestra listados de mensajes del proveedor. El índice local conserva el servicio y el original sigue los permisos del expediente.

Para revisar las opciones de la interfaz sin red se usa `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e buzon.spec.ts correos.spec.ts integraciones.spec.ts`. Es un interruptor de la batería local, sin credenciales de los proveedores.

### Copia editable del escrito

La descarga local de Word o PDF mantiene los cambios de la pestaña incluso sin guardar. Las opciones de nube piden la versión guardada del borrador privado. El diálogo presenta el nombre que recibirá el archivo y el contenido final con sus notas. Los destinos están tras `WEB_GOOGLE_DOCS` y `WEB_ONEDRIVE_WORD`. Véanse [permisos y límites](INTEGRACIONES.md#escritos-en-google-docs-y-word-en-onedrive).

La migración 017 permite conservar la copia DOCX cifrada dentro del borrador durante la revisión. Los metadatos de creación del generador de Word pueden variar entre ejecuciones. Reutilizar el mismo archivo permite revisar y confirmar los mismos bytes. Al guardar otra versión se descarta la copia local preparada. Al eliminar el borrador se elimina su fila completa. Las copias ya entregadas a un proveedor se gestionan allí.

La solicitud de salida incluye la huella de la vista. El servidor relee el borrador y revalida las citas y las fechas en la copia de las normas. Al motor se le propone la copia, su huella SHA-256, tipo y tamaño y el destino revisado. La huella final incluye el contexto, los datos de aprobación, la versión, el permiso y el nombre de la copia. La puerta debe comprobar el contenido de ese DOCX antes de la entrega. Con el adaptador pendiente, Cotejo no puede autorizar la escritura ni enviar el archivo.

### Clientes del expediente

La migración 018 habilita «Añadir cliente». Introduzca nombre y correo de prueba propios. El índice solo indica cuántas fichas hay. «Ver clientes» carga los datos en ese momento, con el permiso actual. La ficha no invita al contacto ni le da acceso al asunto. El autor o el titular pueden retirarla sin modificar la libreta de origen.

Se admiten 50 fichas por asunto. Una dirección ya guardada con el mismo nombre permite reunir varias procedencias, cada una con su fecha. Un nombre distinto exige revisar la ficha existente. La aplicación cifra nombre, correo e identificador de origen con claves separadas por propósito y expediente. La actividad no incluye esos valores.

Las búsquedas de [Contactos de Google y Outlook](INTEGRACIONES.md#fichas-y-libretas-de-contactos) se controlan mediante `WEB_GOOGLE_CONTACTS` y `WEB_OUTLOOK_CONTACTS`. Tras seleccionar un servicio se requiere autorización explícita para buscar la dirección y una nueva confirmación para incorporar la coincidencia revisada. Las pruebas locales se ejecutan sin acceder a libretas personales.

### Enviar una tarea a una lista

Las opciones `WEB_GOOGLE_TASKS` y `WEB_MICROSOFT_TODO` se aplican solo a las tareas, con las mismas condiciones que los calendarios. «Lista de tareas» propone el título neutro, la fecha guardada y el estado actual. La descripción interna queda en el expediente. Al editar, completar o reabrir una tarea entregada, revise la actualización desde ese mismo botón. El cambio no se propaga automáticamente.

Las pruebas de interfaz sin proveedor se reproducen con `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e listas.spec.ts calendario.spec.ts`. Más información sobre [permisos y listas](INTEGRACIONES.md#google-tasks-y-microsoft-to-do).

### Citas con hora

La migración 019 y «Añadir cita» incorporan inicio y fin dentro de un mismo día, en la zona `Europe/Madrid`. La aplicación rechaza la hora sin correspondencia en primavera y la hora repetida en otoño. El servidor utiliza `temporal-polyfill` para resolver los instantes. No depende de la zona del navegador. La agenda coloca las citas pendientes del día en orden horario.

«Calendario» descarga un .ics privado con los instantes en UTC y el título revisado, sin invitados ni enlaces. Una cita ocupa su franja horaria. Las tareas y los plazos siguen siendo de día completo. Un cambio de horario conserva la referencia y aumenta la secuencia del recordatorio. Guardar o editar en la agenda no envía invitaciones.

Si cambian las asignaciones del asunto durante la edición de una nueva cita, tarea, nota o plazo, se conserva el borrador y se muestra el nuevo alcance. Cuando hay otros miembros asignados, confirme quién podrá leerlo. El titular ve las direcciones asignadas. Si no es titular, revise el alcance con él.

### Reuniones en línea

Tras aplicar la migración 020, `WEB_GOOGLE_MEET` y `WEB_MICROSOFT_TEAMS` controlan por separado las opciones de «Reunión en línea» en una cita pendiente. Ambas están apagadas por defecto. Sin la puerta de salida del motor, la aplicación impide solicitar el permiso y enviar la cita. La descarga local del calendario sigue disponible.

La propuesta emplea el horario de la cita y sugiere «Reunión» como título. El enlace solo se podrá abrir con la cuenta que conectó el servicio, desde la versión vigente de la cita y tras la confirmación del motor. Cambiar o cerrar la cita y retirar el permiso elimina el enlace local. Esas acciones no cancelan el evento externo. Para actualizarlo, vuelva a revisar la cita. Consulte los [permisos y formatos admitidos](INTEGRACIONES.md#google-meet-y-microsoft-teams).

Para ver ambos diálogos sin conectar una cuenta externa, ejecute `PRUEBA_CONEXIONES=1 node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e reuniones.spec.ts`. Las capturas quedan en `web/test-results/vistas/`.
