# Verificación Fase 0 del Plan 6 (despacho) — 13/12/2026

**Naturaleza:** revisión propia (D35) hecha por un subagente de Claude. **No es un dictamen jurídico.** Cada dato lleva su fuente
(URL oficial, o `archivo:línea`/identificador BOE en la copia local de Postgres). Lo no comprobado figura como SIN CONFIRMAR.
Método: copia local del BOE (`source_blocks`, última versión de cada bloque) y descarga directa de páginas y ficheros oficiales
(administraciondejusticia.gob.es, sede AEAT, boe.es, tsl.digital.gob.es, congreso.es). Firecrawl local estaba apagado
(ECONNREFUSED 127.0.0.1:3002), así que se usaron `curl` y búsqueda web limitados a dominios oficiales; robots.txt de
administraciondejusticia.gob.es (`Disallow:` vacío) y de la sede AEAT (solo rutas NoIx) no prohíben lo consultado; boe.es solo prohíbe variantes de idioma, que no se usaron; congreso.es devolvió «Access Denied» al pedir su robots.txt (y su PDF no se pudo leer); tsl.digital.gob.es no tiene robots.txt (404); abogacia.es devolvió el muro anti-bot. Para estos tres últimos no hay robots.txt legible: se usó solo una descarga puntual cada uno. El PDF del Código Deontológico en abogacia.es
devolvió un muro anti-bot (Incapsula, 212 bytes): no se saltó (ver D0-CONFLICTOS).

---------------------------------------------------------------------------------------------------------

## D0-INHABILES — días inhábiles y cómputo de plazos

### Qué dice la norma (copia local del BOE, texto consolidado vigente)

| Norma | Artículo | Cita literal breve |
|---|---|---|
| LEC (BOE-A-2000-323) | 130.2 | «Son días inhábiles a efectos procesales los sábados y domingos, y los días que median entre el 24 de diciembre y el 6 de enero del año siguiente, ambos inclusive, los días de fiesta nacional y los festivos a efectos laborales en la respectiva Comunidad Autónoma o localidad. También serán inhábiles los días del mes de agosto.» |
| LEC | 130.3 | Horas hábiles de 8 a 20 h; para actos de comunicación y ejecución también de 20 a 22 h. |
| LEC | 131.1-3 | Habilitación de días y horas inhábiles por causa urgente; «Para las actuaciones urgentes [...] serán hábiles los días del mes de agosto, sin necesidad de expresa habilitación.» |
| LEC | 133.1 | Plazos «comenzarán a correr desde el día siguiente a aquel en que se hubiere efectuado el acto de comunicación [...] y se contará en ellos el día del vencimiento, que expirará a las veinticuatro horas.» |
| LEC | 133.2 | «En el cómputo de los plazos señalados por días se excluirán los inhábiles.» En actuaciones urgentes (131.2) agosto no es inhábil; solo se excluyen sábados, domingos y festivos. |
| LEC | 133.3-4 | Meses y años «de fecha a fecha»; si no hay día equivalente, expira el último del mes; «Los plazos que concluyan en sábado, domingo u otro día inhábil se entenderán prorrogados hasta el siguiente hábil.» |
| LEC | 134.1-3 | Plazos improrrogables; interrupción por fuerza mayor apreciada por LAJ mediante decreto; 134.3: interrupción de 3 días hábiles por causas objetivas de fuerza mayor del profesional comunicadas por Colegios o partes (nacimiento y cuidado de menor, enfermedad grave, accidente con hospitalización, fallecimiento de parientes hasta 2.º grado, baja laboral certificada). |
| LEC | 135.1 y 135.5 | Presentación electrónica «todos los días del año durante las veinticuatro horas»; si es en día u hora inhábil «se entenderá efectuada el primer día y hora hábil siguiente». 135.5: la presentación sujeta a plazo «podrá efectuarse hasta las quince horas del día hábil siguiente al del vencimiento del plazo». |
| LEC | 136 | Preclusión: «se perderá la oportunidad de realizar el acto». |
| LEC | 162.2 | Comunicación electrónica: «transcurrieran tres días sin que el destinatario acceda a su contenido, se entenderá que la comunicación ha sido efectuada legalmente [...] los plazos [...] comenzarán a computarse desde el día hábil siguiente al tercero» (salvo servicios de notificaciones de Colegios de Procuradores y salvo justificación de imposibilidad de acceso). |
| LOPJ (BOE-A-1985-12666) | 182.1 | «Son inhábiles a efectos procesales los sábados y domingos, los días de fiesta nacional y los festivos a efectos laborales en la respectiva Comunidad Autónoma o localidad.» El CGPJ puede habilitar por reglamento. |
| LOPJ | 183 | «Serán inhábiles los días del mes de agosto, así como todos los días desde el 24 de diciembre hasta el 6 de enero del año siguiente, ambos inclusive, para todas las actuaciones judiciales, excepto las que se declaren urgentes por las leyes procesales.» |
| LPAC (BOE-A-2015-10565) | 30.2 | Plazos por días = hábiles; se excluyen «los sábados, los domingos y los declarados festivos». |
| LPAC | 30.3-5 | Cómputo desde el día siguiente a la notificación/publicación o al silencio; meses/años: concluye «el mismo día» del mes de vencimiento; último día inhábil: «prorrogado al primer día hábil siguiente». |
| LPAC | 30.6 | «Cuando un día fuese hábil en el municipio o Comunidad Autónoma en que residiese el interesado, e inhábil en la sede del órgano administrativo, o a la inversa, se considerará inhábil en todo caso.» |
| LPAC | 30.7 | AGE y CCAA fijan cada año su calendario de días inhábiles; el de las CCAA «comprenderá los días inhábiles de las Entidades Locales»; debe publicarse «antes del comienzo de cada año en el diario oficial que corresponda». |
| LJCA (BOE-A-1998-16718) | 128.2 | «Durante el mes de agosto no correrá el plazo para interponer el recurso contencioso-administrativo ni ningún otro plazo de los previstos en esta Ley» (salvo derechos fundamentales, donde agosto es hábil). Es una regla de suspensión de plazos, distinta de la de LEC. |
| LRJS (BOE-A-2011-15936) | 43.4 | Agosto y 24-dic a 6-ene inhábiles, «salvo» una lista de modalidades procesales (despido, extinción art. 50-52 ET, movilidad, MSCT, suspensión, conciliación, vacaciones, electoral, conflictos colectivos, tutela de derechos...). Texto leído solo hasta «tutela de derecho»; el resto de la lista no se transcribió. |

