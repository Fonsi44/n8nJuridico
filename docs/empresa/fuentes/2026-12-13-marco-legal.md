# Marco legal para lanzar en España un SaaS de IA jurídica para abogados

Fecha de consulta: 2026-12-13. Método: se abrió el texto oficial (BOE, EUR-Lex, sede AEAT, EUIPO, OEPM, Comisión) con `curl` y se extrajeron los artículos citados. Se respetaron robots.txt (EUR-Lex pide Crawl-delay 10 s; se hicieron pocas peticiones). Estado de cada fila: **CONFIRMADO** = leído en la fuente oficial en esta sesión; **PARCIAL** = norma abierta pero un extremo no; **SIN CONFIRMAR** = solo fuentes secundarias o nada. Esto es investigación, no asesoramiento jurídico: antes de lanzar, que lo revise un jurista colegiado.

Bloqueo anotado: `abogacia.es` (PDF de la Circular 3/2026 y noticia) devuelve un desafío anti-bot (Incapsula); no se ha sorteado. Por eso la Circular 3/2026 queda SIN CONFIRMAR en fuente primaria.

Hechos que cambian el calendario respecto a lo que se suele leer (todos CONFIRMADOS en BOE/EUR-Lex):
- Verifactu ya NO es 1-1-2027 / 1-7-2027: el RDL 43/2026 lo remite a 24 meses desde la Orden HAC/1028/2026 (6-10-2028).
- AI Act: el Reglamento (UE) 2026/1744 («Digital Omnibus on AI») retrasa alto riesgo Anexo III al 2-12-2027.
- Factura electrónica B2B ya tiene reglamento (RD 238/2026) y orden (HAC/1028/2026): plazos 6-10-2027 (>8 M€) y 6-10-2028 (resto).

---

## 1. Reglamento de IA

### 1.1 Calendario (CONFIRMADO)
- Reglamento (UE) 2024/1689, CELEX 32024R1689. URL: https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024R1689
- Reglamento (UE) 2026/1744 («Digital Omnibus on AI»), CELEX 32026R1744, de 8-7-2026; entra en vigor a los 3 días de su publicación (art. 4 del propio reglamento); publicado en el DOUE el 24-7-2026 según el EP Legislative Train (fuente institucional; la fecha de DOUE no se leyó en EUR-Lex). URLs: https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32026R1744 y https://www.europarl.europa.eu/legislative-train/package-digital-package/file-digital-omnibus-on-ai
- Nuevo art. 113: capítulo III secciones 1-3 (requisitos de alto riesgo) se aplican desde **2-12-2027** para Anexo III (art. 6.2) y **2-8-2028** para Anexo I. Aplicación general sigue siendo 2-8-2026 (ya pasada). Art. 5.1 b bis/b ter (nuevas prohibiciones): 2-12-2026 (ya pasada).
- Art. 50(2) (marcado de contenido sintético): sistemas ya en el mercado antes del 2-8-2026 deben cumplir a más tardar el **2-12-2026** (ya pasada a fecha de hoy). Un sistema nuevo lanzado ahora debe cumplir desde el primer día.

### 1.2 Clasificación como alto riesgo (CONFIRMADO texto; la conclusión es interpretación)
- Anexo III punto 8.a: «sistemas de IA destinados a ser utilizados por una autoridad judicial, o en su nombre, para ayudar a una autoridad judicial en la investigación e interpretación de hechos y de la ley… o a ser utilizados de forma similar en una resolución alternativa de litigios».
- Un asistente para **abogados** (parte, no autoridad judicial, ni en su nombre) no encaja en 8.a por su literal. Salvedades: (a) si se ofrece a juzgados/administraciones o a órganos de ADR/arbitraje, sí encaja; (b) la web debe decir en sus condiciones y en el diseño del producto que no es para uso judicial/ADR decisorio; (c) el art. 6.3 permite a un proveedor que cree que su sistema del Anexo III no es de alto riesgo documentarlo y registrarse (el registro simplificado se restableció por el Omnibus). Conclusión de trabajo: **no alto riesgo** si se mantiene fuera de uso judicial; documentar la evaluación. El juicio final es jurídico (SIN CONFIRMAR por autoridad: no hay guía de la AESIA ni de la Comisión leída).

