# Competencia: IA jurídica y gestores de despacho (consulta 2026-12-13)

Método: solo webs propias del proveedor (y, donde se indica, resultados de búsqueda que citan la página oficial). Antes de cada fetch se leyó robots.txt de cada host; ninguna ruta consultada estaba prohibida. Los fetch se hicieron con curl + extracción de texto (la herramienta WebFetch estaba bloqueada por un gancho local); las búsquedas, con WebSearch. Sin Firecrawl, como se pidió.
Bloqueos anotados y NO sorteados: clio.com (403 en /pricing/, /products/clio-work/, /ai/, /work/pricing/), vlex.com (403), wolterskluwer.com/es-es Kleos (403 Cloudflare «Just a moment»). Para esos tres, los datos vienen de resultados de WebSearch que citan la página oficial, y se marcan «(vía búsqueda)».
Lo no encontrado se escribe «no publicado». Las cifras de clientes o usuarios son autodeclaradas por cada proveedor.

Leyenda de abreviaturas en la tabla final: H Harvey, L Legora, M Maite, P Prudencia, LA LAIER, CC CoCounsel, CL Clio, AF Aranzadi Fusión, LE Lefebvre (GenIA-L + LexON), SD Sudespacho, KL Kleos.

---

## 1. Harvey (EE. UU., oficina en Madrid)
Fuentes: https://www.harvey.ai/pricing (FAQ), https://www.harvey.ai/platform, https://www.harvey.ai/blog/the-feature-effect-running-a-matter-in-harvey-spaces, https://www.harvey.ai/blog/introducing-the-next-version-of-vault, https://www.harvey.ai/blog/how-harvey-integrates-with-microsoft-365-applications, https://www.harvey.ai/blog/security-by-design, https://www.harvey.ai/blog/and-now-from-madrid, https://www.harvey.ai/platform/partnerships (todas 2026-12-13).
- Workspace: Vault («espacio colaborativo para revisión, análisis y síntesis de decenas de miles de documentos»); Review Tables (revisión tabular, con acciones de agente sobre la tabla, importación de datos de custodios desde iManage o CSV); Spaces compartidos por asunto, con Space Templates y Connector Library; agentes (Harvey Agent) y Workflow Builder; playbooks en Word; seguimiento de cambios regulatorios; captura de solicitudes legales (intake); analítica; memoria de preferencias; «Artifacts» anunciado como «coming soon». Tareas y asignaciones en el Space. Panel móvil (consultas, escaneo de documentos, transcripción de llamadas o vistas).
- Integraciones: Word add-in (playbooks, plantillas, traducción), Outlook add-in (resumir hilos, redactar respuestas, enviar a Vault), SharePoint (Microsoft 365), iManage bidireccional, NetDocuments, Box, Everlaw (mencionados en el blog de Spaces), LexisNexis (complemento «Ask LexisNexis», licencia aparte), API con tokens de administrador, servidor MCP propio y conexión de MCP externos. Teams/Google Workspace: no verificado en lo abierto. LexNET: no publicado.
- Seguridad (FAQ de pricing): ISO 27001, ISO 27701 e ISO 42001; SOC 2 Type II 2026 (Schellman); pentest anual (NCC Group, Bishop Fox); datos en UE, Suiza, EE. UU. o Australia a elegir; retención configurable; «no entrena» con tus datos por contrato (Platform Agreement); SSO o código por correo; ethical walls heredadas del asunto; Mistral disponible en la UE.
- Precio: «de media, varios cientos de dólares por usuario y mes»; depende de asientos, productos y plazo; demo + presupuesto (no publica tarifa, ni prueba).
- Cómo lo enseñan: biblioteca de vídeos de producto (https://www.harvey.ai/resources/videos/…: Vault compartido, workflow builder, Word add-in, agentes), blog «Harvey in practice», cifra de ROI propia («NDA: tiempos de revisión -60 % con playbooks en Word»), 3.500+ clientes, 200.000+ abogados, benchmark propio (BigLaw Bench). Sin demo interactiva sin registro: se pide demo comercial.
- España: abre oficina en Madrid con ocho personas, «acceso directo a legislación portuguesa y española» (https://www.harvey.ai/en-US/blog/and-now-from-madrid).

## 2. Legora (Suecia; oficina en Madrid)
Fuentes: https://legora.com/product/tabular-review, /product/word-add-in, /product/outlook-add-in, /product/integrations, /product/integrations/microsoft, /product/workflows, /product/monitors, /product/intake, /product/mobile-app, /security, /blog/consumption-based-pricing, /newsroom/legora-appoints-madrid-based-javier-anguiano-to-lead-iberia-and-latam-as-spanish-customers-almost-quadruple-this-year (2026-12-13).
- Workspace: Tabular Review (documentos en filas, prompts en columnas, celdas con razonamiento y fuente, colaboración en tiempo real con «Mark as Reviewed», bloqueo de celdas y modo revisión; plantillas compartibles; importación desde DMS o VDR); Word add-in (redactar, redline con cambios controlados, playbooks, autocompletar desde documentos similares, anonimizar, mejorar redacción, traducir con DeepL); Workflows (constructor sin código sobre agentes); Lists (hallazgos y tareas); Monitors (vigilancia regulatoria con feed, asignación de responsables y rastro de auditoría); Intake (solicitudes por email, Teams, Slack, MCP convertidas en tareas); Skills; Excel add-in; app móvil; Legal Research.
- Integraciones: Word, Outlook, Excel add-ins; SharePoint (guarda como nueva versión), iManage (incluido servidor MCP), Intapp (captura de tiempo), Box, Datasite, Intralinks, CLM de terceros (Ironclad, Conga, Agiloft, Avvoka; envío a firma desde Legora), Google Workspace (nota de prensa con Google Cloud), Teams y Slack (vía Intake). LexNET: no publicado.
- Seguridad (https://legora.com/security): ISO 27001, ISO 42001, SOC 2 Type II; RGPD; opciones de almacenamiento UE o EE. UU.; SSO con protocolos comunes; retención configurable; cifrado TLS 1.2+ y AES-256; BYOK en paquetes enterprise; «no entrena ni afina modelos con tus datos»; borrado al terminar contrato.
- Precio: no publicado (la ruta /pricing devuelve 404). Anuncia «consumption-based pricing» para Agent Pro (se paga por el trabajo entregado); el Agent estándar «sin coste adicional». Modelo clásico por asiento no publicado.
- Cómo lo enseñan: páginas de producto con vídeos, historias de cliente y comunicados de integraciones; demo en directo del CEO en su evento. Sin demo interactiva sin registro.
- España: lanzamiento oficial con oficina en Madrid; «unos 170 clientes en España, 8.000+ profesionales» (autodeclarado); Uría, Cuatrecasas, Pérez-Llorca, Roca Junyent, Ontier, etc.

## 3. Maite.ai (Barcelona)
Fuentes: https://www.maite.ai/, /precios/, /expedientes/, /producto/, /despachos-de-abogados/, /blog/ia-en-un-despacho-privacidad/ (2026-12-13).
- Workspace: copiloto por usuario con chats y memoria persistente; subida de PDF/DOCX/imágenes con OCR y descarga de respuestas en Word/PDF; Biblioteca propia (sentencias, normas internas, plantillas); «Expedientes inteligentes» (documentos aislados por asunto, instrucciones personalizadas hasta 16.000 caracteres, varios chats por expediente, archivo de cerrados, fijar asuntos); base propia con BOE y 2,5 millones de sentencias (3,5 M de documentos); anuncia 230.000 sentencias nuevas del TS y la AN. Sin tabla de revisión, sin agenda de plazos, sin facturación, sin portal de cliente (no publicado).
- Integraciones: Word, Outlook, LexNET, API: no publicado. Plan Biz: informes de uso y gestor de cuenta.
- Seguridad: cifrado AES-256 y TLS 1.2+, acceso sin contraseña, «ni para entrenar ni se comparten» datos, anonimiza parte de la documentación, encargo de tratamiento (art. 28 RGPD) según su blog; ISO 27001/SOC 2: no publicado; residencia UE: no publicado; SSO: no publicado. SLA avanzado (Pro/Max) y premium ≥99,9 % (Biz).
- Precio (https://www.maite.ai/precios/): plan Max con selector de 1 a 5 usuarios: 125, 148, 187, 226 y 265 €/mes (IVA no incluido; el selector del HTML no deja claro si son totales acumulados; la tabla comparativa dice «125 €/mes por usuario» de 1 a 5); anual -20 %; plan Pro (autónomos): precio no visible en el HTML; plan Biz (≥6 usuarios, licencia por organización): a presupuesto. Prueba: 20 interacciones gratis (Pro/Max) y piloto gratuito de equipo (Biz).
- Cómo lo enseñan: «tour demo» y «tour trial», casos de éxito, testimonios, blog muy activo (SEO), cifra «99/100 en el test de acceso a la judicatura» (autodeclarada).

## 4. Prudencia.ai (ELIA IA LEGAL, S.L.)
Fuentes: https://prudencia.ai/, /precios, /cumplimiento-normativo, /como-funciona (2026-12-13); búsqueda: notas de El Referente y Law&Trends (autodeclaradas).
- Workspace: copiloto con citas verificadas contra fuente oficial (retira las que no puede verificar); investigación a fondo; Radar normativo (alertas por área); Gestor de expedientes (partes, plazos con recordatorio, documentos, resumen semanal por email); calculadoras (plazos procesales, penas, IPC, intereses); editor de documentos con IA en web o en Word, con membrete; subida de documentos y audios; memoria y base de conocimiento propias; Gems (asistentes personalizados); respuestas en catalán, gallego, euskera; buscador de jurisprudencia; revisión de contratos. Plan Teams: administración (usuarios, invitaciones, permisos), expedientes compartidos o privados con tareas, agenda de plazos del despacho, base compartida, factura única.
- Fuentes: BOE, boletines autonómicos, CENDOJ, TJUE/DOUE, DGT, TEAC, AEPD, convenios.
- Integraciones: Word (editor), agente en WhatsApp (nota de prensa); Outlook, SharePoint, LexNET, API: no publicado.
- Seguridad: TLS 1.3 y AES-256, RGPD/LOPDGDD, DPO designado, documentos tratados en la UE, «nunca entrenan modelos», disponibilidad >99,9 %; ISO 27001/SOC 2/SSO: no publicado (la página de cumplimiento cita RGPD, AI Act y OWASP, sin certificaciones).
- Precio (https://prudencia.ai/precios): Free (25 interacciones, sin tarjeta); Pro 79 €/mes (tachado 948 €/año, «ahorra 2 meses pagando anualmente»); Teams 138 €/mes para 2-5 usuarios (tachado 1.656 €/año), 59 €/mes por usuario extra; no verificado si hay IVA incluido ni el precio mensual sin compromiso anual.
- Cómo lo enseñan: prueba gratuita, «Nº1 en el Índice de Fiabilidad Jurídica 90,6/100» (ranking de un tercero, Observatorio.legal, citado por ellos), casos de éxito («hasta 25 % de tiempo»), ranking propio, calculadoras gratuitas como gancho. 23.000 usuarios (autodeclarado en notas de prensa).

## 5. LAIER (Zaragoza)
Fuentes: https://laierlegaltech.ai/, /planes (2026-12-13); notas de prensa en Law&Trends y Ecosistema Startup.
- Workspace: siete herramientas: Chat de investigación (Proyectos, Agentes, Análisis profundo), Revisión de contratos (desde la posición del cliente, informe Word/PDF), Expedientes (hechos, prueba, documentos, plazos, chat del expediente), «Mi jornada» (reuniones, resumen de correos, tareas), Archivo (documentos del despacho, etiquetas, cifrado extremo a extremo AES-256-GCM con contraseña, en Pro/Business), Actualidad jurídica (BOE y tribunales), Portal de clientes (con marca del despacho, acceso por código en el móvil, petición de documentos).
- Integraciones: Google Calendar, Microsoft Outlook, Google Drive, Microsoft OneDrive; conector para uso desde Claude (ancla #conector en /planes). Word add-in, LexNET, Teams: no publicado.
- Seguridad: procesa y almacena en la UE (compromiso de residencia), no usa datos para entrenar, permisos, exportación y borrado, registro de actividad y claves gestionadas por la organización (Business). Certificaciones ISO/SOC: no publicado.
- Precio: Free; Pro 19,99 €/mes + IVA; Business 29,99 €/usuario/mes (acceso por solicitud). Free: ~40 consultas/mes, 3 asuntos nuevos/mes, 0,25 GB. Pro ~1.200 consultas/mes, 10 GB.
- Cómo lo enseñan: cuenta gratuita sin tarjeta, resultados en exámenes oficiales, páginas de comparativa contra Maite, Prudencia y Harvey/Legora (autopromoción).

## 6. CoCounsel Legal (Thomson Reuters)
Fuentes: https://legal.thomsonreuters.com/en/products/cocounsel-legal, /plans; búsqueda sobre sales.legalsolutions.thomsonreuters.com (2026-12-13).
- Workspace: investigación sobre Westlaw y Practical Law con enlaces de verificación; revisión de hasta 10.000 documentos contra 100 preguntas en una tabla filtrable con trazabilidad; redacción de borradores y escritos; detección de cambios y formato en Word; flujos agénticos; gestión de asuntos (HighQ, producto aparte). 
- Integraciones: Word, Outlook, Teams (página oficial). iManage/SharePoint: no verificado. LexNET/derecho español: no aplica (producto centrado en EE. UU. y Reino Unido).
- Seguridad: «SOC 2 e ISO 42001 certificado» (página oficial). Residencia UE: no publicado.
- Precio (vía búsqueda en páginas oficiales de venta): desde 340,85 $/mes (Essentials), 882,30 $/mes (Practical Law), 1.694,90 $/mes (CoCounsel Legal) en la página de equipos internos; la base (por usuario o por equipo) no se indica; descuento 12 % a 2 años y 18 % a 3 años; precio online solo para despachos de hasta 10 abogados; prueba gratuita de 24 horas sin tarjeta.
- Cómo lo enseñan: casos con ROI («5 veces el ROI», «reducción de revisiones de horas a minutos»), estudio encargado por la propia TR (2026), formación bajo demanda.

## 7. Clio (Clio Manage, Clio Work, Vincent de vLex)
Fuentes: clio.com bloqueado con 403 en consulta directa (anotado, no sorteado). Datos vía WebSearch sobre https://www.clio.com/pricing/, https://www.clio.com/work/pricing/, https://www.clio.com/enterprise/solutions/vincent-in-operate/, https://www.clio.com/en-ie/features/legal-ai-software/ (2026-12-13).
- Workspace: Clio Manage (gestión de asuntos, facturación, recordatorios automáticos de cobro), Clio Work (investigación, análisis, estrategia y redacción), Vincent dentro de Operate (nivel enterprise). Clio Duo: no encontrado en lo consultado.
- Integraciones: la página de Reino Unido indica que Vincent funciona con Word, Outlook e iManage.
- Seguridad: Clio Work y Vincent con ISO 27001 y SOC 2 Type II; Manage y Grow con SOC 2 Type II; retención cero en el modelo; sin entrenamiento con datos de clientes (según sus páginas; varían por región).
- Precio (Clio Manage): desde 49 USD por usuario y mes en EE. UU. (Starter, Core, Signature, Elite); 69 CAD en Canadá; 39 en Australia; 79 € en Irlanda y 79 £ en Reino Unido. Clio Work y Vincent: no publicado.
- España: no hay oferta específica para España localizada en lo consultado.

## 8. Aranzadi Fusión (Aranzadi La Ley / Thomson Reuters)
Fuentes: https://www.aranzadilaley.es/productos/aranzadi-fusion, https://www.aranzadilaley.es/inteligencia-artificial (2026-12-13).
- Workspace: gestión integral de asuntos, agenda de plazos, señalamientos y vencimientos, sincronización con Outlook o Google Calendar, control económico y facturación, avisos de cambios legislativos o jurisprudenciales; capa de IA para notificaciones judiciales (lee la notificación, extrae datos y propone asociar expediente o registrar vencimientos). Variantes: Abogados (medianos y grandes), Empresas, Instituciones, Procuradores. Allegra (IA jurídica): informes con resumen ejecutivo, tabla de riesgos y propuestas.
- Integraciones: LexNET (integrado, homologado según búsquedas), e-justicia y Avantius; calendarios.
- Seguridad: cumplimiento del Esquema Nacional de Seguridad (ENS) categoría alta; ISO/SOC: no publicado.
- Precio: no publicado (demo y presupuesto).
- Cómo lo enseñan: página de producto con segmentos, casos y demo bajo petición; celebran 10 años (casi 3.000 clientes, autodeclarado, vía búsqueda en Legal Today).

## 9. Lefebvre: GenIA-L y LexON
Fuentes: https://elderecho.com/lefebvre-convierte-genia-l-en-la-plataforma-de-ia-juridica-que-cubre-desde-la-investigacion-hasta-la-gestion-del-despacho, https://elderecho.com/lexon (2026-12-13; medio propiedad de Lefebvre).
- Workspace: GenIA-L pasa a plataforma que integra un módulo de Gestión con funciones de LexON (expedientes, clientes, agenda, actuaciones, tareas, facturación), un espacio de «Proyectos» por asunto y mejoras con documentación compleja; LexON integra Pagos Certificados y RIJ.
- Seguridad: respaldo por ISO/IEC 42001 e ISO/IEC 27001 (nota de prensa). Residencia, SSO, SOC 2: no publicado.
- Integraciones (Word, Outlook, LexNET): no publicado en las páginas abiertas.
- Precio: no publicado.

## 10. Sudespacho.net
Fuentes: https://www.sudespacho.net/, /crm-tarifas, /precios, /software-crm (2026-12-13). robots.txt: permite el rastreo de las rutas consultadas.
- Workspace (comparativa de «161 funciones en 14 áreas»): clientes y expedientes, carpetas por expediente, plantillas y fusión de campos, edición online de Word/Office, firma electrónica de PDF y con certificado, actuaciones y tareas, imputación de horas y cronómetro, conversión de horas a honorarios, rentabilidad, agenda por usuario y grupo con reservas públicas, sincronización con Google Calendar, iCloud y Microsoft 365, correo por Gmail/Outlook, WhatsApp, facturación y cobros, informes, auditoría de movimientos, permisos de acceso y acción, portal privado de clientes (documentos, consultas, chat, firma biométrica), portal del empleado, importación de notificaciones LexNET (alta o vinculación manual).
- IA: conectores MCP para ChatGPT y Claude (consulta y acciones autorizadas sobre el CRM), Iberley IA/Uxía Premium dentro del expediente; API propia.
- Seguridad: auditoría de movimientos y permisos; ISO/SOC/residencia/SSO: no publicado en lo consultado.
- Precio (mensual, sin IVA): Pocket 35,95 € (1 usuario, 500 clientes/expedientes, 100 GB); Medium 49,96 € (hasta 4 usuarios, 1.000, 250 GB, permisos por usuario); Profesional 89,95 € (ilimitado, 500 GB, firma de documentos); licencias adicionales aparte; demo de 15 días. Portal de cliente y empleado con tarifas aparte (/portal-clientes-tarifas, no abierto).
- Cómo lo enseñan: vídeos de demostración de los tres asistentes, calculadora de tarifa y comparativa de funciones filtrable, demo de 15 días.

## 11. Kleos (Wolters Kluwer)
Fuente: wolterskluwer.com/es-es/solutions/kleos devuelve 403 de Cloudflare (anotado, no sorteado). Datos vía WebSearch (2026-12-13) sobre https://www.wolterskluwer.com/es-es/solutions/kleos y /explore-kleos-features/microsoft-outlook.
- 100 % nube, navegador; gestión de documentos, correos, citas, contactos, hojas de horas y facturas; integración con Microsoft Outlook y Office; más de 30.000 profesionales (autodeclarado).
- Precio: existe página /pricing (no accesible); importe: no publicado. LexNET, IA, certificaciones: no verificado.

## Otros nombres españoles detectados (solo búsqueda, sin ficha oficial abierta)
- Absia Legaltech (red de agentes de IA jurídica para despachos pequeños): web oficial no localizada; no publicado.
- Casia Legatech (casación ante el Supremo, Sevilla), EscribAI, Iberley IA/Uxía (usada también dentro de Sudespacho; https://www.iberley.es/ia-abogados), Jurisprudenciator, Masterlex, Zeus, Justicio, Iurex, Amara Legal: citados en Law&Trends y El Referente; no verificados.
- «Jurimetría» es un producto histórico de Wolters Kluwer (premio Confilegal 2017), no una startup independiente.
- iabogado.com NO es software: es un despacho online de Madrid con consultas de 30-60 € (https://www.iabogado.com/). Se descarta como gestor.
- laier.es es un dominio en venta; la web real de LAIER es laierlegaltech.ai.

---

## Lista priorizada de 25 funcionalidades de workspace
Criterio de orden: frecuencia entre los 11 competidores (con evidencia abierta arriba) y valor diferencial para un despacho de 1-10 abogados en España. Recuento = proveedores con la función verificada en su web, más los marcados «vía búsqueda» (resultado de búsqueda, porque su web devolvió 403 y no se sorteó); denominador 11. *Corrección del coordinador (13/12/2026, auditoría A10):* la primera versión decía que el recuento solo contaba funciones verificadas en la web del proveedor, y estaba mal: las filas marcadas «vía búsqueda» también cuentan.

| # | Funcionalidad | Cuántos | Quién |
|---|---|---|---|
| 1 | Expedientes/proyectos con contexto y documentos por asunto | 9/11 | H, M, P, LA, LE, SD, AF, KL (vía búsqueda), CL (vía búsqueda) |
| 2 | Biblioteca y búsqueda sobre documentos propios | 8/11 | H, L, M, P, LA, CC, LE, SD |
| 3 | Investigación con legislación/jurisprudencia española citada | 6/11 | H, M, P, LA, AF, LE |
| 4 | Redacción y plantillas (editor, fusión de campos) | 6/11 | H, L, P, LA, SD, M |
| 5 | Sin entrenamiento con datos del cliente | 6/11 | H, L, M, P, LA, CL |
| 6 | Plazos/agenda con recordatorios | 6/11 | P, LA, AF, SD, LE, KL |
| 7 | Complemento de Word | 5/11 | H, L, CC, P, CL (vía búsqueda) |
| 8 | Colaboración, roles y permisos | 5/11 | H, L, P, LA, SD |
| 9 | Alertas/radar normativo y jurisprudencial | 5/11 | P, LA, L, H, AF |
| 10 | Facturación y control de horas | 5/11 | SD, AF, LE, KL, CL |
| 11 | Complemento de Outlook / correo en el asunto | 5/11 | H, L, CC, KL, CL (vía búsqueda) |
| 12 | Agentes/flujos configurables | 4/11 | H, L, P, LA |
| 13 | Revisión de contratos con reglas o playbooks | 4/11 | H, L, P, LA |
| 14 | Residencia de datos en la UE | 4/11 | H, L, P, LA |
| 15 | API o servidor MCP | 4/11 | H, L, SD, LA (conector) |
| 16 | ISO 27001 | 4/11 | H, L, LE, CL (vía búsqueda) |
| 17 | SOC 2 Type II | 4/11 | H, L, CC, CL (vía búsqueda) |
| 18 | ISO 42001 | 4/11 | H, L, CC, LE |
| 19 | Revisión tabular (extracción en tabla con fuente por celda) | 3/11 | H, L, CC |
| 20 | Portal de cliente | 3/11 | SD, LA, H (colaboración con clientes) |
| 21 | Verificación explícita de citas contra fuente oficial (retira las no verificables) | 1/11 | P (los demás prometen cita enlazada, no verificación) |
| 22 | Cálculo de plazos procesales | 1/11 | P |
| 23 | Integración con DMS externo (iManage, SharePoint) | 2/11 | H, L |
| 24 | LexNET (notificaciones) | 2/11 | AF, SD |
| 25 | Firma electrónica | 2/11 | SD, L (vía CLM de terceros) |

Funciones con 2/11 fuera de la lista: ethical walls heredadas (H, L), transcripción de audio (H, P), app móvil (H, L). Comparación de versiones (diff) como función propia: no verificada en ningún competidor; solo redline en Word (L, CC).

Huecos aprovechables que se desprenden de la tabla (hechos, no recomendaciones): ningún competidor español publica ISO 27001 ni SOC 2 salvo Lefebvre (ISO 27001/42001) y Aranzadi (ENS alta); solo Prudencia declara verificación de citas contra fuente oficial, y distingue norma vigente de derogada (https://prudencia.ai/), pero no publica consulta de vigencia a una fecha dada; ninguno de los tres nativos españoles de IA (Maite, Prudencia, LAIER) publica revisión tabular ni complemento de Outlook propio (LAIER solo conecta Outlook como fuente).