Historia de LEC 130.2 en la copia local (4 versiones): 2001 (solo domingos), 2010 (Ley 13/2009: sábados, domingos, «24 y 31 de diciembre»),
2015 (igual, Ley 42/2015) y desde **2022-12-23** («los días que median entre el 24 de diciembre y el 6 de enero»), según la versión
consolidada con `idNorma` BOE-A-2022-21800 (Ley Orgánica 14/2022). Como la regla cambió dos veces, el motor debe aplicar la regla vigente en la fecha del acto, no una tabla fija.

### Fuentes oficiales y formato reutilizable

- Fiestas laborales 2027: BOE-A-2026-21254, Resolución de 8-10-2026 de la Dirección General de Trabajo, BOE 13-10-2026
  (https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-21254). Base: art. 45.4 RD 2001/1983. Anexo con una tabla (1 `<table>` en el HTML) por
  CCAA, Ceuta y Melilla. Se publica cada año en octubre. Formato: HTML/PDF/XML de BOE (ELI), apto para extracción, pero no es un conjunto de datos estructurado.
- Calendario de inhábiles de la AGE 2027 (LPAC 30.7): BOE-A-2026-23826, Resolución de 5-11-2026 de la Secretaría de Estado de Función Pública
  (https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-23826). Anexo mes a mes con líneas del tipo «Día 19: Inhábil en las Comunidades Autónomas de Galicia, ...». Útil para plazos
  administrativos de la AGE; las CCAA publican el suyo en su boletín (no verificado uno por uno).
- Festivos locales (2 por municipio, art. 37.2 ET y art. 46 RD 2001/1983): se publican en los boletines autonómicos y, a veces, municipales. No
  verificado ningún boletín concreto: SIN CONFIRMAR su formato ni si hay una fuente única reutilizable.
- Ni la LEC ni la LOPJ remiten a un calendario único para el proceso: el festivo relevante es el de la CCAA o localidad (LEC 130.2, LOPJ 182.1). La sede del órgano
  judicial es el criterio natural; la norma no lo dice con esas palabras en LEC 130 (en LPAC 30.6 sí, para el procedimiento administrativo).

### Qué implica para el producto

1. El cómputo debe ser determinista y por jurisdicción: civil (LEC 130-136), social (LRJS 43), contencioso (LJCA 128: agosto no corre), penal (no leído:
   LECrim no se revisó) y administrativo (LPAC 30). Una sola tabla «agosto inhábil» sería incorrecta.
2. Entradas por plazo: fecha del acto de comunicación (con la regla de los 3 días de LEC 162.2), jurisdicción, tipo de actuación (urgente o no),
   municipio y CCAA de la sede. Salida: fecha propuesta + fundamento (artículo) + calendario usado y su versión.
