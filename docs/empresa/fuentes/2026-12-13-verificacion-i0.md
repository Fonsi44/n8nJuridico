# Verificación Fase 0 del Plan 7 (I0-APPSOURCE, I0-GOOGLE, I0-ENTRA, I0-TIENDAS)

Fecha de la comprobación: 13/12/2026. Solo lectura del repo; fuentes web únicas: documentación oficial de Google,
Microsoft y Apple. Páginas descargadas con curl a `/private/tmp/claude-501/s/389656404164/scratchpad/web/` y leídas
allí (Firecrawl local apagado; se usó curl y, una vez, WebSearch para ver si Google publicaba la sensibilidad del
ámbito de Calendar). Importes en la moneda en que los publica cada fuente, sin conversión ni impuestos.
Convención: **[confirmado]** = lo dice la fuente citada; **[no consta]** = no aparece en las páginas oficiales leídas
(no se inventa); **[inferencia]** = deducción mía a partir de lo citado.

Estado del repo relevante (lectura): `web/lib/integraciones/servicios.ts` pide `gmail.readonly` (l. 65), `drive.file`
(l. 4 de `google.ts` y l. 83), `calendar.events.owned` (l. 43), `tasks` (l. 123), `contacts.readonly` (l. 103), y en
Microsoft `Files.Read`, `Files.ReadWrite.AppFolder`, `Calendars.ReadWrite`, `Mail.Read`, `Contacts.Read`,
`Tasks.ReadWrite` (`web/lib/integraciones/microsoft.ts` l. 9-15) con autoridad `common`/`consumers`.
El plan (`docs/superpowers/plans/2026-12-13-integraciones.md` l. 46-49) y el plan de empresa §23 (l. 554) ya
deciden: ningún ámbito restringido de Gmail, `.eml` y Outlook por Graph; CASA solo si un piloto lo pide y se aprueba
el gasto; app nativa solo con cuentas de tienda aprobadas.

---

## I0-GOOGLE · Verificación de la app OAuth

### Clasificación de ámbitos (fuentes oficiales)
| API | Ámbito | Clase | Fuente |
|---|---|---|---|
| Drive | `drive.file`, `drive.appdata` | No sensible | developers.google.com/workspace/drive/api/guides/api-specific-auth |
| Drive | `drive`, `drive.readonly`, `drive.metadata*`, `drive.meet.readonly`, `drive.activity*`, `drive.scripts` | **Restringido** | misma página y support.google.com/cloud/answer/13464325 |
| Docs | `documents`, `documents.readonly` | Sensible | developers.google.com/workspace/docs/api/auth |
| Docs | `drive.file` (recomendado ahí) | No sensible | misma página |
| Gmail | `gmail.labels`, `gmail.addons.current.action.compose`, `gmail.addons.current.message.action` | No sensible | developers.google.com/workspace/gmail/api/auth/scopes |
| Gmail | `gmail.send`, `gmail.addons.current.message.metadata`, `gmail.addons.current.message.readonly` | Sensible | misma página |
| Gmail | `mail.google.com`, `readonly`, `compose`, `insert`, `modify`, `metadata`, `settings.basic`, `settings.sharing` | **Restringido** | misma página y 13464325 |
| Meet | `meetings.space.settings` | No sensible | developers.google.com/workspace/meet/api/guides/authenticate-authorize |
| Meet | `meetings.space.created`, `meetings.space.readonly` | Sensible | misma página |
| Meet | `drive.readonly` y `drive.meet.readonly` (grabaciones y transcripciones) | **Restringido** | misma página |
| Calendar | `calendar`, `calendar.events`, `calendar.events.owned`, `calendar.app.created`, etc. | **[no consta]** la clase concreta | developers.google.com/workspace/calendar/api/auth lista los ámbitos pero no su clase |
| Tasks | `tasks`, `tasks.readonly` | **[no consta]** | developers.google.com/workspace/tasks/auth |
| Contacts | `contacts`, `contacts.readonly` | **[no consta]** | no localizada en las páginas leídas |

