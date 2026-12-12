# Cotejo

Aplicación autónoma en `web/`, sobre Next.js 16.5.1, React 19.3.1 y TypeScript 6.0.3. Utiliza Node 24 y pnpm 12.8.1. Desde el worktree, instale con `pnpm -C web install --frozen-lockfile`. Para desarrollo use `pnpm -C web dev`. Para servir la compilación, `pnpm -C web start`. El puerto es el 3100.

## Rutas y diseño

La portada está en `/`, el método en `/metodo` y la mesa en `/mesa`. El marco reparte el trabajo entre el carril de expedientes, el centro y los folios. En móvil los laterales pasan a diálogos. Abra las órdenes con Cmd o Ctrl y K, y cierre con Esc.

`app/tokens.css` centraliza colores, tipos locales y dimensiones. La cookie de preferencia se valida en el servidor. El modo del sistema sigue el dispositivo mediante CSS. El proxy de Next crea un nonce por solicitud. Las fuentes se empaquetan con la aplicación.

## Comprobaciones

Deje libre el puerto 3100 para Playwright. Se utiliza Chrome local en modo sin interfaz. Las capturas se regeneran en `web/test-results/vistas/`.

```sh
pnpm -C web typecheck
pnpm -C web lint
node herramientas/pesado.mjs ejecutar -- pnpm -C web test
node herramientas/pesado.mjs ejecutar -- pnpm -C web build
node herramientas/pesado.mjs ejecutar -- pnpm -C web e2e
```

## Chat y fuentes

El navegador envía JSON al mismo origen, a `/api/chat`. `lib/chat/contrato.ts` valida con Zod los tipos del núcleo sin importarlo. El lector conserva los eventos parciales hasta completar el marco UTF-8. Solo las frases aprobadas reciben un folio. Una cita se ilumina dentro del bloque si el fragmento se encuentra literalmente. La presentación de Markdown admite texto y una lista cerrada de elementos sin interpretar HTML, imágenes ni enlaces arbitrarios.

La copia se consulta con `WEB_BOE_DATABASE_URL` en modo de solo lectura. En páginas generales se indica la actualización más reciente de las normas de la copia. En los folios se utiliza la fila de la norma. Los avisos del núcleo se transcriben completos.

Playwright controla el puerto 3199 durante las pruebas. `recorridos/grabaciones.mjs` sirve los bytes de las tres grabaciones de `fixtures/`. Los tests no necesitan servicios de IA.

## Visor de normas

En `/normas` la búsqueda contrasta las palabras con el título de `source_docs`. No busca en el articulado. La navegación a `/normas/BOE-A-1994-26003?articulo=9` distingue el artículo 9 del 9 bis. Se lee primero el índice ordenado por `copy_position` de esa norma, después el bloque seleccionado por identificador. En la vista independiente la referencia es la última redacción de la copia, sin inferir su aplicabilidad. El folio del chat conserva la aplicada en la respuesta.

En la regla de vigencia las marcas corresponden a redacciones en orden cronológico. La distancia entre marcas no mide días. El rombo identifica la referencia. La comparación parte de la redacción elegida y llega a la de referencia. Se puede leer cualquiera completa. Si la copia no contiene la misma redacción que la cita, el folio mantiene el texto recibido y avisa sin atribuir otra versión.

La consulta local y la prueba de navegador pueden coexistir. Para ello use `pnpm -C web start --hostname 127.0.0.1` con el puerto fijo 3100. Playwright usa exclusivamente el bucle local IPv6 `[::1]` en el mismo puerto y rechaza reutilizar un servidor ajeno.

## Portada y contenido editorial

La demostración pública lee en el servidor la respuesta grabada del alquiler y contrasta sus versiones con la copia local. No envía preguntas ni ofrece como propia una respuesta a lo que escriba el visitante. Los grabados son SVG originales de `componentes/arte/`. Las páginas de aviso legal, privacidad y condiciones son borradores y requieren la revisión del propietario.

El método admite un archivo opcional `web/content/metricas.json`, con un array de objetos `{ nombre, valor, unidad, fecha }`, valor numérico y fecha ISO. Este formato se propone al núcleo para las mediciones autorizadas. Si falta o no es válido, se omite la sección. La ruta de precios necesita tanto `WEB_PRECIOS=1` como planes aprobados en `config/planes.ts`.

Desde `/#ejemplo` se alternan la respuesta de la LAU y la abstención de auditoría. La muestra pública no transfiere el identificador de conversación. «Preparar cita» selecciona el literal y su procedencia sin tocar el portapapeles. La copia solo se intenta al pulsar el botón del diálogo. [Estudio de marketing y diseño](./ESTUDIO.md).

## Preferencias de teclado y límites del buscador

Con la paleta abierta, escriba parte de la orden y pulse Intro o active el botón correspondiente. Intro sin filtro conserva el borrador. El atajo de la barra para enfocar el compositor se activa o desactiva desde la paleta. La cookie de preferencia se llama `atajo_barra`. El atajo no interviene en editores ni en diálogos.

`WEB_BUSQUEDA_TEXTO=0` reserva el selector de ámbito. Mientras no haya proveedor del índice del núcleo, el adaptador tipado de `config/indice.ts` queda sin conexión y no se ofrece el selector. Una petición expresa de texto no se convierte en búsqueda por título.