### 1.3 Obligaciones concretas
| Obligación | Norma y artículo | Fecha | Qué hacer antes de lanzar |
|---|---|---|---|
| Transparencia: informar de que se interactúa con una IA | RIA art. 50(1) (proveedor); texto leído | Aplicable desde 2-8-2026 | Aviso visible en el chat («asistente de IA, no abogado»), salvo que sea evidente. |
| Marcado de salida generada como sintética, legible por máquina | RIA art. 50(2) tal como lo deja 2026/1744 | 2-12-2026 para sistemas previos al 2-8-2026; ya exigible para nuevos | Marcar el texto generado (metadatos/etiqueta). Si el producto usa un modelo de tercero, pedir al proveedor del modelo cómo lo cumple. Alcance exacto para texto jurídico en workspace: SIN CONFIRMAR (las directrices de la Comisión del art. 50 no se han leído; el considerando 37 del Omnibus habla de directrices a más tardar 1-8-2027 para otro punto). |
| Alfabetización en IA | RIA art. 4 nuevo (2026/1744 art. 1.5): «adoptarán medidas para apoyar la promoción de la alfabetización» del personal; ya no obligación estricta de «garantizar» | Vigente | Plan de formación interno mínimo y guía de uso para el despacho cliente. Registrar. |
| Proveedor vs. responsable del despliegue | RIA art. 3 (definiciones) | — | Tú eres **proveedor** del sistema (lo desarrollas y comercializas con tu nombre) aunque uses un modelo GPAI de tercero; el despacho es **responsable del despliegue**. Contratos deben repartir roles. Art. 25 (cadena de valor) si cambias finalidad de un tercero. |
| Prácticas prohibidas | RIA art. 5 | 2-2-2025 | Revisión de que el producto no incurre en ninguna. |
| Ley nacional de IA (AESIA, sanciones) | Proyecto de Ley Orgánica para el buen uso y gobernanza de la IA | Remitido al Congreso (Consejo de Ministros 26-5-2026 según nota de digital.gob.es hallada en búsqueda) | SIN CONFIRMAR estado actual en BOCG y régimen sancionador final. Vigilar. |

---

## 2. RGPD y LOPDGDD (CONFIRMADO textos; BOE-A-2018-16673 y CELEX 32016R0679)

- RGPD: https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679. LOPDGDD (LO 3/2018, BOE-A-2018-16673): https://www.boe.es/eli/es/lo/2018/12/05/3/con