3. Regla de oro del plan: el producto propone, el abogado decide; ningún plazo se guarda sin confirmación (Plan 6, línea 26).
4. Presentar a las 15 h del día hábil siguiente (LEC 135.5) es un dato que el abogado debe ver, no un plazo que el producto deba usar por defecto.

### Sin confirmar

- Festivos locales por municipio y su fuente reutilizable (boletines autonómicos).
- Texto íntegro de LRJS 43.4 (lista de excepciones) y régimen de LECrim, LO 5/2000 (menores), y de los plazos de la jurisdicción militar.
- Si hay norma o acuerdo del CGPJ que fije qué calendario (sede del tribunal o domicilio del profesional) cuando difieren, para LEC.
- Que la copia local esté al día de reformas posteriores a la fecha de captura (`source_updated_at` de LEC no consultado).

### Recomendación

Construir el calendario como datos versionados con fuente (fiestas nacionales y autonómicas desde la resolución anual del BOE; locales aportados por
el despacho y confirmados), con una suite de pruebas con casos de LEC 133 (fin de plazo en inhábil, mes sin día equivalente, agosto, 24-dic a 6-ene
tras 2022-12-23, urgentes). Presentar los resultados como «propuesta». Pedir el visto bueno de un jurista (Plan 8) antes de cualquier uso real.

---------------------------------------------------------------------------------------------------------

## D0-LEXNET — qué ofrece LexNET a terceros

### Qué dice la fuente oficial