- **Calendar, Tasks y Contacts no son restringidos** [confirmado]: la lista oficial de restringidos
  (support.google.com/cloud/answer/13464325) solo cubre Gmail, Drive, Fit, Chat, Data Portability y Photos Ambient.
  Que sean sensibles o no sensibles lo muestra la consola de Cloud al añadir el ámbito; Google lo dice así:
  «scope categories (non-sensitive, sensitive, or restricted) are indicated automatically in the Google Cloud Console»
  (resultado de búsqueda sobre developers.google.com) y pone como ejemplos de sensible «reading events stored in Google
  Calendar, storing a new contact in Google Contacts» (developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification).
  **[inferencia]** `calendar.events.owned`, `tasks` y `contacts.readonly` se tratarán como sensibles hasta verlo en la
  consola. Acción barata de comprobación: añadir cada ámbito en la pantalla de consentimiento de un proyecto de
  pruebas (sin coste) y anotar la etiqueta.
- **`drive.file` evita la revisión de ámbitos sensibles y restringidos** [confirmado]: es «Non-sensitive: only require
  basic OAuth App Verification» (Drive y Docs, páginas arriba). No evita la verificación de marca (logotipo, nombre,
  dominio): «all apps must complete the brand verification step first… 2-3 business days»
  (restricted-scope-verification). **[inferencia]** si la app solo pide ámbitos no sensibles no entra en el tope de 100
  usuarios, porque Google define «unverified app» como la que pide un ámbito sensible o restringido sin verificar
  (support.google.com/cloud/answer/7454865).

### Qué exige cada nivel [confirmado]
- **Tope de usuarios sin verificar:** «100 new users in total, after the app presents the unverified app screen»
  (support.google.com/cloud/answer/7454865); aplica a toda la vida del proyecto y no se puede reiniciar
  (support.google.com/cloud/answer/13463817). Además, en modo de pruebas el refresh token tiene vida limitada
  (sensitive-scope-verification).
- **Ámbito sensible:** verificación de marca + de ámbitos sensibles, con justificación de cada ámbito y **vídeo de
  demostración** (sensitive-scope-verification), dominio verificado, política de privacidad y requisitos de uso
  limitado de datos del usuario. Plazo estimado oficial: marca 2-3 días hábiles, sensible 10 días hábiles
  (support.google.com/cloud/answer/13463817, «estimates are not guaranteed and will vary based on developer
  responsiveness»).
- **Ámbito restringido:** todo lo anterior + evaluación de seguridad anual por un evaluador independiente aprobado
  (CASA, App Defense Alliance) si los datos se almacenan o transmiten por servidores propios: «must undergo an annual
  security assessment from an independent, third-party assessor» (restricted-scope-verification). Plazo oficial: 6
  semanas (13463817) y «several weeks» (restricted-scope-verification). Reevaluación cada 12 meses desde la carta
  (LOV/LOA) (support.google.com/cloud/answer/13463816). Niveles AL1/AL2 según usuarios y ámbitos (13465431).
- **Coste:** «Google does not charge the developer any fees for security assessment… The cost… is agreed on between
  the developer and the assessor without any involvement from Google» (13463817). Google no publica importe alguno ni
  de la verificación ni de CASA: **[no consta] cifra oficial**. Hay que pedir presupuesto a varios evaluadores
  autorizados (lista en appdefensealliance.dev, página que no pude abrir con curl: 404 en las rutas probadas). No doy
  cifras de terceros porque no son fuente oficial y no las verifiqué.
- Excepciones a la verificación [confirmado] (restricted-scope-verification, 13464323): uso personal, desarrollo y
  pruebas, solo datos propios del servicio, **uso interno de una organización** (tipo «Interno» solo en Workspace), e
  instalación a nivel de dominio.
- **Política de datos y modelos** [confirmado] (13463817): los datos de Google solo para un modelo personalizado, nunca
  para entrenar o mejorar modelos fundacionales. Cotejo debe poder declararlo en la verificación.

