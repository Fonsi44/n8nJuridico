# P3-WEBB — Descargar en Word el informe de la muestra de alquiler

Complejidad: media (ruta pública de exportación, contenido documental y cotejo de la copia)
Carril: E
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Continúa P3-WEB del Plan 8. El primer corte, `28a784a`, entrega la ficha del alquiler ficticio en portada, el contraste de la cita y su informe TXT. La revisión de `docs/encargos/RECIBOS/20261214_P3-WEB/REVISION.md` dejó Word como continuación explícita. Lee esa revisión, el Plan 8 y la guía de Route Handlers en `node_modules/next/dist/docs/` de la instalación web.

La portada construye la ficha con `leerEjemplo` y `casoAlquiler`. `textoInforme` ya fija lo que se exporta. La ruta del comité en `web/app/metodo/confianza/comite/route.ts` es un precedente de respuesta pública de descarga. El proyecto tiene DOCX y un lector de archivos Word para pruebas. El objetivo es una descarga de la misma muestra fija. Explicar la fecha, relevo profesional, coste y estado histórico siguen como entregas separadas.

## Lo que hay que hacer

1. Empieza por una prueba roja del enlace Word junto al TXT en la ficha que la portada muestra cuando hay una cita cotejable. Añade el enlace accesible con nombre que indique Word y sin precarga. No se ofrece descarga si la ficha no se puede formar. Conserva el TXT y sus pruebas.
2. Implementa un GET bajo `/metodo/muestra-alquiler/word`. En servidor vuelve a obtener la misma muestra y construye su ficha con los lectores de la portada. Devuelve 404 sin adjunto si no se puede obtener una ficha válida, sin exteriorizar fallos internos. Si falta solo la identificación de una redacción en la copia y la ficha sigue siendo válida, conserva la cita y su enlace oficial con el aviso existente. El GET usa la muestra fija y el servidor prescinde de texto, identificadores y URL aportados por el visitante.
3. Genera un .docx válido con la biblioteca instalada. Reutiliza `textoInforme` como fuente de contenido del Word y conserva sus apartados en el mismo orden, con párrafos legibles, acentos y saltos. Debe contener el borrador, la cita y su límite, las fechas y sus avisos cuando falten, disposición, crédito, enlace oficial, ruta relativa y advertencia cuando aplican y preguntas pendientes. Entrega MIME de DOCX, adjunto de nombre fijo `informe-alquiler.docx`, `nosniff`, `Cache-Control: private, no-store` y `X-Robots-Tag: noindex, nofollow`. Mantén este recurso fuera de la generación estática y no escribas el resultado en disco ni añadas estado.
4. Prueba el GET productivo con el empaquetador real y abre `word/document.xml` mediante el lector `leerWord` de pruebas. Comprueba contenido, estado, cabeceras, 404 por muestra ausente y ficha válida con sello ausente o redacción distinta. Reutiliza la grabación sintética de la prueba de portada y sus dobles del borde de lectura para las variantes. Añade un caso real de lectura de la copia desde Postgres de pruebas, en base de pruebas o esquema aleatorio aislado y con timeout de 30 s. Siembra solo las columnas que leen `leerBloque` y `actualizacion` con los datos públicos de la prueba de portada. Usa el lector y la ruta reales con la URL de esa copia, cierra el pool y retira el aislamiento al terminar. Mantén las pruebas sin invocar el núcleo ni servicios externos ni datos privados.

## Comprobación previa

La ficha en `web/componentes/CasoAlquiler.tsx` ofrece TXT. La ruta Word propuesta no existe. Node resolvió el empaquetador DOCX y el lector de ZIP desde el paquete web. El contraste usa la grabación que consume la portada y dos consultas de solo lectura contra la copia BOE. La prueba existente cubre sello ausente, publicación distinta y errores en el lector.

## Tests

- `pnpm -C web test pruebas/portada-publica.test.tsx pruebas/caso-alquiler-word.test.ts`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/metodo/muestra-alquiler/word/route.ts,componentes/CasoAlquiler.tsx` con las fuentes que cubra la puerta vigente

## Archivos que puedes tocar

- `web/app/metodo/muestra-alquiler/word/route.ts`
- `web/componentes/CasoAlquiler.tsx`
- `web/pruebas/caso-alquiler-word.test.ts`
- `web/pruebas/portada-publica.test.tsx`
- `tmp_codex/RESULTADO.md`

## Aceptación

La portada ofrece el Word de la ficha válida sin alterar TXT. El adjunto abre como Word y reproduce el contenido del informe y las limitaciones de su procedencia. Una ficha ausente devuelve 404 sin adjunto. Registra el rojo, el verde, la prueba de lectura de Postgres real, el build y al menos el 85 % de mutación por fuente incluida en la puerta.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