- Existe **vía oficial de integración por servicios web para «aplicaciones de despachos profesionales (Procuradores, Abogados, Graduados Sociales,
  Administradores Concursales)»**, con descarga pública de la especificación en la página oficial de «Manuales de Integración»
  (https://www.administraciondejusticia.gob.es/lexnet/manuales-de-integracion). Contacto: sgntj.integracion.lexnet@mjusticia.es. Las FAQ oficiales
  (https://www.administraciondejusticia.gob.es/en/lexnet/faqs): «se ha diseñado con el objetivo de fomentar la interoperabilidad con sistemas de información
  de terceros [...] dispone de una interfaz estándar por servicios web».
- Paquete «Profesionales» (manual-profesionales-2-rar, 25,7 MB, descargado y listado, no ejecutado): 21 ficheros WSDL y 21 manuales de uso de servicios web (recuento por `ls`), entre ellos
  DescargarMensaje, MensajeDescargadoACK, ObtenerCabeceras, ObtenerAvisos, ObtenerAceptadosRechazados, EnviarMensajeToken, EnviarBloqueToken,
  EnviarIniciadores, EnviarPersonaciones, EnviarEscritoDefensa, EnviarRecursoApelación/Casación/Queja, EnviarEjecuciones, EnviarImpugnaciónConcursal,
  EnviarVerificaciónLectura, LoginServiciosGeneral, SolicitudLoginToken, LoginPendientes, Logout; esquema WSLexNET_3.31.xsd; formularios A (alta de
  integrador), B (aceptación de nuevos usuarios), E (solicitud de homologación), I (avisos de prueba), J (aceptación o rechazo de escritos).
- Documento oficial «Requisitos para integradores» (V2, 29/10/2026), requisitos de obligado cumplimiento. Los relevantes:
  - REQINT-LEXNET-0014: el envío debe seguir el flujo oficial y «Es obligatorio [...] la descarga del acuse de envío».
  - REQINT-LEXNET-0081-0084: el documento principal «deberá estar firmado en PAdES con un certificado personal», firma visible; paquete de envío en CAdES (mínimo CAdES-BES); SHA-256 como mínimo.
  - REQINT-LEXNET-0064: descarga de mensajes con periodicidad mínima de 5 minutos; REQINT-LEXNET-0063: ObtenerAvisos obligatorio, máximo una vez al día, y mostrar los avisos al usuario.
  - REQINT-LEXNET-0101-0103: las aplicaciones homologadas muestran el logotipo de LexNET y del Ministerio en «Acerca de»; no pueden usarlo para otra cosa.
  - REQINT-LEXNET-0111: texto legal de protección de datos obligatorio en la aplicación.
  - REQINT-LEXNET-0131-0133: registro de errores con XML completo de petición y respuesta.
  - REQINT-LEXNET-0141-0143: homologación solo con la aplicación terminada, con formulario E; los servicios no listados no podrán usarse en producción; «No se permite la homologación de funcionalidades que se implementen parcialmente»; «La homologación debe realizarse sobre una aplicación completa, es decir, como usuario».
- SolicitudLoginToken (manual oficial): una aplicación de servidor con certificado de servidor solicita un token que «deberá firmar digitalmente el usuario final»; LoginServiciosGeneral
  comprueba el certificado de la firma. Es decir, el diseño oficial no exige que la aplicación custodie la clave del abogado: la firma la hace el usuario.
  Esto encaja con la regla del plan (línea 29: ninguna credencial del abogado se guarda), pero cómo firmar ese token desde un navegador (AutoFirma u otro) NO se probó.
- Formato de lo que se descarga (manual oficial `Manual_uso_WS_LexNET_DescargarMensaje_v2`, 03/04/2024): el servicio «descargará todos los adjuntos del mensaje indicado, el XML con los metadatos y el acuse [...] en un zip codificado en base64». Dentro del ZIP: `<idLexnet>_<fechaEnvio>.pdf` (PDF de LexNET, el acuse), `<idLexnet>_<fechaEnvio>.xml` (metadatos, tipo `respuestaGetMensajeType` del XSD; el manual cita la versión 3.24 y el paquete trae la 3.31) y los adjuntos con su nombre original. Tras descargar hay que invocar MensajeDescargadoACK. El acuse de envío es un justificante de presentación y el de exceso de cabida un PDF devuelto por el servicio (REQINT-LEXNET-0021). Las alertas por correo o móvil se configuran en LexNET y son un aviso, no el contenido (FAQ). Los campos del XML (partes, órgano, plazos) no se analizaron.
- Marco normativo: RD 1065/2015 (BOE-A-2015-12999, regula LexNET). LEC 162.2 (3 días, ver D0-INHABILES).

### Qué implica

- Recibir (descargar) notificaciones y enviar escritos son técnicamente posibles por vía oficial, pero **solo con homologación** del Ministerio, con una
  aplicación completa. «Presentar» deja de ser «fuera mientras no haya vía»: sí hay vía, con coste en desarrollo, pruebas y dependencia de plazos del Ministerio.
- La recepción (descarga) es separable del envío (REQINT-LEXNET-0142: se puede homologar descarga por un lado y cada tipo de envío por otro, completos).
- El formulario A (alta de integrador) pide, entre otros, «Tipo de aplicación [escritorio, web]», «Nº de usuarios previstos», «Tipo de usuarios» y «Roles de usuarios finales»: una aplicación web está contemplada. Si una única homologación vale para un SaaS con muchos despachos, y cómo se da de alta a cada despacho (formulario B), SIN CONFIRMAR.
- Alcance territorial: esta vía es la de LexNET (Ministerio de Justicia). Que cubra los territorios con competencias transferidas y sistema propio (p. ej. e-justicia o Avantius, citados en `docs/empresa/fuentes/2026-12-13-competencia-nativos.md:73`) NO está verificado.

### Sin confirmar

- Si el Ministerio homologa un SaaS multi-inquilino y con qué condiciones económicas (no se vio ninguna tasa; no se afirma que sea gratuito).
- Plazo real de homologación, entornos de prueba y requisitos de certificado de servidor (formulario A, no leído por completo).
- Texto íntegro de manuales de DescargarMensaje y de los formatos de justificante.
- Un artículo de blog del CGAE sobre automatización de la presentación (resultado de búsqueda, no abierto, de hace unos 5 años) no se usó.
- Los envíos requieren firma PAdES personal del abogado en el documento principal: el flujo de firma en navegador cumple REQINT-0081-0083 NO se diseñó ni probó.

### Recomendación

Mantener «presentar» fuera de la beta, pero registrar que la vía existe. Antes de comprometer cualquier fecha: escribir a sgntj.integracion.lexnet@mjusticia.es
(dueño: propietario) preguntando por homologación de un SaaS multi-despacho, plazos y condiciones. Valorar solo **recepción** (descarga + ACK) como primera funcionalidad por ser la que sirve a
los plazos (LEC 162.2) sin firmar nada en nombre del abogado.

---------------------------------------------------------------------------------------------------------

## D0-VERIFACTU — obligaciones como productor de software de facturación

### Qué dice la norma

- RD 1007/2023 (BOE-A-2023-24840), art. 3.2: «El presente Reglamento también se aplicará a los productores y comercializadores de los sistemas informáticos [...] en las cuestiones relativas a sus
  respectivas actividades de producción y comercialización de los sistemas informáticos puestos a disposición de los obligados tributarios». Art. 3.1: obligados = contribuyentes del IS (salvo exentas del art. 9.1 LIS), IRPF con
  actividades económicas, IRNR con establecimiento permanente, entidades en atribución de rentas con actividad. Art. 3.3: no se aplica a quienes llevan los libros registro como en el art. 62.6 RIVA (SII).
- Disposición final cuarta (texto vigente; modificado por RDL 43/2026, BOE 25-11-2026, DF primera): los obligados del art. 3.1 «deberán tener adaptados los sistemas informáticos [...] cuando se produzca el transcurso del plazo previsto en la letra b) del apartado 1 de la disposición final cuarta del Real Decreto 238/2026».
  Los del art. 3.2, «en relación con sus actividades de producción y comercialización [...] deberán ofrecer sus productos plenamente adaptados al reglamento en el plazo máximo de nueve meses desde la entrada en vigor de la orden ministerial a que se refiere la disposición final tercera».
- Orden HAC/1177/2024 (BOE-A-2024-22138): DF única, entra en vigor «el día siguiente al de su publicación» (copia local: publicada 28-10-2024, vigente 29-10-2024). **Nueve meses desde 29-10-2024 = 29-07-2025 (cálculo mío): el plazo del productor ya venció.**
  Es decir, la fecha aplazada a 6-10-2028 es la de los obligados (clientes), no la del productor, según el texto de la DF 4.ª que está en la copia local. Esto contradice la lectura simple «todo se aplazó a 2028»; conviene confirmarlo (ver «sin confirmar»).
- Fecha de los obligados: AEAT, nota informativa (https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu/nota-informativa-ampliacion-plazo-adaptacion-facturacion.html): «los obligados tributarios deberán tener adaptados sus SIF antes del 6 de octubre de 2028». Página AEAT «Cuestiones generales» actualizada 10-12-2026.
- RD 238/2026 (BOE-A-2026-7295), DF 4.ª.1: aplicación diferida contada desde la orden ministerial de la solución pública (Orden HAC/1028/2026, BOE-A-2026-20587): a) 12 meses para empresarios con volumen de operaciones > 8 M€ en el año anterior; b) 24 meses para el resto. Por tanto 6-10-2027 y 6-10-2028 (la AEAT indica entrada en vigor de la Orden el 6-10-2026; cálculo de fechas sobre esa base, ver marco-legal.md §6.2). Plataformas privadas de intercambio: efectos a 12 meses (DF 4.ª.2).
- Declaración responsable: RD 1007/2023 art. 13: «Corresponderá a la persona o entidad productora del sistema informático certificar, mediante una declaración responsable [...]»; debe constar «por escrito y de modo visible en el propio sistema informático en cada una de sus versiones, así como para el cliente y el comercializador»; el productor debe «guardar y conservar las declaraciones responsables de todas las versiones».
- Orden HAC/1177/2024, art. 15.1: la declaración empieza con el título «DECLARACIÓN RESPONSABLE DEL SISTEMA INFORMÁTICO DE FACTURACIÓN» y contiene al menos, en orden: a) nombre; b) código identificador; c) versión concreta; d) componentes y funciones; e) si solo funciona como VERI*FACTU; f) si lo usan varios obligados; g) tipos de firma (si no es VERI*FACTU); h) nombre o razón social del productor; i) NIF; j) dirección postal; k) declaración de que esa versión cumple el art. 29.2.j LGT, el RD 1007/2023 y la orden; l) fecha y lugar de firma. El apartado 2 recomienda un anexo con la explicación de cómo cumple cada especificación.
- Orden art. 2: un sistema usado para varios obligados «se deberá comportar como si fueran sistemas informáticos independientes»: cadenas de registros independientes por obligado, VERI*FACTU independiente, mostrar siempre el obligado activo.
- RD 1007/2023 art. 16: sistemas VERI*FACTU envían todos los registros a la AEAT «de forma continuada, segura, correcta, íntegra, automática, consecutiva, instantánea y fehaciente»; no necesitan firma de los registros, basta con el hash (art. 16.3).
- AEAT («Cuestiones generales», la página tiene un apartado titulado «Certificación de los sistemas informáticos» cuyo contenido no se leyó): «Todos los sistemas [...] producidos y comercializados deberán tener capacidad de exportar y transmitir en línea los registros de facturación»; toda factura lleva QR.

