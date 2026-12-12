---
titulo: Reutilización comercial de las fuentes
fuentes: [docs/superpowers/specs/2026-12-11-chat-juridico-design.md, https://petete.tributos.hacienda.gob.es/consultas/avisoLegal.vm]
actualizado: 2026-12-11
---

Lectura documentada, no dictamen jurídico. Detalle en la spec, §6.4.

- **TRLPI art. 13**: no hay propiedad intelectual sobre resoluciones judiciales ni dictámenes de organismos públicos.
- **Ley 37/2007 art. 4.1**: se permite la reutilización con fines comerciales o no comerciales.
- **Ley 37/2007 art. 8**: condiciones: no alterar ni desnaturalizar, citar la fuente, dar la
  fecha de actualización y no reidentificar a personas.
- **DGT** (consultas vinculantes, Petete): el aviso de Petete no declara condiciones; las da el aviso legal general de
  Hacienda que cita datos.gob.es: uso comercial permitido citando «Origen de los datos: Ministerio de Hacienda», con la
  fecha de actualización y sin desnaturalizar el sentido. Solo buscador HTML; el texto completo pide sesión (un 401 no se
  fuerza). `robots.txt` vacío. Comprobado el 2026-12-12.
- **TEAC** (criterios DYCTEA): páginas HTML por identificador con Criterio y Referencias normativas separados; licencia,
  previsiblemente la de Hacienda (sin confirmar). Sin `robots.txt`.
- **DGSJFP** (recursos registrales y notariales): en el BOE (sección III), por su API de sumarios
  (`/datosabiertos/api/boe/sumario/AAAAMMDD`) y `txt.php`; licencia del BOE (uso comercial). `robots.txt` prohíbe
  `/diario_boe/xml.php?`. Hechos, «Vistos los artículos…» y fundamentos separables; unas 2.000 al año (estimado).
- **Exámenes de acceso** a la abogacía y la procura: respuesta marcada solo en rojo en el PDF, sin artículos; reutilización
  sin confirmar. **TC**: licencia de su web sin aclarar.
- **TC**: no aparece en el art. 2 de la Ley 37/2007. Entraría vía BOE (STC 10/2023 = `BOE-A-2023-8217`).
  **Sin verificar** que la API consolidada del BOE cubra las sentencias.
- **CENDOJ**: fuera del alcance.
- En todas: respetar robots.txt y los límites de uso; nunca saltar 403 ni CAPTCHA.

Ver también [[boe-api]] y [[eurlex]].
