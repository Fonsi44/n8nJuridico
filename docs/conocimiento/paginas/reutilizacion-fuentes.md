---
titulo: Reutilización comercial de las fuentes
fuentes: [docs/superpowers/specs/2026-12-11-chat-juridico-design.md, https://petete.tributos.hacienda.gob.es/consultas/avisoLegal.vm, https://www.hacienda.gob.es/es-ES/Paginas/Avisolegal.aspx, https://datos.gob.es/es/catalogo/ea0040819-diario-oficial-boe]
actualizado: 2026-12-13
---

Lectura documentada, no dictamen jurídico. Detalle en la spec, §6.4.

- **TRLPI art. 13**: no hay propiedad intelectual sobre resoluciones judiciales ni dictámenes de organismos públicos.
- **Ley 37/2007 art. 4.1**: se permite la reutilización con fines comerciales o no comerciales, **en los términos
  previstos** en la ley (cada organismo puede fijar modalidades).
- **Ley 37/2007 art. 8**: la reutilización **podrá estar sometida, entre otras**, a estas condiciones: no alterar ni
  desnaturalizar, citar la fuente, dar la fecha de actualización cuando conste, y no revertir la disociación de datos
  personales combinándolos con otras fuentes. No es una lista cerrada: cada fuente puede añadir las suyas.
- **DGT** (consultas vinculantes, Petete): el aviso de Petete no declara condiciones; la ficha oficial de datos.gob.es enlaza en
  «Condiciones de uso» el aviso de Petete, **no** el aviso legal general de Hacienda. Que a Petete se aplique el régimen
  general del aviso de Hacienda (`hacienda.gob.es/es-ES/Paginas/Avisolegal.aspx`: uso comercial permitido para documentos
  sujetos a sus condiciones) **es una inferencia** del RD 1495/2011, no algo que diga la ficha; la atribución «Origen de los datos: Ministerio de Hacienda» es un
  **ejemplo** del aviso, la fecha se exige cuando consta en origen, y no se puede desnaturalizar el sentido. Régimen
  general del RD 1495/2011 (arts. 7-8 y anexo), con posibles condiciones específicas. Corregido tras A08 (P2). Solo buscador HTML, sin inicio de sesión: el documento (`/consultas/do/document`) responde 200 con
  las cabeceras que envía la propia página (`X-Requested-With` y `Referer`) y 401 sin ellas; *corrección del 13/12/2026:*
  decía que el texto completo pedía sesión, y estaba mal (comprobado con V0001-24, sin cookies ni credenciales). `robots.txt` vacío. Comprobado el 2026-12-12.
  **Decisión del propietario (D35):** se reutilizan por el RD 1495/2011, arts. 2.1 y 8.1, con las condiciones del art. 7;
  sigue siendo una lectura propia, no un dictamen. La Ley 37/2007, art. 3.3.b, excluye lo «obtenido por la
  Administración Tributaria»; lo leemos como datos de contribuyentes, no como las contestaciones que difunde por la LGT,
  art. 86.2. **Acceso:** sin API ni volcado (la DGT respondió «no viable» a la explotación automática el 03/06/2026);
  el texto completo es técnicamente accesible desde la página pública. **Decisión pendiente del propietario** antes de F5:
  leerlo de forma automatizada exige enviar las cabeceras que envía la página, y sin ellas el servidor responde 401.
- **TEAC** (criterios DYCTEA): páginas HTML por identificador con Criterio y Referencias normativas separados; licencia,
  previsiblemente la de Hacienda (sin confirmar). Sin `robots.txt`.
- **DGSJFP** (recursos registrales y notariales): en el BOE (sección III), por su API de sumarios
  (`/datosabiertos/api/boe/sumario/AAAAMMDD`) y `txt.php`; licencia del BOE: su aviso de reutilización (condición 1.ª)
  se aplica a los documentos de su sede; leído en F0 el 13/12/2026 (antes figuraba sin verificar). `robots.txt` prohíbe
  `/diario_boe/xml.php?`. Hechos, «Vistos los artículos…» y fundamentos separables; unas 2.000 al año (estimado).
- **Exámenes de acceso** a la abogacía y la procura: respuesta marcada solo en rojo en el PDF, sin artículos; reutilización
  sin confirmar. **TC**: licencia de su web sin aclarar.
- **TC**: no aparece en el art. 2 de la Ley 37/2007. Entraría vía BOE (STC 10/2023 = `BOE-A-2023-8217`).
  **Sin verificar** que la API consolidada del BOE cubra las sentencias.
- **CENDOJ**: fuera del alcance.
- En todas: respetar robots.txt y los límites de uso; nunca saltar 403 ni CAPTCHA.

Ver también [[boe-api]] y [[eurlex]].

## Tanda 1 (13/12/2026, F0-FUENTES; detalle en `docs/empresa/fuentes/2026-12-13-tanda1-fuentes.md`)

- EUR-Lex: reutilización comercial (Decisión 2011/833/UE, art. 6); consolidados CC BY 4.0, citando y señalando cambios.
  El SOAP busca pero no descarga y limita cada búsqueda a 10.000 resultados; `robots.txt` pide 10 s entre peticiones.
- Convenios publicados en el BOE (Sección III): licencia del BOE. DGSJFP y DGT: en sus viñetas de arriba.
- Consejo de Estado: base propia en la sede del BOE (`CE-D-AAAA-N`); licencia del BOE por inferencia y sin enumeración
  automática (el buscador está vetado en `robots.txt`).
- REGCON y boletines autonómicos: licencia sin confirmar; no se ingieren todavía.