### Qué implica

- Definición (RD 1007/2023 art. 1.2): «Se considera sistema informático de facturación al conjunto de hardware y software utilizado para expedir facturas mediante la realización de las siguientes acciones: a) Admitir la entrada de información de facturación por cualquier método. b) Conservar la información de facturación [...] c) Procesar la información de facturación [...] en otro sistema informático previa remisión de la información al mismo por cualquier vía directa o indirecta.» Y el art. 1.1 lo aplica al sistema «cuando soporte los procesos de facturación de las operaciones correspondientes a su actividad». La redacción es amplia: un sistema que admita datos de facturación y los procese o conserve podría quedar dentro aunque la factura la «expida» otro programa. Por eso la tesis del marco-legal.md §6.1 («Si tu SaaS no emite facturas de tus clientes, no eres productor de SIF») es una conclusión de una revisión anterior que la norma no confirma de forma literal: SIN CONFIRMAR, requiere criterio de asesor fiscal o consulta a la AEAT.
- Por tanto, el producto es probablemente «productor» (art. 3.2) si emite o gestiona facturas de honorarios de los despachos (D3-FACTURAS); si solo exporta, no es seguro que quede fuera (ver arriba).
- Si lo es: declaración responsable por versión, registros con hash en cadena, QR, registro de eventos (no VERI*FACTU), exportación, separación por obligado (alineado con la RLS por asunto/despacho ya construida), y plazo de productor ya vencido en julio de 2025 (cálculo propio).
- La factura electrónica B2B (RD 238/2026) añade formato estructurado (Facturae/UBL) desde 6-10-2027/2028 para los clientes.

