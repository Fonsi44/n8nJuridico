# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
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
