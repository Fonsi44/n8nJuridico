---
titulo: Reutilización comercial de las fuentes
fuentes: [docs/empresa/fuentes/2026-12-14-reutilizacion.md, docs/empresa/fuentes/2026-12-13-tanda1-fuentes.md, docs/evidencia/2026-12-14-dgsjfp-2025.tsv, docs/superpowers/specs/2026-12-11-chat-juridico-design.md]
actualizado: 2026-12-14
---

F0-FUENTES. [Evidencia, citas y URLs oficiales](../../empresa/fuentes/2026-12-14-reutilizacion.md).
Consulta del 14/12/2026 salvo las indicadas del 13/12. Lectura propia D35. Ver también [[boe-api]] y [[eurlex]].

## Cómo decidir

- Separar permisos sobre el documento, la colección y las obras ajenas, vía de acceso y utilidad como referencia.
  El art. 13 TRLPI excluye resoluciones y dictámenes públicos. La Ley 37/2007, arts. 2-4 y 8, admite modalidades
  y exclusiones. El RD 1495/2011 es estatal. Comprobar condiciones, derechos de terceros y privacidad.
- Conservar fuente, fecha, versión, atribución, licencia, metadatos y cambios. Mantener el sentido original y la
  disociación. Sin apariencia oficial ni aval. Revisar robots y cuotas. Parar ante 403, CAPTCHA o autenticación.
- **PENDIENTE DEL PROPIETARIO** cualquier alta, gasto, convenio o permiso adicional y las decisiones indicadas abajo.

## Chat y doctrina

- **BOE.** Licencia general para «fines comerciales y no comerciales» con posibles excepciones. En reproducciones,
  «Fuente de los datos: Agencia Estatal Boletín Oficial del Estado». En transformaciones, «Basado en datos de la
  Agencia Estatal Boletín Oficial del Estado». [Enlazar a la sede](https://www.boe.es/). Consolidados informativos.
  Usar API de sumarios y HTML. Robots excluye `/diario_boe/xml.php?` y `/datos/pdfs/`. Sin cuota general acreditada.
- **DGSJFP.** En 2025, 1.145 resoluciones publicadas, 991 en III y 572 de recurso en III. Ver el [recuento diario](../../evidencia/2026-12-14-dgsjfp-2025.tsv).
  Separar hechos de fallo. Comprobar fecha, correcciones y excepciones de cada documento.
- **Consejo de Estado.** Dictámenes HTML «desde 1987». Aviso BOE aplicable por inferencia. Solo `CE-D-*` conocidos.
  Buscador excluido por robots. API consolidada 400 en el ejemplo. Pedir inventario, cadencia y cobertura.
- **EUR-Lex.** Aviso del 13/12, reutilización comercial según Decisión 2011/833/UE. Consolidados CC BY 4.0,
  informativos. Citar a la UE, versión y cambios. SOAP busca en XML, hasta 10.000 resultados por búsqueda.
  Confirmar cupo diario, límites REST y SPARQL de Cellar y volcado de sector 0. En RGPD español, Formex, XHTML y PDF/A.
  `act_consolidated_date` identifica la versión. Comprobar aplicación por artículo. Robots de EUR-Lex pedía 10 s
  el 13/12. El 14/12 se detuvo el acceso por desafío. En `op.europa.eu` se detuvo tras un 403.
- **DGT.** D35 del 13/12 permite leer Petete. Su aviso carece de licencia expresa. Aplicar el régimen de Hacienda
  es una inferencia del RD 1495/2011, arts. 2.1, 7 y 8.1. Distinguir respuestas difundidas (art. 86.2 LGT) de datos
  obtenidos por Hacienda (art. 3.3.b Ley 37/2007). «Origen de los datos: Ministerio de Hacienda» es un ejemplo.
  Fue un error exigir sesión. V0001-24 (13/12) devolvió HTML con las cabeceras ordinarias de la página y 401 sin
  ellas. F5 puede leerlo con esas cabeceras según la decisión del 13/12. Robots vacío. Pausa local de 2 s.
  Para terceros aplicar el art. 89 LGT. Identidad de hechos y circunstancias, plazo, cambios y procedimientos previos.
  Sin API ni volcado acreditados. «No viable» en la ficha. El 03/06/2026 corresponde a su actualización.
- **Convenios.** Publicación por territorio (art. 90.3 ET). Empezar por BOE y comprobar derechos de resolución,
  convenio y anexos por separado. REGCON permite consulta HTML, falta
  acreditar permiso para la colección. BOPV ofrece API JSON y CC BY 4.0. CIDO distribuye índices RSS/XML CC BY 4.0.
  Exigir derechos por documento. Ver límites de BOJA, BOCM, DOGC y BOP y vías excluidas en la evidencia.

## Jurisprudencia y razonamiento

- **CENDOJ.** «No está permitida la utilización de la base de datos para usos comerciales, ni la descarga masiva de
  información». Robots general 5 s. Existe suministro a empresas. Gestionar título habilitante, precio, límites y
  formato con el CGPJ. El XML descrito es interno. El Reglamento 3/2010 fue anulado. Excluir hasta autorización.
- **TEAC.** Era erróneo suponer el régimen de Hacienda. DYCTEA remite al «uso privado». Excluir de la batería comercial.
- **Abogacía.** Cuestionario individual en AVEX. La Orden PJC/298/2026 (base 12) usa normativa publicada al
  31/03/2026 «aun cuando no hubiese entrado en vigor». Orden aleatorio y opción foral. Falta par autorizado.
- **Oposiciones.** Robots veta los PDF de la muestra de AEAT. En Hacienda hay un par M2 con 60 preguntas y 6 reservas.
  Antes de usarlo, confirmar derechos, fecha, bloque, modelo, anulaciones y correspondencia con la plantilla definitiva.
- **TC.** Para la fase posterior usar la sección T.C. del BOE y comprobar cada sentencia. STC 10/2023 en HTML,
  API consolidada 404. La sonda no acredita cobertura de la serie ni derechos sobre la base del Tribunal.
