# Dirección de diseño de Cotejo

## Plan antes de construir

Un abogado que duda si el plazo es de cinco o siete años debe poder leer la respuesta, localizar esas palabras en la ley y discutir la fecha desde la primera pantalla. La imagen principal será esta interacción con el artículo 9 de la LAU. La respuesta procede de la grabación. La copia local aporta las redacciones y su fecha de actualización.

- Papel frío como lienzo principal. Hoja para leer, tinta para actuar y grafito para contexto. El verde señala la coincidencia literal, el lacre señala error o retirada y el ocre identifica pestañas de expediente. El modo oscuro deriva de los mismos nombres. Sin color de adorno.
- Literata con tamaño óptico, pesos moderados y espaciado natural en el titular. Cuerpo legal a 1,6 y menos de 75 caracteres por línea. Atkinson Hyperlegible en controles, fechas y navegación. Ambas locales por `next/font`.
- Retícula de doce columnas. Encabezado corto alineado a la izquierda y una frase. Debajo, una sola mesa ancha. La respuesta y el folio se leen enfrentados. En móvil se sigue F1 hasta la cita y se vuelve a la frase sin perder la selección.
- El gesto distintivo es elegir una redacción en la regla de vigencia. Se ven las nueve posiciones, cuál se aplicó y qué texto cambió. Solo se anima la llegada del folio y la respuesta a acciones. Se respeta el movimiento reducido.
- En la mesa de trabajo el carril de expedientes se puede plegar. Conversación y folios comparten espacio regulable. Con poca anchura, los paneles laterales se abren a petición. El compositor y la búsqueda son acciones principales.

```text
Cotejo              Normas     Método              Tema     Abrir la mesa
Titular y propósito de la consulta                         Ir al ejemplo
┌─────────────────────────────────────┬─────────────────────────────────┐
│ Pregunta sobre el contrato          │ F1  Artículo 9                  │
│ Respuesta grabada                  │ Regla de vigencia               │
│ Frase elegida                   F1 │ Literal en su párrafo           │
└─────────────────────────────────────┴─────────────────────────────────┘
Avisos y procedencia                                     Límites del método
```

## Revisión del plan

El reparto inicial a medias entre titular y dibujo relegaba la prueba debajo del primer desplazamiento. Lo descarto. El encargo y `frontend-design` piden que el propio asunto identifique al producto. Se eliminan tribunal, tramas, tarjetas flotantes, texto comprimido, rótulos superfluos y fondos oscuros por defecto. La marca y la regla se dibujan para Cotejo. El espacio se dedica a la norma, incluida su procedencia. La abstención tiene la misma jerarquía de acceso que el ejemplo positivo.

Consulté las portadas públicas de [Harvey](https://www.harvey.ai/), [Legora](https://legora.com/) y [Linear](https://linear.app/). Revisé su estructura y capturas en Chrome. En Harvey se aprecia la escala de la interfaz respecto a la presentación. En Legora se pudo valorar la navegación y el uso de espacio, con el medio principal bloqueado por su servidor. En Linear se pudo recorrer el contenido del producto integrado en la página, pero su servidor de estáticos excluye robots y la captura carece de sus estilos. No se reutiliza material de esas páginas.

Guías y repositorios consultados para la ejecución

- [shadcn/ui](https://github.com/shadcn-ui/ui) y [sidebar](https://ui.shadcn.com/docs/components/radix/sidebar), para separar navegación, activación y contenido.
- [React Resizable Panels](https://github.com/bvaughn/react-resizable-panels), [patrón de separador del W3C](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) y [consultas de contenedor de MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries), para ajustar columnas y recomponer el contenido según el espacio disponible.
- [cmdk](https://github.com/dip/cmdk), [React Spectrum](https://github.com/adobe/react-spectrum) y [Floating UI](https://github.com/floating-ui/floating-ui), para navegación por teclado, foco y ayudas al lado del control.

Orden de revisión acordado en el encargo de rediseño. Primero la base, después la portada interactiva, la mesa y las demás rutas. Capturas propias a 1440, 1024 y 390 píxeles antes de cerrar las revisiones.

## Parte 1. Tema y componentes base

Revisé las capturas `base-1440`, `base-1024` y `base-390`. Con el tamaño óptico de Literata y el espaciado natural, las palabras dejan aire incluso en la segunda línea. La marca es una C formada por dos pliegues. El selector mantiene un área operable en la cabecera compacta. El punto débil se ve especialmente en 390 px, donde el dibujo todavía consume la pantalla y aleja el cotejo. El siguiente cambio lo elimina y coloca la interacción al comienzo.

- `app/publica.css:56` — la versión anterior comprimía el titular hasta −0,06 em. Corregido en los tres tamaños.
- `lib/tema.ts:5` — la elección implícita de sistema podía abrir el sitio en oscuro. Corregido para primeras visitas. Las preferencias explícitas se respetan en servidor.
- `componentes/ui/button.tsx:6` — reemplazadas las utilidades predeterminadas por variantes con los mismos tokens en páginas y diálogos. Las ayudas y el separador ajustable quedan listos para emplearlos en el folio y la mesa.

## Parte 2. Portada y cotejo de la LAU

La primera composición de esta parte, solo tipográfica, dejaba la cita incompleta a la altura de un portátil. El propietario pidió fotografía real. Integré la [biblioteca de Salamanca, de Carlos Reusser Monsalvez](https://commons.wikimedia.org/wiki/File:Biblioteca_de_la_Universidad_de_Salamanca_(30041998444).jpg) y las [columnas del Congreso, de Dilema](https://commons.wikimedia.org/wiki/File:Columnas_y_fachada_del_Congreso_de_los_Diputados_de_Espa%C3%B1a.JPG). El recorte de la primera conserva la mesa y evita el reflejo del cristal. La segunda introduce la búsqueda. Las dos se sirven localmente, sin animación.

Revisé la portada, sus cambios de fecha y los créditos en Chrome a 1440, 1024 y 390 px. En la primera iteración con foto el tamaño del titular desplazaba la regla. La escala ahora responde también a la altura. A 390 × 844 se ven la frase, el literal, el selector y los nueve controles. Con textos más largos hay que desplazarse. Dejo visible el contexto necesario para interpretar el fragmento y una acción para leer el párrafo entero. El título «¿Cinco años o siete?» es editorial. La grabación contiene la respuesta y sus fuentes, sin la pregunta original.

- `componentes/Ejemplo.tsx:27` — el fragmento de siete años perdía la condición de prórroga. Se ve el contexto literal con el pasaje marcado y se puede ampliar. La copia para un escrito conserva solo el fragmento acreditado y su referencia.
- `componentes/Ejemplo.tsx:139` — los temas cambiaban de lugar al pulsarlos. Permanecen en orden de lectura, con selección visible. Se recupera en móvil el foco del F1 usado en la respuesta completa.
- `componentes/normas/Regla.tsx:35` — las fechas intermedias eran difíciles de descubrir en pantalla táctil. El selector permite elegirlas directamente y los puntos admiten flechas, Inicio y Fin.
- `componentes/normas/Regla.tsx:219` — al cambiar a 1995 el artículo desplegable aún enseñaba 2026. El texto y los datos de publicación de la aplicada se ocultan durante la comparación. Los dos textos tienen sus fechas identificadas.
- `componentes/Fotografia.tsx:12` — el estilo por defecto de la imagen provocaba dos errores de CSP. Se mantienen los tamaños adaptativos y se omite ese estilo sin relajar la política.
