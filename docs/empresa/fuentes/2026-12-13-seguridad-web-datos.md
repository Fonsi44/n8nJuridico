# Auditoría de seguridad web (solo lectura): aislamiento de datos y entrada de datos

Alcance: `/Users/fonsi/Documents/n8nJuridico-wt-ensayo-web/web/` (fusión de `codex/web-workspace`, f6871cc). Sin ejecutar nada, sin red.
Método: lectura de todas las rutas de `app/api/`, de `lib/expedientes`, `lib/documentos`, `lib/correo`, `lib/clientes`, `lib/redaccion`, `lib/salidas`, `lib/integraciones` (entrada de Drive/OneDrive), `lib/cuenta/despacho.ts`, `lib/bd/`, y de las 21 migraciones. Todo lo que sigue está citado con archivo:línea. Lo no demostrable se marca «sospecha».

## Conclusión corta

No encontré ningún IDOR ni fuga entre despachos o entre asuntos. Tampoco hay SQL por concatenación con datos del usuario. El aislamiento es sólido y está bien pensado, pero depende de una sola capa (código de aplicación) y tiene dos puntos débiles de proceso que sí importan con datos reales: la incorporación de miembros por correo sin verificar la propiedad del correo (P2) y la ausencia de RLS/roles en la base (P2). No hay P1.

## P1 (explotable o fuga entre despachos)

Ninguno. Rutas revisadas una por una: todas pasan por `conCuenta`/`conCorreo`/`conClientes` (que llaman a `cuentaActual`) y después por `conExpediente`, salvo `copia`, `normas` y `visor/pdf.worker.mjs`, que solo sirven datos públicos (BOE y el worker de PDF.js).

## P2 (arreglar antes de datos reales)

### P2-1. Incorporar a un miembro solo por correo, sin verificar el correo ni pedir aceptación
- `lib/cuenta/acceso.ts:16-19`: el alta (`INSERT INTO cuentas (correo, clave)`) no verifica que el solicitante controle el correo; no hay columna de verificación en `migraciones/001_cuentas_y_consultas.sql:1-6`.
- `lib/cuenta/despacho.ts:83-89`: «incorporar» hace `INSERT INTO miembros ... SELECT $1,id,'miembro' FROM cuentas WHERE correo=$2`. Se añade a la cuenta ya registrada con ese correo, sin aceptación de su dueño.
- Escenario: un atacante se registra con `socio@bufete.es` antes que el socio real (basta con conocer el correo). El titular del despacho, creyendo invitar al socio, incorpora ese correo y lo comparte en un expediente. Las asignaciones (`asignaciones`, `escritura.ts:65-76`) quedan a nombre de la cuenta del atacante, que lee notas, documentos, correos y clientes del asunto.
- Efectos laterales: cualquier usuario registrado es titular de su propio despacho (`acceso.ts:23-29`), así que puede añadir a cualquier cuenta ajena a su despacho sin consentimiento y distinguir correos registrados por el 200 frente al 409 de `despacho.ts:90-95` (enumeración de cuentas).
- Arreglo: verificar la propiedad del correo en el alta (enlace firmado) y exigir aceptación de la invitación antes de crear la fila en `miembros`.

### P2-2. Aislamiento solo en el código: sin RLS, sin roles separados
- `rg "ROW LEVEL|CREATE POLICY|GRANT|REVOKE" migraciones` devuelve 0 resultados. Hay un único rol `web` (`lib/bd/conexion.ts:37-40`). Todas las consultas de lectura dependen de que el autor haya recordado el filtro `expediente_id=$1` o el `JOIN` con `permitidos` (`lib/expedientes/permisos.ts:11-32`).
- Hoy lo cumplen todas las que revisé (ver «controles correctos»). Pero una consulta futura sin filtro, o cualquier inyección que aparezca, expone todos los despachos a la vez.
- Mitigante real: las claves de FK compuestas (`despacho_id,expediente_id`) en `004_asignaciones.sql`, `016_correos.sql`, `018_clientes.sql` impiden asociar filas de un despacho con otro asunto.
- Arreglo: RLS con `SET LOCAL app.cuenta_id` en `transaccion()` para las tablas de contenido (documentos, correos, clientes, borradores, notas, tareas, guardados), como defensa en profundidad.