### Qué implica para el producto
1. Hoy `servicios.ts:65` pide `gmail.readonly` (restringido): la decisión del plan de retirarlo es correcta y evita CASA.
2. Caminos de Gmail sin restringido [confirmado en la tabla]: subir `.eml`; `gmail.labels` (no sensible); `gmail.send`
   (sensible) para enviar; o un complemento de Gmail con `gmail.addons.current.message.readonly` (sensible, solo el
   mensaje abierto). Ninguno exige CASA; el último y `gmail.send` exigen verificación de ámbito sensible.
3. Drive y Docs con `drive.file` y el selector (Picker) quedan sin revisión de sensibles [confirmado].
4. Calendar, Tasks, Contacts y Meet (`meetings.space.created`) probablemente requieren la verificación de ámbito
   sensible (≈10 días hábiles, vídeo, dominio y marca). Hasta tenerla, tope de 100 usuarios: suficiente para pilotos.
5. Meet: no pedir `drive.readonly` ni `drive.meet.readonly` (restringidos) para grabaciones; eso reabre CASA.
6. Verificación de marca y dominio dependen del dominio y marca definitivos (Plan 8) y de la política de privacidad
   publicada: no se puede pedir antes (I1-ENTRADA).

### Decisión del propietario (I0-GOOGLE)
- Aprobar o no la verificación de ámbitos sensibles (sin tarifa de Google; coste = tiempo, vídeo, política de
  privacidad y dominio). Recomendación: sí, cuando exista dominio, tras los pilotos de ≤100 usuarios.
- CASA: **no aprobar ahora**; solo si un piloto exige sincronizar el buzón. Antes, pedir 2-3 presupuestos a evaluadores
  autorizados (importe desconocido, anual).

---

## I0-ENTRA · Registro multiinquilino en Microsoft Entra

### Verificación de editor [confirmado] (learn.microsoft.com/entra/identity-platform/publisher-verification-overview)
- Coste: «Microsoft doesn't charge developers for publisher verification. No license is required.»
- Requisitos: ID de Partner One de una cuenta del Microsoft AI Cloud Partner Program (antes MPN) que haya completado
  su verificación y sea la cuenta global del socio (PGA, no la de ubicación); la app registrada con cuenta de trabajo
  o escolar de Entra (no cuenta Microsoft personal); dominio de publicador propio (no `*.onmicrosoft.com`) y que coincida
  con el dominio del correo de la cuenta CPP o sea un dominio personalizado verificado en el inquilino; quien inicia el
  proceso con rol Application/Cloud Application Administrator en Entra y Partner Admin/Account Admin en Partner Center,
  con MFA; aceptar los términos. «Developers who have already met these requirements can be verified in minutes.»
- Sin verificar: el aviso de «editor no verificado» en la pantalla de consentimiento, y los inquilinos con la política
  `microsoft-user-default-low` solo permiten consentimiento de usuario a apps de editores verificados y permisos de
  bajo impacto (learn.microsoft.com/entra/identity/enterprise-apps/configure-user-consent). Google no tiene esto.
- Relación con certificación: la propia página aclara que atestación y «Microsoft 365 App Certification» son
  complementarias, no sustituyen a la verificación de editor.
- **[no consta]** coste ni plazo de crear/verificar la cuenta CPP en sí (el requisito previo): comprobar en Partner
  Center antes de decidir. Requiere entidad legal y dominio (Plan 8).

### Consentimiento de administrador y permisos de Graph [confirmado] (learn.microsoft.com/graph/permissions-reference)
Columna «delegated», «Admin consent required»:
| Permiso | Admin consent (delegado) |
|---|---|
| `Files.Read`, `Files.ReadWrite`, `Files.Read.All`, `Files.ReadWrite.All` | No |
| `Files.ReadWrite.AppFolder` | No, pero **solo válido en cuentas personales** («available for consent in personal Microsoft accounts»; también en learn.microsoft.com/onedrive/developer/rest-api/concepts/permissions_reference, act. 2026-05-14) |
| `Calendars.ReadWrite`, `Mail.Read`, `Tasks.ReadWrite` | No |
| `Sites.Read.All`, `Sites.ReadWrite.All` (delegado) | No (permissions_reference de OneDrive y Graph) |
| `Sites.Selected` | Sí |
| Los mismos de aplicación (`Files.*.All`, `Mail.Read` sin usuario…) | Sí |
- Por defecto «users are allowed to consent to applications for permissions that don't require administrator consent»,
  pero un administrador puede desactivar o limitar el consentimiento de usuario; entonces el usuario no ve el aviso o
  entra en el flujo «admin consent workflow» (learn.microsoft.com/entra/identity/enterprise-apps/user-admin-consent-overview).
  **[inferencia]** los despachos con inquilino Microsoft 365 gestionado necesitarán, en la práctica, que su TI apruebe
  la app una vez; sin editor verificado será más probable que lo bloqueen.
