# H18-RUTAS-DINAMICAS · La puerta del 85 % de la web funciona con rutas de Next con corchetes

Complejidad: baja (un patrón de Stryker y su prueba real)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- H13 (`6b635c2`) escapa los corchetes de las rutas de Next como `[[]id[]]` (`herramientas/lib/mutacion-web.mjs:46-49`,
  `patronLiteral`). Prueba del coordinador en `main`: `node herramientas/codex.mjs puntuar-web
  'web/app/api/expedientes/[id]/route.ts'` → «web: Stryker no produjo informe (1)» en 21 s. Stryker no reconoce ese
  escape y no muta la ruta, así que la puerta rechazaría casi todo el carril C, cuyas rutas son dinámicas.
- D1-ASUNTOS comprobó que con `*` en lugar de `[id]` Stryker sí incluye la ruta (su RESULTADO, líneas 45-58).

## Lo que hay que hacer

1. Averiguar con Stryker real (versión 10.1.1 de la web) qué forma de patrón incluye exactamente un archivo con
   `[id]` o `[...auth]` en la ruta: barra invertida (`\[id\]`), `?` por cada corchete o comodín de segmento. Usa la que
   incluya ese archivo y no otros, o, si ninguna es exacta, la que menos incluya; la puntuación de cada ruta del lote se
   sigue leyendo del informe (los archivos de más no cuentan).
2. Cambiar `patronLiteral` en consecuencia.

## Comprobación previa

- Rojo actual: `node herramientas/codex.mjs puntuar-web 'web/app/api/expedientes/[id]/route.ts'` → «Stryker no produjo
  informe».

## Archivos que puedes tocar

`herramientas/lib/mutacion-web.mjs`, `herramientas/lib/mutacion-web.test.mjs`, `tmp_codex/RESULTADO.md`.

## Tests

- `mutacion-web.test.mjs`: el patrón de una ruta con `[id]`, `[...auth]` y dos segmentos dinámicos; las comas siguen
  rechazadas.
- Prueba real, menos de 5 minutos: `node herramientas/codex.mjs puntuar-web 'web/app/api/expedientes/[id]/route.ts'`
  produce informe y una puntuación para esa ruta (pégala; puede estar por debajo del 85 %).
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y
  `pnpm verificar --sin-mutantes`.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- El corte del 85 % no cambia. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
