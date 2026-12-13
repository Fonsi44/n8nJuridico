# Competencia incumbente en IA jurídica española (consulta: 2026-12-13)

Método: páginas oficiales descargadas con curl; robots.txt leído (HTTP 200) en vlex.es, lefebvre.es, aranzadilaley.es, prime.tirant.com, karnovgroup.com, iberley.es y clio.com, sin Disallow sobre las rutas consultadas; el de wolterskluwer.com devolvió 403 (no verificado) y WebSearch. Estados: «publicado» / «no descrito en las páginas leídas» / «no verificado (403)». Páginas que devolvieron 403 y NO se sortearon: vlex.es/pricing, vlex.es/security, vlex.com/pricing, vlex.es/news/clio-firma-..., vlex.es/coverage, vlex.es/small-law-firms, clio.com/about/press/*, iberley.es (todas las rutas), wolterskluwer.com/es-es. Nota: WebFetch estaba bloqueado por un hook del repo y Firecrawl apagado (el encargo pedía no usarlo), por lo que se usó curl + WebSearch. Donde el dato viene solo de un resumen de WebSearch (no de la página abierta) se marca [R] = resumen de buscador, verificar.

Estado de las semillas: vLex existe (ahora «vLex part of Clio»; Vincent AI); Lefebvre existe (GenIA-L); Aranzadi LA LEY existe (grupo Karnov; asistente Allegra; K+ lanzado en feb-2025 según prensa [R]; no he verificado si Allegra lo sustituye); Tirant Prime existe (IA = Sofía, no «Tirant IA»); Iberley existe (IA = Uxía / «Iberley IA»); Wolters Kluwer España: NO ofrece ya bases de información jurídica propias en España (su negocio jurídico-informativo pasó a Karnov en 2022 [R]); sigue presente con software (Kleos, Legisway, Kmaleon) [R].

## 1. vLex (part of Clio) – Vincent AI

| Eje | Dato | Fuente |
|---|---|---|
| Propiedad | Clio anunció la compra el 30-jun-2025 por 1.000 M USD; cierre anunciado en nov-2025 junto a ronda Series G de 500 M USD [R] | [S1][S2] |
| IA | Vincent: consulta jurídica en lenguaje natural con «citas completas» y enlaces a fuentes originales; comparación de jurisdicciones; análisis de demandas, escritos de parte y vistas (transcripción de grabaciones); revisión de contratos con cláusulas y redlines; comparación de versiones de documentos; tablas exportables. Afirma «3,67x más fiable» y «38 % de productividad» (cifras propias, sin metodología vista) | [S3] |
| Vigencia | No se describe en las páginas leídas (no descrita en las páginas leídas; no es lo mismo que «no la tienen») | [S3] |
| Idiomas/jurisdicciones | Selector web con 9 variantes (inglés, español/LatAm, portugués; no son idiomas del producto); base «global»; plan España incluye legislación y jurisprudencia de España, UE e internacional; «más de 20 millones de documentos» | [S3][S4] |
| Workspace | vLex Cloud (almacenamiento de documentos, página de planes); Clio Work («workspace que combina datos del asunto con la biblioteca de vLex») según prensa [R]; webinar oficial «Clio Work en acción» (24-nov-2026) en vlex.es; páginas de producto Clio Work/Manage: no abiertas | [S4][S2] |
| Integraciones | Word/Outlook/Teams/LexNET/API: no descrito en las páginas leídas; «vLex Labs» ofrece integraciones a medida | [S3] |
| Seguridad | SOC 2 (certificación declarada), «cumplimiento de la norma ISO 27001» (no dice certificación), «acuerdos de no retención de datos con proveedores de modelos»; monitorización continua. Residencia UE, ENS, SSO: no descritos en la página leída; /security: no verificado (403) | [S3] |
| Precios | vLex Plus+Prácticos 2.116 €/año; Premium 1.992 €/año; Premium Prácticos 3.500 €/año; vLex Full Tech AI (incluye Vincent completo) 6.780 €/año. Sin IVA indicado. Prueba gratuita y demo: sí (botones) | [S4] |
| Web pública | Demo, prueba gratuita, vLex TV (vídeo), webinars (Clio Work, 24-nov-2026), informes «Legal Insights España 2026», casos de grandes firmas, cobertura, tutoriales | [S3][S4] |
| Puntos débiles | Es el único incumbente con precios publicados; unidad (usuario/licencia) no consta y la página de precios completa (/pricing) dio 403; cada plan remite a «Solicita información». Quejas públicas verificables: no encontradas | [S4] |

## 2. Lefebvre – GenIA-L (plataforma)

| Eje | Dato | Fuente |
|---|---|---|
| Producto | GenIA-L se anunció (04-11-2026) como «plataforma de IA jurídica» de investigación a gestión del despacho: Chat con subida de documentos (hasta 10 por consulta), «Proyectos» por asunto, agentes especializados (la web habla de «agentes»; los nombres Buscador, Juris, Docs+, Deep vienen de resúmenes de prensa [R]) | [S5][S6][S7] |
| Citas/vigencia | Cita siempre fuentes con enlace al documento original (artículo, sentencia, página del Memento); muestra el literal del artículo en versión consolidada vigente; indica vigencia (vigente/modificada/derogada/en recurso) de lo citado en documentos subidos; indicador rojo si derogada; solo usa su biblioteca, no internet; actualización diaria por editores | [S7] |
| Jurisdicciones | Legislación estatal y autonómica, jurisprudencia de todos los tribunales, doctrina administrativa; especialidades territoriales en la respuesta | [S7] |
| Workspace | Módulo Gestión con funciones de LexON: expedientes con ficha y campos personalizables, historial, permisos por expediente, agenda compartida con plazos procesales y alertas, tareas, tiempos, facturación (VeriFactu/TicketBAI), CRM, informes de rentabilidad, gestión documental | [S6][S8] |
| Alertas | Alertas de plazos procesales configurables (sí). Alertas de cambios normativos: no descritas en las páginas leídas | [S8] |
| Integraciones | **LexNET: integración nativa en Gestión** (notificaciones asociadas al expediente, plazos vinculados), VeriFactu, TicketBAI; migración asistida desde otro software; Word/Outlook/API: no descrito en las páginas leídas | [S8] |
| Seguridad | ISO 42001, ISO 27001, ISO 9001, ENS, RGPD (PDFs de certificado enlazados); datos personales tratados solo en la UE; no se entrena con datos del cliente; documentos subidos tratados de forma efímera. SOC 2, SSO, cifrado: no publicado | [S8][S7] |
| Precios | No publicado en las páginas leídas (demo personalizada, «Pruébalo ya»; calculadora de impacto/ROI) | [S9] |
| Web pública | Demo guiada interactiva, casos reales, calculadora de impacto, blog (incl. comparativa «10 IAs jurídicas 2026»), FAQ extensa, whitepaper de seguridad en PDF | [S9][S7] |
| Puntos débiles | Afirma «vigencia garantizada» e «imposibilidad de citar leyes derogadas» (promesa absoluta no demostrada con un benchmark público); precio opaco. Quejas públicas: no encontradas | [S7] |

## 3. Aranzadi LA LEY (Karnov Group) – Allegra / Allegra Flow (antes K+)

| Eje | Dato | Fuente |
|---|---|---|
| Propiedad | Karnov Group compró los negocios jurídico-informativos de Thomson Reuters España (Aranzadi) y de Wolters Kluwer España/Portugal/Francia (LA LEY); cierre 30-nov-2022; ~160 M EUR [R] | [S10] |
| Producto | Allegra («la IA jurídica que no alucina», eslogan propio): investigar, analizar y redactar en un único espacio; sube sentencias/contratos/escritos; revisión de contratos y cláusulas, control de plantillas; Allegra Flow: genera por fases investigación + demandas/contratos desde un solo prompt. Azure OpenAI citado en su web; K+ (feb-2025) según prensa [R]; relación K+/Allegra no verificada | [S11][S12] |
| Citas/vigencia | «Trazable», muestra el camino seguido hasta la respuesta; vigencia/versiones de normas: no descritas en la página leída | [S11] |
| Workspace | Aranzadi Fusión (software de gestión de despachos: solo aparece como entrada de menú; sin detalle leído), «gestor de expedientes» mencionado en un testimonio; IA en gestión de plantillas y expedientes y DocAnalyzer (texto de la propia web); calculadoras de plazos e intereses y calendarios de inhábiles en la web de noticias | [S11][S12] |
| Integraciones | Azure OpenAI (Microsoft); Word/Outlook/LexNET/API: no descrito en la página leída | [S11] |
| Seguridad | «Entorno 100 % securizado», cifrado de extremo a extremo, consultas no usadas para entrenar, human in the loop, alineación con Reglamento UE de IA. ISO 27001/ENS/SOC 2/residencia UE: no publicado en la página leída | [S11] |
| Precios | No publicado en la página leída (solicitar demo) | [S11] |
| Web pública | Demo bajo solicitud, testimonios de despachos con nombre, guías de IA (GuIA), «Club de los Miércoles» (evento) | [S11][S12] |
| Puntos débiles | El eslogan «no alucina» es una promesa fuerte; sin precio ni prueba gratuita visible. Quejas públicas: no encontradas | [S11] |

## 4. Tirant lo Blanch – Tirant PRIME / Sofía (Grupo Tirant)

| Eje | Dato | Fuente |
|---|---|---|
| Producto | Sofía (IA generativa de Tirant PRIME; v4.0 anunciada nov-2026 [R]): investigación, análisis de documentos propios, redacción, **verificación de citas** de legislación y jurisprudencia, argumentación con posiciones contrarias, traducción jurídica, anonimización, transcripción de audio, tablas | [S13][S14] |
| Citas/vigencia | «Fuentes actualizadas y verificables»; las inserciones en Word llevan su cita; vigencia por versiones: no descrito | [S14] |
| Workspace | Gestión de despachos (expedientes, clientes, agenda sincronizada, facturación con VERI*FACTU, documental, cuadro de mando, firma digital, permisos); más de 30 soluciones (calculadoras, cómputo de plazos, convenios colectivos, formularios, analytics jurisprudencial) | [S13][S15] |
| Integraciones | **Complemento de Microsoft Word** para Sofía; **conexión con LexNET** y correo desde la gestión; Outlook/Teams/Google/API: no publicado | [S14][S15] |
| Seguridad | ISO/IEC 27001 e ISO 9001, entorno cerrado en servidores propios, conversaciones no usadas para entrenar; cifrado y copias programadas, control de accesos en gestión. ENS/SOC 2/SSO: no publicado | [S14][S15] |
| Precios | Planes de Gestión de despachos publicados sin cifra: «Cloud» (30 GB, usuarios ilimitados, 10 firmas Validated ID) y «Premium» (facturación VERI*FACTU, permisos por usuario/cliente, correo a expediente, carpetas, Sof-IA, compatible con la base Tirant Prime); precio: no publicado; plan a medida con asesor. Planes de Sofía/PRIME: no publicados. Clave de prueba y demo bajo solicitud | [S13][S15b] |
| Idiomas/jurisdicciones | Traducción jurídica a varios idiomas; web en castellano y catalán; versiones PRIME para México, Colombia, Chile, Costa Rica, El Salvador, Ecuador, Perú | [S13][S14] |
| Web pública | Clave de prueba de PRIME, demo, boletines y dosieres, estudio propio «la IA en el trabajo jurídico» (760 encuestas, 2026: casi 8 de cada 10 profesionales ya usan IA) | [S13] |
| Puntos débiles | Planes sin precio. Quejas públicas: no encontradas | – |

## 5. Iberley – Iberley IA (Uxía) y Copilot

(iberley.es devolvió 403 a curl en todas las rutas: TODO lo siguiente es «no verificado (403)» y procede de resúmenes de WebSearch [R]; verificar a mano.)

| Eje | Dato |
|---|---|
| Producto | Uxía/Iberley IA: redactar, analizar documentos (hasta 10 por consulta según plan), fundamentar con su base jurídica; usa modelos de OpenAI; Copilot (ChatGPT dentro de Iberley sobre el documento consultado) solo en plan «Jurídico + IA». La propia web advierte de que puede cometer errores |
| Precios | Todas las suscripciones incluyen IA (básica o avanzada); cifra exacta de planes: no verificada (403). Demo/prueba gratuita 7 días sin tarjeta |
| Seguridad | Según resumen: «tus datos no entrenan la IA»; certificaciones/residencia: no verificado (403) |
| Workspace/integraciones/idiomas/jurisdicciones | no verificado (403) |
| Condiciones | Las condiciones generales dicen que Iberley adelanta pagos al proveedor de IA y no devuelve importes [R] |
Fuentes (resultados de búsqueda, no abiertas): [S17].

## 6. Wolters Kluwer España

- Su negocio de información jurídica (LA LEY) pasó a Karnov en 2022 [S10]. Sigue con software: Kleos (despachos, «Kleos Expert AI»), Legisway Advisor (contratos), Kmaleon (expedientes) [R: títulos de resultados de búsqueda]. wolterskluwer.com y su robots.txt devolvieron 403: precios, seguridad e integraciones: no verificado (403). Para un chat jurídico con BOE no es competidor directo; sí para workspace.

## Comparativa resumida

| | vLex | Lefebvre | Aranzadi | Tirant | Iberley |
|---|---|---|---|---|---|
| Cita a fuente | sí | sí, a literal | «trazable» | sí + verifica citas | no verificado (403) |
| Vigencia visible | no descrita | sí (4 estados sobre documentos subidos; literal consolidado vigente); versión a fecha pasada: no descrita | no descrita | no descrita | no verificado (403) |
| Word | no descrito | no descrito | no descrito | sí | no verificado (403) |
| LexNET | no descrito | sí (gestión, nativa) | no descrito | sí (gestión) | no verificado (403) |
| Gestión expedientes | Clio (aparte, no abierto) | sí (LexON) | Fusión (sin detalle) | sí | no verificado (403) |
| ISO 27001 | «cumplimiento» | sí (+42001, 9001) | no descrito | sí (+9001) | no verificado (403) |
| ENS | no descrito | sí | no descrito | no descrito | no verificado (403) |
| SOC 2 | sí | no descrito | no descrito | no descrito | no verificado (403) |
| Precio publicado | sí (1.992–6.780 €/año) | no | no | planes sin cifra | no verificado (403) |
| Prueba gratuita | sí (botón) | «Pruébalo ya»/demo | demo | clave de prueba | 7 días [R] |

## Fuentes (todas consultadas el 2026-12-13)

- [S1] https://vlex.es/news/clio-firma-acuerdo-para-adquirir-vlex (403 a curl; solo título/resumen en WebSearch)
- [S2] https://www.canadianlawyermag.com/resources/legal-technology/clio-completes-us1-billion-acquisition-of-vlex-closes-us500-million-funding-round-at-us5-billion-valuation/393346 y https://www.clio.com/about/press/clio-completes-landmark-1b-vlex-acquisition-series-g-5b-valuation/ (resultados de búsqueda; clio.com 403)
- [S3] https://vlex.es/vincent-ai (abierta)
- [S4] https://vlex.es/es-plans (abierta; precios)
- [S5] https://elderecho.com/lefebvre-convierte-genia-l-en-la-plataforma-de-ia-juridica-que-cubre-desde-la-investigacion-hasta-la-gestion-del-despacho (nota de prensa de Lefebvre, 04-11-2026, abierta)
- [S6] https://lefebvre.es/genia-l/ (abierta)
- [S7] https://lefebvre.es/genia-l/faqs/ (abierta)
- [S8] https://lefebvre.es/genia-l/seguridad/ y https://lefebvre.es/genia-l/gestion-de-despachos/ (abiertas)
- [S9] https://lefebvre.es/genia-l/ (CTA y menú)
- [S10] https://www.legaltoday.com/actualidad-juridica/noticias-de-derecho/karnov-group-asume-la-propiedad-de-los-negocios-de-informacion-juridica-de-thomson-reuters-en-espana-y-de-wolters-kluwer-en-espana-portugal-y-francia-2022-11-30 (resultado de búsqueda)
- [S11] https://www.aranzadilaley.es/inteligencia-artificial (abierta)
- [S12] https://www.aranzadilaley.es/ (abierta); https://www.legaltoday.com/actualidad-juridica/noticias-de-derecho/nace-k-el-asistente-legal-conversacional-de-aranzadi-la-ley-basado-en-inteligencia-artificial-2025-02-11/ (K+, búsqueda)
- [S13] https://prime.tirant.com/es/ (abierta)
- [S14] https://prime.tirant.com/es/soluciones/sofia/ (abierta)
- [S15] https://prime.tirant.com/es/soluciones/gestion-de-despachos/ (abierta)
- [S15b] https://prime.tirant.com/es/soluciones/gestion-de-despachos/planes/ (abierta)
- [S16] https://prime.tirant.com/es/precios/ (404)
- [S17] https://www.iberley.es/suscripcion-iberley , /iberley-ia , /demo-iberley-ia-7-dias , /condiciones-generales-iberley (todas 403 a curl; datos de resúmenes de WebSearch)
- Wolters Kluwer: https://www.wolterskluwer.com/es-es (403; resultados de búsqueda)