### P2-3. No hay forma de borrar documentos, correos, expedientes ni cuentas
- `rg "DELETE FROM" lib` muestra que solo se borran clientes, borradores, sesiones, conexiones, solicitudes y membresías. No existe borrado de `documentos`, `correos`, `expedientes`, `cuentas` ni de los ficheros cifrados (`almacen.ts` solo tiene `retirar` interno para rollback, línea 83).
- Escenario: un abogado sube por error un documento de otro cliente; no puede retirarlo. Un miembro retirado (`despacho.ts:99-107`) deja sus expedientes huérfanos e invisibles pero retenidos. No hay supresión para un derecho RGPD art. 17 ni cierre de despacho.
- Arreglo: borrado lógico y físico de documentos y correos (con registro en `actividad`), y flujo de baja de expediente y de cuenta.

### P2-4. Sin tope de expedientes ni de espacio por despacho (disponibilidad)
- `escritura.ts:40-43` crea expedientes sin límite. El tope de 50 documentos y 2.000 páginas es por expediente (`lib/documentos/registro.ts:12-22`), y la subida admite hasta 20 MB (`formatos.ts:12-20`, por defecto 20; máximo configurable 64).
- Con el registro abierto (P2-1), una cuenta nueva puede crear expedientes y subir sin cota global al disco ni a la base. El rate limit no aparece en `acceso.ts`, `clave.ts` ni `app/api/sesion/route.ts` (no auditado a fondo; fuera de mi parte).
- Arreglo: cuota por cuenta o despacho (expedientes y bytes) y límite de ritmo en alta y subida.

## P3

### P3-1. La subida local no exige `accesoEsperado`
- `app/api/expedientes/[id]/documentos/route.ts:27` pasa `X-Version-Acceso ?? undefined`, y `lib/documentos/contrato.ts:13` lo declara `.optional()`. `comprobarAlcance` (`escritura.ts:57-62`) solo compara el acceso si viene.
- Escenario: el usuario ve «privado» y sube un documento. Entre tanto el titular cambia la lista de personas con acceso (sigue `compartido=true`), y el documento queda visible para un conjunto distinto del que el usuario vio.
- Importar Drive/OneDrive sí lo exige (`importar-documento.ts:18`, `.required()`); el correo `.eml` también lo manda. Arreglo: hacerlo obligatorio en el contrato de subida.

### P3-2. Clave de cifrado almacenada junto a los datos
- `migraciones/003_documentos.sql:2-5`: la clave AES por expediente está en `claves_documentos`, en la misma base. La reutilizan documentos, correos (`correos.ts:39`), clientes (`registro.ts:54`) y escritos exportados (`salidas/escrito.ts:51`).
- Cubre pérdida del directorio del almacén y la manipulación de ficheros (hay AAD ligado a expediente/id/huella, `almacen.ts:43-50`), pero no un volcado de la base. El comentario de la migración ya lo llama «adaptador provisional». Arreglo: clave maestra en KMS o variable de entorno que envuelva las claves por expediente.

### P3-3. Análisis de PDF en el proceso de la aplicación
- `formatos.ts:22-65`: PDF.js parsea hasta 2.000 páginas (20 MB por defecto) dentro del request, y `sharp` decodifica imágenes de hasta 25 Mpx. Es un vector de DoS con una cuenta autenticada, no de fuga. Las defensas de contenido activo son buenas (JS, adjuntos, cifrado, acciones y anotaciones se rechazan).
- Arreglo: tiempo máximo y concurrencia limitada para el análisis, o trabajador aparte.