| Obligación | Norma y artículo | Qué hacer antes de lanzar |
|---|---|---|
| El despacho es responsable; tú, encargado del tratamiento de los datos de sus clientes | RGPD art. 28; LOPDGDD art. 33 | Contrato de encargado (art. 28.3) en las condiciones: objeto, instrucciones documentadas, confidencialidad, medidas art. 32, subencargados con autorización previa por escrito (art. 28.2), asistencia en derechos, borrado/devolución, auditorías. Lista pública de subencargados. Ojo LOPDGDD 33.2: si decides fines y medios por tu cuenta pasas a responsable. |
| Subencargados: proveedores de modelos | RGPD art. 28.2 y 28.4 | Cadena de contratos equivalente; cláusula de **no reutilización/entrenamiento** con datos del cliente (recomendación de la AEPD, resumen IAG de enero 2026: «cláusulas de no reutilización de datos y de cumplimiento RGPD, RIA y ENS»). URL: https://www.aepd.es/guias/sumario-recomendaciones-iag-aepd.pdf |
| Transferencias internacionales a proveedores de EE. UU. | RGPD arts. 44-46; Decisión de Ejecución (UE) 2023/1795 (Marco de Privacidad UE-EE. UU.) | La decisión sigue vigente: el Tribunal General la mantuvo el 3-9-2025 (T-553/23, Latombe); recurso de casación C-703/25 P pendiente (consta auto de 4-6-2026 admitiendo a Microsoft como interviniente; no se ha encontrado sentencia). Exigir al proveedor certificación DPF **o** CCT + evaluación de transferencia; preferir región UE sin transferencia. Plan B documentado si cae la decisión. Estado a hoy del recurso: PARCIAL (solo fuentes secundarias de 2026). URL EUR-Lex del anuncio del recurso: https://eur-lex.europa.eu/eli/C/2025/6610/oj |
| EIPD | RGPD art. 35 (el responsable la hace; tú das asistencia art. 28.3.f) | Preparar una EIPD modelo del producto (uso de IA con datos de expedientes, potencialmente categorías especiales y datos penales) para entregar al despacho. Lista de tratamientos que exigen EIPD de la AEPD: no se ha abierto en esta sesión (SIN CONFIRMAR). Guía IA agéntica y resumen IAG de la AEPD (ene-feb 2026) pedían actualizar la EIPD ante cambios significativos. |
| Registro de actividades | RGPD art. 30.2 (encargado); LOPDGDD art. 31 | Llevar tu registro como encargado (categorías de tratamientos por cliente, transferencias, medidas). La excepción de art. 30.5 (<250 empleados) no ampara tratamientos no ocasionales ni de categorías especiales: asumir que aplica el registro. |
| Delegado de protección de datos | RGPD art. 37.1; LOPDGDD art. 34 | Evaluar con jurista si hay tratamiento a gran escala de categorías especiales/penales (art. 37.1.c). Si no obligatorio, nombrar un punto de contacto igualmente. Hay que decidirlo y documentarlo antes de abrir. |
| Brechas | RGPD art. 33 | Responsable notifica a la AEPD en 72 h; **el encargado debe notificar al responsable sin dilación indebida** (art. 33.2). Plan de respuesta, contacto 24/7 y plazo contractual corto (p. ej. 24 h al despacho). |
| Seguridad | RGPD art. 32 | Cifrado en tránsito y reposo, aislamiento por despacho, logs, backups; evidencias para auditoría. Ver ENS/ISO 27001 en bloque 7. |
| Información/base legal propia | RGPD arts. 13-14 | Política de privacidad propia (datos de usuarios del SaaS: tú eres responsable). |

---

## 3. Secreto profesional y nube

- Estatuto General de la Abogacía Española, RD 135/2021, BOE-A-2021-4568 (entrada en vigor 1-7-2021). URL: https://www.boe.es/eli/es/rd/2021/03/02/135/con. CONFIRMADO.
- Art. 22: el secreto profesional «comprende todos los hechos, comunicaciones, datos, informaciones, documentos y propuestas» conocidos en el ejercicio; art. 22.4: el abogado debe **hacer respetar el secreto a sus colaboradores, asociados, personal y demás personas que cooperen con él**; art. 22.5: no caduca. Art. 22.6: se releva solo con autorización expresa del cliente. El texto leído no contiene regla expresa sobre «nube»; la aplicación a proveedores tecnológicos es interpretación (el proveedor entra en «personas que cooperan»).
- Qué hacer antes de lanzar: (a) cláusula de confidencialidad y secreto profesional vinculante para ti y subencargados (art. 22.4), con deber de no acceso humano a contenidos salvo soporte autorizado; (b) cifrado con claves separadas por despacho (valorar BYOK); (c) alojamiento UE; (d) política de retención/borrado; (e) informe de seguridad entregable al colegiado para que pueda cumplir su deber ante el cliente; (f) respuesta a requerimientos judiciales: protocolo que remita al despacho.
- Guías del CGAE: la Circular interpretativa 3/2026 del Código Deontológico («Uso de sistemas de IA generativa y deber de verificación»), aprobada en Pleno el 10-4-2026, existe según varias fuentes secundarias (abogacia.es, ElDerecho, LegalToday), pero **no se pudo abrir el PDF oficial (bloqueo Incapsula)**: SIN CONFIRMAR su contenido literal. Según esas reseñas trata el deber de verificación y deja la confidencialidad para otra circular (SIN CONFIRMAR si ya se publicó). Implicación de producto: diseñar el chat para facilitar la verificación (citas al BOE enlazadas, aviso de que el abogado responde de la verificación). URL a leer a mano: https://www.abogacia.es/wp-content/uploads/2026/04/CIRCULAR-INTERPRETATIVA-DEL-CODIGO-DEONTOLOGICO-3-2026.pdf

---