### Sin confirmar

- **Convalidación del RDL 43/2026** (30 días hábiles desde el 25-11-2026): no encontrada. Un resultado de búsqueda web mencionaba un orden del día de la Diputación Permanente del Congreso (26-11-2026) con un punto genérico de convalidación o derogación de reales decretos-leyes; ese documento NO se abrió (la descarga no era un PDF legible), así que es solo una referencia de buscador. Si se derogara, volvería la fecha anterior (RDL 15/2025: 1-1-2027 sociedades y 1-7-2027 resto, según marco-legal.md).
- Si la DF 4.ª aplaza también el plazo del productor (el texto copiado dice lo contrario) y qué dice la AEAT en su FAQ de productores (la página «Preguntas frecuentes» se descargó pero no se encontró ninguna mención a 29-07-2025 con mis patrones de búsqueda).
- Letras f en adelante del art. 15 de la Orden, anexo técnico (especificaciones, XML, huella) y modificaciones posteriores de la Orden (la copia local de HAC/1177/2024 se actualizó por última vez el 20-12-2025).
- Si el producto, que prepara facturas pero deja que el abogado las emita en otro programa, cuenta como SIF (art. 1.2 es amplio, ver arriba).
- Régimen sancionador aplicable al productor (LGT): no leído.

### Recomendación

Decidir ahora si el producto emite facturas (SIF) o solo prepara datos y exporta. La recomendación de menor riesgo y menor trabajo para la beta: **exportación al programa de facturación del despacho** (Plan 6, D3-FACTURAS ya lo prevé como alternativa), y, antes de darlo por bueno, confirmar con asesor fiscal o con la AEAT que una exportación sin «admitir la entrada de información de facturación» queda fuera del art. 1.2. Si se emite, tratarlo como producto regulado con su propia tarjeta (hash en cadena, QR, declaración responsable por versión) y consulta a un asesor fiscal (Plan 8). Revisar el estado de convalidación del RDL 43/2026 antes de fijar ninguna fecha.

---------------------------------------------------------------------------------------------------------

## D0-CONFLICTOS — comprobación de conflicto de intereses

### Qué dice la norma

- Estatuto General de la Abogacía Española, RD 135/2021 (BOE-A-2021-4568), **art. 51** (copia local, texto íntegro):
  - 51.1: «a no defender intereses en conflicto con aquellos cuyo asesoramiento o defensa le haya sido encomendada o con los suyos propios».
  - 51.2: no puede intervenir por dos o más clientes en un mismo asunto «si existe conflicto o riesgo significativo de conflicto», salvo «autorización expresa y por escrito de todos ellos, previa y debidamente informados» y siempre asunto no litigioso.
  - 51.3: si surge conflicto entre dos clientes, «deberá dejar de actuar para ambos», salvo autorización escrita de los dos.
  - 51.4: abstenerse de actuar para un nuevo cliente «cuando exista riesgo de vulneración del secreto profesional respecto a informaciones suministradas por un antiguo cliente o si el conocimiento [...] por razón de otros asuntos del antiguo cliente pudiera favorecer indebidamente al nuevo cliente».
  - 51.5: «cuando varios profesionales [...] formen parte o colaboren en un mismo despacho [...] las reglas [...] serán aplicables al grupo en su conjunto y a todos y cada uno de sus miembros».