### P3-4. Sospecha: la CSP del proxy podría sustituir la CSP de las descargas
- `proxy.ts:16-18` fija `Content-Security-Policy` en todas las respuestas, y las descargas fijan `default-src 'none'; sandbox` (`documentos/[documento]/route.ts:22`, `exportar/route.ts:30`, `recordatorio/route.ts:21`). No pude comprobar cuál prevalece sin ejecutar Next.
- Impacto práctico bajo: las descargas van con `Content-Disposition: attachment` y `nosniff`. Se comprueba en una prueba de integración.

### P3-5. Nota menor: comparación de `state` OAuth no es de tiempo constante
- `lib/integraciones/oauth.ts:70`: `pendiente.estado !== parametros.get("state")`. El `state` es de un solo uso, atado a cookie firmada `__Host-`; riesgo despreciable. (OAuth completo fuera de mi parte.)

## Controles correctos (con línea)

- Regla única de visibilidad: `lib/expedientes/permisos.ts:11-32`. Exige membresía en el despacho del expediente (`JOIN miembros`) y además ser creador o estar asignado en un expediente compartido. Bloquea con `FOR SHARE/FOR UPDATE` y revalida la asignación tras la espera (líneas 24-30). `conExpediente` (38-49) valida el UUID y lanza `RecursoAusente` (404 sin distinguir «no existe» de «no es suyo»).
- Todo acceso a datos de un asunto filtra además por `expediente_id`: documentos (`documentos/local.ts:13-18,28`; `cotejo-local.ts:15-19,51-65`), correos (`correos.ts:23-26,38-48`), clientes (`clientes/registro.ts:43-56,162-172`), borradores por `expediente_id AND cuenta_id` (`borradores.ts:11-14,33-35`), tareas (`escritura.ts:132,142,149`; `recordatorio.ts:91`), guardados (`lectura.ts:20-26`).
- Compartir solo asigna a miembros del mismo despacho: `escritura.ts:65-76` (JOIN por `despacho_id`, y falla si el recuento no coincide). La FK `asignaciones` es compuesta (`004_asignaciones.sql:9-13`). Cada cambio de acceso rota `acceso` (`escritura.ts:91-94`).
- Guardar un turno en un expediente exige que el turno sea de una conversación propia: `escritura.ts:18-24`. Las conversaciones se resuelven por `cuenta_id` (`chat/historial.ts:34-41,47-55`).
- Exportaciones (Word/PDF) solo reúnen citas del propio expediente: `redaccion/exportar.ts:10-15` (`conExpediente` + `guardadosDe`). El texto del escrito lo envía el propio usuario, y las citas no encontradas lanzan `CitaAusente`. Generan con `docx` y `pdfkit` (sin HTML ni navegador).
- Descarga de documento: nombre fijo `id.formato` (no el título del usuario), `Content-Type` de una lista cerrada, `nosniff` y `attachment` (`documentos/[documento]/route.ts:15-24`). `Cache-Control: private, no-store` en todo (`http.ts:3`).
- Archivos: tipo por bytes mágicos, no por extensión (`formatos.ts:154-165`); DOCX con límite de entradas (1200), tamaño descomprimido (64 MB), CRC, sin macros, `.zip` ni incrustados (`formatos.ts:84-129`); imágenes limitadas a 25 Mpx y JPEG/PNG de una sola página (`:143-153`); PDF sin JS, cifrado, adjuntos ni acciones (`:22-72`); duplicados por `UNIQUE(expediente_id,sha256)`, por lo que no se reutiliza un fichero entre asuntos. Lectura acotada por flujo, sin fiarse de `Content-Length` (`http.ts:11-31`).
- Almacén: rutas construidas solo con UUID y hash validados por Zod (`almacen.ts:8-12,32-42`), comprobación `realpath`, apertura con `O_NOFOLLOW` (65), modo 0700/0600, creación `wx`, cifrado AES-256-GCM con AAD que liga expediente, id y huella (43-50), almacén obligado fuera del repositorio (26-29). No hay path traversal posible.
- `.eml`: PostalMime con límites de partes, profundidad y cabeceras, sin correos anidados, solo se guardan texto plano y adjuntos validados (`correo/mime.ts:29-74`); HTML reducido a texto; nombres de adjunto y cabeceras no se conservan. No se usa `dangerouslySetInnerHTML` ni `innerHTML` en `app/` ni `componentes/` (0 resultados).
- Importación de Drive/OneDrive: identificadores con regex estricta (`drive.ts:5`, `onedrive.ts:4-7`), URL a hosts fijos, `redirect:"error"` (o `manual` con lista cerrada de hosts de OneDrive, `onedrive.ts:89-100`), tamaño declarado frente a recibido (`drive.ts:55-63`), revalidación del permiso y del acceso al expediente antes y después de cada llamada (`entrada.ts:40-50`). No hay SSRF. El identificador de mensaje queda limitado a `[A-Za-z0-9._+%~=-]@[A-Za-z0-9.-]` (`correo/contrato.ts:16`), sin comillas ni espacios, por lo que no hay inyección en `$filter` ni en `q` (`buzon.ts:19-25`). Prueba: ese regex excluye `'`.
- SQL: todas las consultas usan parámetros `$n`. Las únicas concatenaciones son constantes del propio código (`registro.ts:77`, `historial.ts:14,24,72`, `boveda.ts:90-105`, `retirada.ts:121` con el nombre del esquema validado por regex en `conexion.ts:4`). `search_path` fijado por transacción (`conexion.ts:53-57`) y `current_database()='web'` comprobado (37-40).
- Migraciones: FKs, `CHECK` de longitudes y formatos, `UNIQUE` y FKs compuestas `(despacho_id, expediente_id)`; aplicación con bloqueo y huella de cada fichero (`bd/migraciones.ts:11-38`).
- CSRF: toda petición no GET exige `mismoOrigen` (`expedientes/api.ts:10-11`, `http.ts:46-59`). Cookie `__Host-`, `httpOnly`, `secure`, `sameSite: strict`, sesión guardada como hash (`cuenta/sesion.ts:8-15`).
- Salidas a terceros (`lib/salidas/`): `motorDisponible()` devuelve siempre `undefined` salvo que se le pase un proveedor, y no existe adaptador (`config/motor.ts:13-15`), por lo que `agenda`, `escrito`, `motor` y `reunion` responden 404 o 503 (`escrito/route.ts:20-21`, `agenda/route.ts:19-20`). Cuando se conecte, el envío exige dos pasos: «revisar» y «enviar» con `revision_id` y `huella_final` (`salidas/contrato.ts:13-16`), aprobación vigente del motor (`operar.ts:26-37`), recálculo de la huella en el servidor (`:149`), marca de intento antes de enviar (`:158`) y conciliación del recibo (`:80-106`). Nada sale sin una aprobación explícita del paso 2.
  - Sospecha para cuando se conecte el motor: `huellaFinal` es un SHA-256 sin clave sobre datos que el cliente podría reproducir (`salidas/huella.ts:4-6`). Toda la garantía de «no se envía sin revisar» descansa en que `puerta.confirmar` valide que el `revision_id` fue emitido por `revisar` (`operar.ts:119-122`). Conviene un MAC con clave del servidor y una prueba de que `enviar` sin `revisar` falla.

## Fuera de mi parte (visto de pasada, no auditado)

OAuth (`lib/integraciones/oauth.ts`, `solicitud.ts`), cifrado de tokens (`cifrado.ts`, `boveda.ts`), hash de contraseñas (`clave.ts`), límite de intentos de inicio de sesión, cabeceras y CSP (`lib/csp.ts`), dependencias.
