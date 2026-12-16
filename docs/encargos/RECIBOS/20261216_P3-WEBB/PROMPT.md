# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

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