- Multiinquilino: la autoridad `common` ya sirve cuentas personales y de trabajo; falta verificarlo con una cuenta de
  un inquilino real (no se creó ninguna).

### OneDrive empresarial y SharePoint
- `Files.Read` vale en personales y de trabajo (OneDrive permissions_reference). Para **Word en OneDrive**
  (`servicios.ts:93`, `Files.ReadWrite.AppFolder`) **[confirmado] no funciona con cuentas de trabajo**; haría falta
  `Files.ReadWrite` (sin consentimiento de administrador) o el selector. Esto es un defecto de diseño detectado:
  hoy solo cubre cuentas personales. Debe corregirse en I2-NUBE-ESCRITOS.
- SharePoint empresarial: `Sites.ReadWrite.All` delegado no pide consentimiento de admin, pero es un permiso amplio
  (todos los sitios que el usuario ve). `Sites.Selected` limita a sitios concretos y **exige** consentimiento de
  administrador. **[inferencia]** para abogados con sitios de despacho, `Sites.Selected` es la opción de menor
  privilegio pero convierte la instalación en un trámite del administrador.
- **[no consta]** en estas páginas: límites de tamaño de subida, cuotas de limitación ni políticas de acceso
  condicional del inquilino; no verificadas.

### Decisión del propietario (I0-ENTRA)
- Crear o confirmar la cuenta del programa de socios (CPP/PGA) para verificar el editor: gratis para verificar, pero
  exige entidad legal, dominio y alguien con roles de administrador. Recomendación: sí, junto con I1-ENTRADA y tras Plan 8.
- Aceptar que en inquilinos gestionados habrá aprobación del administrador (sin coste).

---

## I0-APPSOURCE · Complemento de Word en AppSource / Microsoft Marketplace

### Requisitos de publicación [confirmado]
- Cuenta de desarrollador en Partner Center con programa «Microsoft 365 and Copilot», dada de alta con una cuenta de
  trabajo de Entra (learn.microsoft.com/partner-center/marketplace-offers/open-a-developer-account). **[no consta]**
  tarifa de alta en esa página ni en la guía de envío: no se afirma gratuita, comprobarlo al registrarse.
- Guía de envío: «It typically takes four to six weeks to complete an app submission and get it approved, and often
  require multiple submissions» (learn.microsoft.com/partner-center/marketplace-offers/add-in-submission-guide).
- Políticas 1120 (Office Add-ins) en learn.microsoft.com/legal/marketplace/certification-policies: última versión de
  `office.js` alojada por Microsoft y manifiesto actual (unificado o solo de complemento), URL de soporte válida, icono
  de alta resolución, funcionar en Edge, Chrome, Firefox y Safari (macOS), soportar Office en web y Mac, **funcionar
  sin teclado ni ratón (táctil)**, comandos de complemento; si usa SSO, notas de prueba y método alternativo de
  autenticación. Si se ofrece en iOS/Android: sin compras ni enlaces a pagar dentro del complemento, y en iOS
  aceptar términos de Apple y cumplir sus políticas de la App Store (1120.2).
- Hay que facilitar credenciales de prueba y notas para el revisor (guía de envío, lista de comprobación previa).

### ¿Es obligatoria Microsoft 365 App Certification? [confirmado]: **no para publicar un complemento de Word**
- La política 1120 (Office Add-ins) no la exige. La política 1140.6 «Apps and agents must complete Publisher
  Attestation in Partner Center» aplica a «Apps and agents for Microsoft 365 and Copilot» (Teams y similares), no a 1120.
  **[inferencia]** que un complemento solo de Word no necesite atestación; aun así la atestación está disponible para
  Word (learn.microsoft.com/microsoft-365-app-certification/docs/attestation) y puede pedirse en el formulario de
  Partner Center; confirmar al enviar.
