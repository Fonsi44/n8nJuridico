# Rediseño de la web: crítica y encargo para Codex escritorio

> **Histórico (13/12/2026).** Instrucciones para Codex de escritorio, que dejó de trabajar en la web cuando esta se
> fusionó en `main` (`daf9142`). **Ya no mandan:** la web la implementan los carriles de Codex CLI con las reglas del modo
> web de `herramientas/lib/codex.mjs` y el plan `docs/superpowers/plans/2026-12-13-ejecucion-en-paralelo.md`. Se conserva
> como registro de decisiones. Siguen vigentes porque también están en esas reglas o en los planes: sin datos de terceros
> antes de la fase G del motor, ninguna salida sin la puerta del motor y ningún pago ni cuenta nueva sin el propietario.
> Quedan superadas por la beta completa: «solo BOE», no enviar la app a verificación de Google, OneDrive empresarial y
> SharePoint fuera, sin borrado de expedientes, cuota diaria por cuenta, prohibición de cifras públicas (la medición
> pública las publica con lote y denominador) y «sin rastreo» frente a los contadores anónimos de los pilotos.

Escrito por Claude el 2026-12-12 tras ver `http://127.0.0.1:3100/` (rama `codex/web-workspace`, commit `4ec3528`). Se
pega en Codex escritorio abierto en `/Users/fonsi/Documents/n8nJuridico-wt-web`, **después de reiniciarlo** (las skills y
el MCP nuevos se cargan al arrancar). Las reglas de aislamiento de `docs/web/PROMPT-codex-escritorio.md` siguen mandando.

---

## Encargo: rediseño a la altura de Harvey, Legora y la gran editorial

El propietario considera que la portada no está a la altura de la competencia. Tiene razón en lo esencial. Rehaz la
dirección visual; la funcionalidad y los tests que ya funcionan se conservan.

### Qué falla (crítica concreta de la captura a 1440 px)

1. **No enseña el producto.** La portada abre con una ilustración de un juzgado sobre un libro, con estética de banco de
   imágenes. Los líderes del sector (Harvey, Legora, Linear como referencia de calidad) abren con su propia interfaz,
   impecable. Nuestro producto es el cotejo: eso es lo que debe verse primero, funcionando con la respuesta grabada.
2. **Titular con el espaciado roto**: el interletraje negativo hace que «Antes de citar» se toque. Corrige el tracking y
   la escala (sigue *The Elements of Typographic Style*).
3. **No sigue la paleta pedida.** Se pidió `papel` #EEF1EE como fondo (claro, frío) y salió un tema oscuro azul marino
   genérico. El modo claro es el principal; el oscuro, derivado.
4. **Jerarquía plana y decoración**: aves, nubes y tramas en la ilustración no comunican nada.

### Dirección

- **Portada guiada por el producto**: a la izquierda, el titular y una frase; a la derecha (o debajo, a ancho completo),
  una **réplica viva del workspace** con la respuesta grabada de la LAU: la frase con su folio F1, el panel de folios
  con el texto literal y la **regla de vigencia** con las 9 versiones del art. 9 y la aplicada marcada. Que se pueda tocar
  (cambiar de versión y ver el diff). Es el único momento llamativo; todo lo demás, sobrio.
- **Calidad de interfaz profesional**: usa **shadcn/ui** (Radix por debajo) para los componentes base, con los tokens del
  prompt como tema; iconos de una sola familia (Lucide); `next/font` para Literata y Atkinson Hyperlegible.
- **Densidad de herramienta seria** en el workspace: carril, conversación y folios como en una aplicación de trabajo
  diario, no como una landing.
- **Movimiento**: solo la llegada de los folios y las transiciones que responden a una acción.

### Herramientas que tienes ahora (úsalas y nómbralas en tu informe)

- Skills: `frontend-design` (Anthropic), `web-design-guidelines` y `react-best-practices` (Vercel),
  `gemini-frontend-design`, `modern-web-guidance`, `a11y-debugging`.
- MCP `shadcn` para buscar e instalar componentes y bloques del registro oficial (dentro de `web/`, con `components.json`
  en `web/`).
- Plugins de navegador: **mira** las webs públicas de Harvey, Legora y Linear para calibrar el nivel (no copies textos,
  imágenes ni maquetación), y **revisa tus propias capturas** a 1440, 1024 y 390 px antes de cada commit de diseño.

### Proceso

1. Plan de diseño corto (tokens, tipografía, retícula, el momento memorable) en `web/DISENO.md`, revisado contra este
   encargo y contra la skill `frontend-design` (evita los rasgos genéricos que enumera).
2. Construye por partes: tema y componentes base → portada guiada por el producto → workspace → resto de páginas.
3. Tras cada parte: capturas a tres anchuras, autocrítica escrita en `web/DISENO.md` y commit.
4. Corrige también la escucha local: `next dev -H 127.0.0.1 -p 3100` y `next start -H 127.0.0.1 -p 3100`.
5. Las mismas puertas: typecheck, lint, tests, build, Playwright y axe a 0.