- Secreto profesional (EGAE art. 21-22): «todos los hechos, comunicaciones, datos, informaciones, documentos y propuestas»; 22.4: el profesional debe hacerlo respetar a «colaboradores y asociados, así como al personal»; 22.5: «permanece incluso después de haber cesado en la prestación de los servicios al cliente, sin que se encuentre limitado en el tiempo».
- Código Deontológico de la Abogacía Española (CGAE, 2019): el texto literal NO se pudo leer (PDF de abogacia.es bloqueado por anti-bot; no se saltó). Un resumen de búsqueda atribuye el conflicto al art. 13 (no verificado, no citable aquí): prohibición de defender intereses contrapuestos con los de clientes actuales o pasados o propios;
  renuncia a ambos clientes si surge conflicto; deber de abstenerse contra un anterior cliente salvo ausencia de riesgo para el secreto, valorando tipo de asuntos y tiempo transcurrido; aplicación al despacho como grupo.
  El EGAE (BOE) sí es citable y cubre el mismo contenido en su art. 51.
- Ni el EGAE art. 51 ni lo leído del Código imponen una herramienta ni un método concreto de comprobación: la obligación es de resultado (no actuar en conflicto), el cómo es libre.

### Qué implica para el producto

- El conflicto hay que mirarlo contra **todos los clientes y contrarios actuales y pasados del despacho** (51.4 y 51.5): la base es a nivel de despacho, no del abogado individual, y no tiene caducidad natural (22.5).
- Datos mínimos para una comprobación útil: identidad de partes (nombre y documento) con su papel (cliente, contrario, otros intervinientes: coincide con la definición de D1-ASUNTOS), asunto (referencia y materia genérica), fechas de alta y cierre, y la autorización escrita del 51.2/51.3 cuando exista. No hace falta el contenido del asunto ni documentos.
- La comprobación debe ser dentro del despacho. Una búsqueda cruzada entre despachos del SaaS sería contraria al secreto (21-22) y a la RLS: nunca.
- Resultado del cotejo = aviso al abogado con las coincidencias y su motivo; la decisión (aceptar, pedir autorización, rechazar) es suya. Guardar el resultado y la decisión como evidencia.
- La coincidencia por nombre es difusa (homónimos, sociedades, grupos): debe mostrarse como «posible coincidencia», nunca como «sin conflicto» definitivo.
- Los datos son datos personales de terceros (contrarios que no han consentido): finalidad (cumplimiento del deber deontológico), minimización, plazo de conservación y base jurídica son materia RGPD. NO se revisó el RGPD en esta pasada: SIN CONFIRMAR, para el visto bueno legal del Plan 8.

### Sin confirmar

- Texto literal del Código Deontológico art. 13 y sus apartados; criterios de colegios de abogados concretos (algunos exigen o recomiendan un «registro de conflictos» en sus normas: no comprobado).
- Plazo de conservación de datos de clientes y contrarios cerrados (deber de custodia de expedientes: no consultado) y base jurídica RGPD exacta.
- Qué se considera «riesgo significativo» y cuánto tiempo debe mirar atrás la comprobación (el resumen del Código habla de «tipo de asuntos y tiempo transcurrido»: no verificado en el texto).

### Recomendación

Implementar el cotejo como búsqueda interna sobre las partes del despacho (clientes, contrarios, procuradores/peritos si procede) con coincidencia exacta y difusa, alta del resultado en la ficha del asunto y registro de la decisión del abogado. Guardar solo identidad, rol, asunto y fechas, cifrados como el resto de clientes (regla ya fijada en D1-ASUNTOS). Obtener el texto del Código Deontológico de una descarga manual del propietario (o de otro canal oficial) y cerrar los puntos RGPD en el Plan 8 antes de datos reales.

---------------------------------------------------------------------------------------------------------

## D0-FIRMA (condicional; AutoFirma va primero)

### Qué dice la fuente oficial

- Lista de confianza española (TSL), descargada de https://tsl.digital.gob.es/TSL.xml (también en https://sedediatid.digital.gob.es/Prestadores): emitida **2026-12-01**, próxima actualización **2027-05-26**. Contiene 72 entradas de prestador de cualquier estado histórico (69 con al menos un servicio en estado «granted»; los servicios de la lista tienen 519 «granted» y 214 «withdrawn»); no equivale a 72 prestadores cualificados vigentes, y entre las entradas hay entidades como bancos y ministerios. Tipos de servicio presentes: CA, Certstatus, EDS, PSES, QESValidation, RemoteQSigCDManagement, TSA. Entre las entradas: FNMT-RCM, Consejo General de la Abogacía Española (la ACA),
  Firmaprofesional, ANF AC, Izenpe, AC Camerfirma, UANATACA, Signaturit Solutions, Viafirma, Logalty, Lleidanetworks, Signicat, Docuten, EDICOM, Ivnosys, Validated ID, entre otras.
  El XML es el de la lista oficial (eIDAS art. 22), sin información comercial.