- La página del programa dice: la certificación está «especially recommended for apps that… interact with Microsoft
  Graph. In some cases, certification may be required for apps to be enabled within a Microsoft tenant»
  (learn.microsoft.com/microsoft-365-app-certification/overview). Es decir, un cliente grande puede exigirla.
- Tres vías (misma página): **Publisher Attestation** (autoevaluación; «most attestations can be completed in one
  hour or less»; gratuita según la documentación, sin tarifa mencionada), **ACAT** (herramienta de Azure, para apps en
  Azure o AWS; ayuda a automatizar evidencias), **Microsoft 365 Certification** (auditoría independiente anual con
  prueba de intrusión, controles tipo SOC 2/ISO 27001; el ISV contrata a **Claranet Limited**; plazos: 14 días para
  documentos y 60 días de evidencias, prorrogables 60; si no hay prueba de intrusión reciente la auditoría puede
  hacerla con coste adicional) (learn.microsoft.com/microsoft-365-app-certification/docs/certification).
- **Coste de la certificación: [no consta]** cifra pública; hay que pedir presupuesto a Claranet.
- Nota de nomenclatura: el nombre actual del programa es «Microsoft 365 App Compliance Program» (el plan lo llama así;
  «App Certification» aparece en la FAQ de verificación de editor).

### Qué implica para el producto
1. Publicar en AppSource es viable sin certificación; el requisito real es el cumplimiento de políticas (táctil, web y
   Mac, soporte) y 4-6 semanas con varias rondas.
2. Si el complemento llama a Graph o a la API de Cotejo, conviene hacer la Publisher Attestation (horas, sin coste
   conocido) como mínimo; certificación completa solo si un cliente lo exige.
3. Antes de I2-WORD-PUBLICAR hace falta dominio, política de privacidad, página de soporte y cuenta CPP (compartida
   con I0-ENTRA).

### Decisión del propietario (I0-APPSOURCE)
- Abrir cuenta de Partner Center (programa Microsoft 365 y Copilot) cuando se llegue a I2-WORD-PUBLICAR; coste del
  alta por confirmar.
- Publisher Attestation: sí (sin coste conocido, horas). Certificación con Claranet: **no ahora**; presupuesto solo si
  un cliente lo pide.

---

## I0-TIENDAS · Cuentas de desarrollador de Apple y Google Play

### Apple [confirmado]
- Coste: «The Apple Developer Program is 99 USD per membership year» (developer.apple.com/programs/enroll/); exención
  para ONG, instituciones educativas acreditadas y entidades públicas.
- Organización: entidad legal que pueda firmar contratos (no se aceptan DBA ni nombres comerciales), **número D-U-N-S**
  (nueve dígitos, de Dun & Bradstreet) y persona con autoridad legal; el nombre de la organización será el del vendedor.
- Revisión: «typically reviewing at least 50% of submissions in less than 24 hours and 90% in less than 48 hours»
  (developer.apple.com/distribute/app-review/).
- PWA envuelta: la guía 4.2 dice «Your app should include features, content, and UI that elevate it beyond a
  repackaged website… If your app is not particularly useful, unique, or "app-like," it doesn't belong on the App
  Store» (developer.apple.com/app-store/review/guidelines/). Riesgo real de rechazo para una envoltura sin
  funciones nativas. Otras: 4.8 (si ofrece inicio con Google u otro tercero debe ofrecer también otro servicio de
  inicio con las características que indica la guía), 5.1.1 (política de privacidad enlazada y **eliminación de cuenta
  dentro de la app** si hay creación de cuenta).

### Google Play [confirmado]
- Coste: «There is a US$25 one-time registration fee» (support.google.com/googleplay/android-developer/answer/6112435);
  no acepta tarjetas prepago; puede pedir documento de identidad oficial y tarjeta a nombre legal.
- Cuenta de organización: **D-U-N-S obligatorio**, gratuito en Dun & Bradstreet según la propia página
  (answer/13634885).