## 4. LSSI (Ley 34/2002, BOE-A-2002-13758) — CONFIRMADO
URL: https://www.boe.es/eli/es/l/2002/07/11/34/con
- Art. 10: información general permanente, fácil, directa y gratuita: denominación, domicilio, email, datos de inscripción registral, NIF, precios claros (con impuestos). Hacerlo antes de abrir la web (aviso legal).
- Art. 21: prohibido enviar comunicaciones comerciales por email sin consentimiento previo, salvo relación contractual previa y productos similares propios con opción de oposición; art. 22.1: baja gratuita y sencilla en cada envío. Art. 20: identificar como «publicidad».
- Art. 22.2: cookies/dispositivos de almacenamiento exigen consentimiento tras información clara y completa (salvo estrictamente necesarias). Guía sobre el uso de las cookies de la AEPD, actualizada mayo 2024 (leída la portada): https://www.aepd.es/guias/guia-cookies.pdf. Hacer: banner con rechazar tan fácil como aceptar, política de cookies, bloquear analítica hasta el consentimiento.
- Sanciones: arts. 37-39 (no leídos en detalle: SIN CONFIRMAR importes).

---

## 5. Consumidores y condiciones generales
- TRLGDCU (RDL 1/2007, BOE-A-2007-20555). Art. 3.1: consumidor = **persona física** con propósito ajeno a su actividad comercial, empresarial, oficio o profesión (CONFIRMADO). Un abogado o despacho que contrata para su actividad **no es consumidor**: B2B. Consecuencias (interpretación, arts. de desistimiento y abusivas no leídos salvo 103): sin derecho de desistimiento de consumidores; la protección frente a cláusulas abusivas del TRLGDCU se limita a consumidores, pero las condiciones generales siguen sujetas a incorporación (Ley 7/1998 art. 5). URL: https://www.boe.es/eli/es/rdlg/2007/11/16/1/con
- Cautela: si se permite contratar a personas físicas sin acreditar actividad profesional (estudiantes, particulares), pueden ser consumidores: en ese caso, desistimiento 14 días (arts. 68-79 y 102 ss.; art. 103.a lo excluye cuando el servicio se ejecutó íntegramente con consentimiento expreso; suscripción mensual continuada: PARCIAL, no se leyó art. 102). Medida: declaración de condición profesional (NIF y n.º de colegiado) en el alta y condiciones solo para profesionales.
- Ley 7/1998 condiciones generales (BOE-A-1998-8789), art. 5: la aceptación e incorporación requiere aceptación expresa y entrega de un ejemplar; hacerlo con checkbox no premarcado y envío por email de las condiciones. CONFIRMADO. URL: https://www.boe.es/eli/es/l/1998/04/13/7/con

---

## 6. Facturación e IVA

### 6.1 Verifactu (CONFIRMADO en BOE; convalidación SIN CONFIRMAR)
- RD 1007/2023, BOE-A-2023-24840. Su DF 4.ª, en el texto consolidado actual del BOE (última actualización 25-11-2026), fija que los obligados del art. 3.1 deben tener adaptados los sistemas al cumplirse el plazo de la **DF 4.ª 1.b del RD 238/2026 (24 meses desde la Orden HAC/1028/2026)**, es decir **6-10-2028**. Se modificó mediante el **RDL 43/2026, de 24-11-2026 (BOE-A-2026-24701, BOE 25-11-2026), disp. final primera**. URLs: https://www.boe.es/eli/es/rd/2023/12/05/1007/con y https://www.boe.es/eli/es/rdl/2026/11/24/43
- Fechas anteriores, ya superadas por lo anterior: RDL 15/2025 (BOE-A-2025-24446) puso 1-1-2027 (sociedades) y 1-7-2027 (resto).
- Un RDL debe convalidarse en 30 días hábiles; la convalidación del RDL 43/2026 no se ha comprobado: SIN CONFIRMAR.
- Para el producto: los productores y comercializadores de sistemas informáticos de facturación (art. 3.2) deben ofrecer sus productos adaptados (regla de nueve meses desde la Orden HAC/1177/2024). La norma no confirma que un SaaS que no emite facturas quede fuera (el art. 1.2 define el sistema de facturación de
  forma amplia, D0-VERIFACTU); y el producto emitirá facturas (propietario, D34), así que es productor y cumple antes de
  la beta (D3-VERIFACTU). Para facturar *tu* suscripción: usa un software de facturación ya adaptado y ten tu plan para la fecha vigente.