- La lista **no incluye API, precio ni contrato**: eso solo lo da cada prestador. La guía oficial de interpretación de la TSL señala que la lista recoge solo prestadores y servicios cualificados; vigencia máxima de cada versión: 6 meses (resumen de búsqueda sobre la guía de digital.gob.es; el PDF de la guía no se abrió).
- AutoFirma: aplicación oficial del Gobierno de España, gratuita, con PAdES como formato por defecto para PDF (https://firmaelectronica.gob.es/ciudadanos/descargas.html y sus manuales 1.8.2 y 1.9). Versión actual exacta: no comprobada.
- LexNET exige PAdES visible con certificado personal en el documento principal (REQINT-LEXNET-0081/0082), compatible con AutoFirma; el certificado de abogado lo emite la ACA, que figura en la TSL.

### Qué implica

- Firmar el PDF con el certificado del propio abogado (AutoFirma) cubre el caso del plan (D4-FIRMA) sin prestador, sin coste y sin que el producto custodie claves.
- Un prestador cualificado solo haría falta para firma remota o en servidor, firma de terceros (clientes) o sellado de tiempo; entonces entran API, precio, contrato y encargado del tratamiento (RGPD), que **no están verificados** y que, según el Plan, solo se abordan si un piloto lo exige y el propietario aprueba el gasto.

### Sin confirmar

- API, precio, condiciones de contrato y ubicación de datos de cualquier prestador (requiere presupuesto del prestador; no se consultaron fuentes comerciales, ni se debe contratar nada sin aprobación del propietario).
- Qué prestadores de la lista tienen servicio de firma remota cualificada con API para integradores (la TSL tiene entradas «RemoteQSigCDManagement» pero no se cruzaron por prestador).
- Versión vigente de AutoFirma y su comportamiento con certificados en tarjeta ACA en macOS/Windows para el flujo del plan.

### Recomendación

No abrir D0-FIRMA hasta que un piloto exija prestador. Mientras tanto, probar AutoFirma (prueba de que el PDF preparado se firma y valida, según el plan de empresa) y dejar la TSL como fuente de comprobación (sin dependencia de terceros).

---------------------------------------------------------------------------------------------------------

## Decisiones que debe tomar el coordinador o el propietario

1. **LexNET (propietario):** ¿se mantiene «presentar» fuera de la beta aunque exista vía oficial de integración con homologación? ¿Se escribe al Ministerio (sgntj.integracion.lexnet@mjusticia.es) para preguntar por homologación de un SaaS multi-despacho, plazos y coste? ¿Solo recepción primero?
2. **LexNET (coordinador):** hay vía oficial de integración por servicios web con homologación del Ministerio (descargar y presentar), así que la condición del plan «presentar queda fuera mientras no la haya» ya no se cumple tal cual; queda por verificar su alcance territorial (CCAA con sistema propio) y su encaje con un SaaS multi-despacho.
3. **Verifactu (propietario/coordinador):** ¿el producto emite facturas (SIF, con plazo de productor ya vencido desde 29-07-2025 según cálculo propio) o solo exporta a un programa del despacho? Recomendación: exportar y documentar la razón por escrito (D3-FACTURAS).
4. **Verifactu (coordinador):** vigilar la convalidación del RDL 43/2026 (plazo aprox. fin de diciembre/principios de enero de 2027) y corregir `docs/empresa/fuentes/2026-12-13-marco-legal.md` §6.1 si cambia; además corregir ahí o aclarar que el aplazamiento a 6-10-2028 afecta a los obligados, no al productor.
5. **Inhábiles (coordinador):** aprobar la arquitectura del calendario como datos versionados con fuente, con reglas por jurisdicción (LEC, LRJS, LJCA, LPAC, LECrim por revisar) y festivos locales aportados por el despacho; definir qué sede manda (órgano o profesional) con el jurista del Plan 8.
6. **Conflictos (coordinador):** aprobar el alcance de datos (identidad, rol, asunto, fechas, autorización) y que el cotejo sea solo interno del despacho; el propietario obtiene el texto literal del Código Deontológico (el PDF de abogacia.es está tras un muro anti-bot).
7. **RGPD y jurista (propietario):** el visto bueno legal del Plan 8 debe cubrir datos de contrarios, plazos de conservación del registro de conflictos y homologación LexNET; ninguna de las cinco revisiones es dictamen.
8. **Firma (propietario):** confirmar que D0-FIRMA queda condicionada a un piloto que lo pida; si se activa, aprobar el gasto y pedir presupuesto a prestadores de la TSL (nada contratado hasta entonces).