- Cuenta personal creada después del 13/11/2023: prueba cerrada con **mínimo 12 testers durante 14 días seguidos**
  antes de pedir acceso a producción (answer/14151465). Evitable con cuenta de organización (la página limita este
  requisito a cuentas personales).
- Revisión: estándar normalmente más corta; «up to seven days or longer in exceptional cases», más tiempo en cuentas
  personales nuevas (answer/9859751).
- PWA envuelta: Trusted Web Activity con Bubblewrap (developer.android.com/develop/ui/views/layout/webapps/trusted-web-activities);
  la app y el sitio deben ser del mismo desarrollador, verificado con Digital Asset Links; la web debe cumplir los
  requisitos de «Add to Home Screen» (Lighthouse). No he leído las políticas de Play sobre contenido mínimo de apps web;
  **[no consta]**.

### Qué implica para el producto
1. I3-PWA (instalable, sin tienda) no cuesta nada en tiendas; I3-NATIVA exige entidad legal + D-U-N-S en ambos casos.
2. Android es barato y viable como TWA; iOS tiene el riesgo de la guía 4.2: la app envuelta necesitaría funciones
   propias (notificaciones, cámara/escáner de documentos, biometría) para aprobar [inferencia].
3. Aplican privacidad, eliminación de cuenta y, si hay inicio con Google/Microsoft, la guía 4.8.

### Decisión del propietario (I0-TIENDAS)
- Gasto anual fijo si se aprueba todo: 99 USD/año (Apple) + 25 USD una vez (Google) ≈ 124 USD el primer año.
- Recomendación: **no abrir cuentas ahora**; mantener PWA (I3-PWA). Solicitar el D-U-N-S (gratis) cuando exista la
  entidad legal, porque sirve también a Google Play y a Partner Center.

---

## Lista de decisiones para el propietario
1. **Google, ámbitos sensibles (Calendar, Tasks, Contacts, Meet, Docs completo, gmail.send):** ¿aprobar la verificación
   cuando haya dominio y marca? Sin tarifa de Google; plazo 2-3 días (marca) + 10 días hábiles. Hasta entonces, tope de
   100 usuarios.
2. **Google, CASA (Gmail restringido y Drive completo):** mantener la decisión de §23: no. Si un piloto lo pide,
   presupuesto de 2-3 evaluadores autorizados (cifra no pública, anual, 6 semanas) y nueva decisión de gasto (D3).
3. **Retirar `gmail.readonly`** de `servicios.ts:65` (ya decidido en el plan; confirmar que se ejecuta en I2-CORREO).
4. **Cuenta del programa de socios de Microsoft (CPP/PGA) y verificación de editor:** gratuita la verificación;
   necesita entidad legal y dominio. ¿Sí, tras el Plan 8?
5. **Partner Center para AppSource:** abrir al llegar a I2-WORD-PUBLICAR; coste del alta no consta; confirmar al
   registrarse.
6. **Publisher Attestation:** sí, es una autoevaluación. **Microsoft 365 Certification (Claranet):** no, salvo
   exigencia de un cliente; importe no público.
7. **Apple Developer (99 USD/año) y Google Play (25 USD, una vez):** no abrir todavía; decidir tras validar I3-PWA.
   Ambas necesitan entidad legal y D-U-N-S (gratuito).
8. **Corrección de diseño (sin gasto):** Word en OneDrive con `Files.ReadWrite.AppFolder` solo vale para cuentas
   personales; autorizar su cambio a `Files.ReadWrite` o selector en I2-NUBE-ESCRITOS.

## Qué no se pudo comprobar (para no darlo por hecho)
- Clase (sensible o no) exacta de `calendar.events.owned`, `tasks` y `contacts.readonly`: solo la muestra la consola.
- Importe de CASA y de la certificación de Microsoft 365; tarifa de alta en Partner Center; coste de la cuenta CPP.
- Páginas de appdefensealliance.dev (lista de evaluadores y niveles): 404 en las rutas probadas.
- Políticas de contenido mínimo de apps web en Google Play.
- Ninguna cuenta ni acceso fue creado; ninguna prueba contra un inquilino real.