### 6.2 Factura electrónica B2B (CONFIRMADO)
- Ley 18/2022 «Crea y Crece», BOE-A-2022-15818 (art. 12 modifica Ley 56/2007 art. 2 bis). Reglamento: **RD 238/2026, de 25-3-2026, BOE-A-2026-7295**, en vigor 20-4-2026, aplicación diferida. Orden **HAC/1028/2026, de 2-10-2026** (solución pública), en vigor 6-10-2026 (según la sede AEAT). URLs: https://www.boe.es/eli/es/rd/2026/03/25/238/con y https://sede.agenciatributaria.gob.es/Sede/iva/novedades-iva/novedades-normativa-2026/orden-hac-1028-2026-2-electronica.html
- Plazos (RD 238/2026 DF 4.ª; AEAT): **6-10-2027** para empresarios con volumen de operaciones >8 M€ (art. 121 LIVA); **6-10-2028** para el resto; informar estado de pago/factura: 6-10-2028 (personas jurídicas ≤8 M€) y 6-10-2029 (personas físicas). Plataformas privadas de intercambio: efectos a 12 meses de la Orden (6-10-2027).
- Hacer: emitir y recibir en formato estructurado (Facturae/UBL según el RD), a partir de oct-2027/oct-2028 según tu facturación. Tus clientes (despachos) serán destinatarios de factura electrónica B2B: ofrecer facturas conformes cuando se acerquen sus fechas.

### 6.3 IVA servicios electrónicos
- Ley 37/1992 (BOE-A-1992-28740) art. 69.Uno.1.º: servicio a empresario/profesional establecido en España se localiza en España independientemente de dónde esté el prestador: IVA español (21 %: tipo general; el tipo no se leyó, SIN CONFIRMAR en esta sesión). Art. 69.Uno.2.º: servicios a no empresarios, localizados donde está el prestador. Clientes B2B de la UE fuera de España: inversión del sujeto pasivo (normas del art. 69; no desarrollado). Si vendes a particulares de otros Estados miembros: régimen de ventanilla única (OSS), no leído (SIN CONFIRMAR).
- URL: https://www.boe.es/eli/es/l/1992/12/28/37/con

---

## 7. Ciberseguridad
- **NIS2** (Directiva (UE) 2022/2555, CELEX 32022L2555): art. 41 transposición el 17-10-2024, aplicación 18-10-2024 (CONFIRMADO). Alcance (art. 2): entidades de los anexos I/II que sean al menos medianas empresas; un proveedor SaaS/gestión de servicios TIC B2B puede entrar según su anexo y tamaño (no desarrollado: SIN CONFIRMAR su encaje). **Estado en España: SIN CONFIRMAR.** Fuentes secundarias: anteproyecto de Ley de Coordinación y Gobernanza de la Ciberseguridad aprobado el 14-1-2025 (nota de Interior) y Cuatrecasas (oct-2026) dice que está paralizado y no remitido a las Cortes; seguiría vigente el RDL 12/2018. No se ha comprobado en BOCG ni en BOE. Acción: adoptar medidas del art. 21 NIS2 como estándar de contratación aunque no sea sujeto obligado; revisar si lo es por tamaño.
- **ENS** (RD 311/2022, BOE-A-2022-7191, última actualización 6-11-2024; CONFIRMADO la referencia): solo obligatorio para el sector público y sus proveedores de servicios cloud a administraciones (art. 2 y certificación). Solo si vendes a administraciones o a quien las sirve; para despachos privados no es exigible, aunque la AEPD lo cita como referencia en cláusulas. Estado de alcance exacto: PARCIAL.
- **Cyber Resilience Act** (Reglamento (UE) 2024/2847, CELEX 32024R2847): art. 71: aplicable el 11-12-2027; **art. 14 (notificación de vulnerabilidades explotadas e incidentes graves) desde 11-9-2026**; capítulo IV (organismos de evaluación) desde 11-6-2026 (CONFIRMADO, texto). La Comisión confirma que desde el 11-9-2026 los fabricantes deben notificar y que la plataforma única de ENISA funciona (https://digital-strategy.ec.europa.eu/en/policies/cra-reporting). **Aplicabilidad a un SaaS puro: SIN CONFIRMAR**: las fuentes secundarias discrepan (Crowell/Penningtons: SaaS autónomo queda fuera salvo que sea parte de un producto con elementos digitales o solución de tratamiento de datos remoto necesaria para una función del producto; Heuking lo lee más amplio). No se leyó la definición del art. 3 ni la guía de la Comisión. Acción: si distribuyes software instalable/app/cliente de escritorio o extensión, trátalo como producto bajo CRA; para web pura, pedir dictamen.

---

## 8. Reutilización de información del sector público
- **Ley 37/2007** (BOE-A-2007-19814; CONFIRMADO): art. 8 condiciones generales posibles: no alterar el contenido ni los metadatos, no desnaturalizar el sentido, citar la fuente, indicar fecha de última actualización. URL: https://www.boe.es/eli/es/l/2007/11/16/37/con. Desarrollo estatal: RD 1495/2011 (BOE-A-2011-17560; solo citado en resultado de búsqueda: PARCIAL).
- **BOE** (CONFIRMADO, https://www.boe.es/informacion/aviso_legal/index.php): licencia tipo de la Agencia, resolución de 27-6-2024. Permite reutilización **comercial y no comercial**, incluida la modificación, extracción y creación de servicios de valor añadido; cesión gratuita y no exclusiva. Obligaciones: no desnaturalizar el sentido; **citar la fuente** con enlace a boe.es: «Fuente de los datos: Agencia Estatal Boletín Oficial del Estado» (copia/distribución) o «Basado en datos de la Agencia Estatal Boletín Oficial del Estado» (obra derivada). Excluidos: dominio, diseño del portal, marcas/logotipos; la **Biblioteca Jurídica Digital** va con CC BY-NC-ND 4.0 (no comercial, sin obra derivada). Hacer: incluir la cita en cada respuesta que use texto del BOE; no ingerir Biblioteca Jurídica Digital; respetar robots.txt del BOE (leído: bloquea solo parámetros de idioma cooficial en `/diario_boe/txt.php` etc.).
- **CENDOJ / jurisprudencia** (PARCIAL): el portal limita uso comercial y descarga masiva; la reutilización con fines comerciales o para bases de datos exige el procedimiento y condiciones del CGPJ a través del CENDOJ (aviso en poderjudicial.es). El reglamento que se encontró en `www2.poderjudicial.es/reglamento` (arts. 1-2 leídos) regula la reutilización y exige disociación de datos personales; no se pudo determinar su número oficial ni su vigencia: una fuente secundaria dice que el Reglamento 3/2010 del CGPJ fue anulado por el Tribunal Supremo en 2011 y que luego el TS negó competencia al CGPJ para un reglamento sobre el mercado de reutilización. **Estado jurídico vigente: SIN CONFIRMAR.** Acción: no hacer scraping del buscador del CENDOJ; solicitar autorización/convenio de reutilización al CGPJ si se quiere integrar sentencias, o limitarse a lo publicado en BOE y a enlaces. (El repositorio ya marca CENDOJ «fuera del alcance»: docs/conocimiento/paginas/reutilizacion-fuentes.md.)
- **DGT (consultas vinculantes tributarias, PETETE)**: SIN CONFIRMAR su licencia de reutilización; no se abrió la página. Acción: antes de ingerirlas, leer el aviso legal de la sede del Ministerio de Hacienda.

---

## 9. Responsabilidad por productos defectuosos
- Directiva (UE) 2024/2853, CELEX 32024L2853 (CONFIRMADO texto en EUR-Lex). Art. 22: transposición **a más tardar el 9-12-2026** (cuatro días antes de hoy). Art. 2.1: se aplica a productos introducidos en el mercado o puestos en servicio **después del 9-12-2026**. Art. 4.1: «producto» incluye expresamente «los programas informáticos»; art. 2.2 excluye el software libre fuera de actividad comercial. URL: https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024L2853
- Estado de transposición en España: **SIN CONFIRMAR** (no se encontró ley ni anteproyecto; la búsqueda no devolvió fuentes oficiales). Regla vigente hasta entonces: TRLGDCU libro III (BOE-A-2007-20555).
- Qué implica: una versión del SaaS puesta en servicio tras el 9-12-2026 podría ser «producto»; el ámbito de daños indemnizables (art. 6: personas, bienes, pérdida o corrupción de datos no profesionales) y su exclusión del daño puramente económico a un despacho NO se leyeron en esta sesión (SIN CONFIRMAR; conocimiento previo). Los despachos son profesionales; el riesgo directo es limitado, pero revisar: seguro de responsabilidad civil/cyber, límites contractuales (no oponibles al perjudicado persona física), registro de actualizaciones de seguridad, trazabilidad. Cobertura a medida: preguntar a una aseguradora.

---

## 10. Propiedad intelectual y marca
- OEPM, tasas desde el 1-4-2026 (CONFIRMADO en PDF oficial, https://www.oepm.es/export/sites/portal/comun/documentos_relacionados/PDF/TASAS_MARCAS_Y_NOMBRES_COMERCIALES.pdf): solicitud de marca o nombre comercial 1.ª clase **150,45 €** (127,88 € con presentación electrónica, ‑15 %); 2.ª clase y cada sucesiva 97,48 € (82,84 € electrónica). Pasos: búsqueda previa de anterioridades (OEPM/EUIPO TMview), clasificación de Niza (clases 9, 42, 45 probables), solicitud electrónica, examen, publicación en el BOPI, plazo de oposición, registro. Duración 10 años. Página: https://www.oepm.es/es/tasas-y-precios-publicos/tasas-de-marcas-y-nombres-comerciales/
- EUIPO (CONFIRMADO, https://www.euipo.europa.eu/en/trade-marks/before-applying/fees-payments): tasa básica en línea **850 €** (1 clase); 2.ª clase **50 €**; desde la 3.ª, **150 €** cada una; pago dentro del mes siguiente a la recepción; tasas no reembolsables; validez 10 años. Nota: en la tasa básica en papel se indica un importe distinto (no relevante).
- Elegir ámbito: España (OEPM) para abaratar y empezar; marca UE (EUIPO) si habrá expansión. Antes de fijar el nombre del producto, comprobar que no sea descriptivo («jurídico», «lex») ni infrinja marcas de editoriales jurídicas.
- Derechos sobre contenido: la licencia del BOE incluye cesión de derechos de propiedad intelectual para reutilizar; respeta la cita (sección 8). Términos de los modelos de IA (propiedad de la salida): no analizados.

---

## Lista priorizada «antes de lanzar»
1. Verifactu: nueva fecha 6-10-2028 (RDL 43/2026); confirmar convalidación. Elegir software de facturación adaptado para tu propia facturación.
2. Contrato de encargado (RGPD 28) + lista de subencargados + cláusula de no entrenamiento + región UE; DPA con cada proveedor de modelo.
3. Estrategia de transferencias a EE. UU. con plan B ante C-703/25 P.
4. Aviso legal LSSI art. 10, política de cookies conforme a la guía AEPD 2024, email sin spam.
5. Condiciones generales solo para profesionales, aceptación expresa (Ley 7/1998 art. 5).
6. Aviso «interactúas con IA» (RIA art. 50.1) y marcado de salida (art. 50.2); documento de alfabetización (art. 4).
7. Evaluación documentada «no alto riesgo» Anexo III.8.a (producto fuera de uso judicial/ADR).
8. Cita del BOE en cada respuesta con su fórmula; no usar Biblioteca Jurídica Digital; no scraping de CENDOJ.
9. Plan de brechas (72 h; aviso al despacho sin dilación indebida), medidas NIS2/ENS como referencia.
10. Registrar la marca (OEPM 127,88 € electrónica 1.ª clase, o EUIPO 850 €) tras búsqueda de anterioridades.
11. Pendientes de dictamen jurídico: aplicabilidad de CRA a SaaS, NIS2 en España, estado de la reutilización de CENDOJ, Circular 3/2026 del CGAE (leer PDF a mano), DPD obligatorio.
