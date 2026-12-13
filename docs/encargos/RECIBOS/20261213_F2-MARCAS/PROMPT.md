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

# F2-MARCAS · Marcar adiciones y supresiones sin perder el texto de ninguna redacción

Complejidad: alta (algoritmo de diferencias acotado y propiedades de reconstrucción literal)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion, superpowers:systematic-debugging

## Antecedentes

- Primera parte de F2-COMPARADOR, separada por coordinación el 13/12/2026. Plan 5 `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:14-31,54-62`, plan de empresa `docs/empresa/plan-de-empresa.md:112-113,151` y D5, D7, D33, D34 en `docs/DECISIONES.md`. `rg -ni 'marcas accesibles|F2-COMPARADOR' docs/` fija la comparación de versiones. `pjm search "F2-MARCAS"` y `pjm search "Myers"` sin coincidencias. Lee `docs/conocimiento/paginas/trampas-encargos.md`.
- `web/lib/boe/diferencias.ts:3-12` fija el tope de 1800 ediciones y la alternativa de mostrar los dos textos completos. `web/componentes/normas/Regla.tsx:106-152` ya muestra cambios visuales. `diff` es dependencia de `web/package.json:27`. Esta función del núcleo es pura, sin añadir dependencias ni importar la web. `package.json:49,62` y `tests/core/propiedades.test.ts:1-16` ya ofrecen fast-check y semilla reproducible.

## Lo que hay que hacer

1. Empieza por `tests/comprobador/marcas.test.ts`. Registra el rojo por función ausente. Después implementa en `src/comprobador/marcas.ts` la función pura `marcarCambios(original:string,comparada:string):Marca[]`. Exporta `Marca` como unión discriminada `{tipo:'igual',etiqueta:'Sin cambios',texto:string} | {tipo:'suprimido',etiqueta:'Texto suprimido',texto:string} | {tipo:'añadido',etiqueta:'Texto añadido',texto:string}`.

2. Tokeniza ambos textos con `texto.match(/\s+|\S+/g) ?? []` por instrucción de coordinación. Compara los tokens literales, sin normalización, recorte, conversión de saltos, cambio de mayúsculas ni interpretación de etiquetas. Aplica Myers con coste de una edición por token insertado o suprimido. Sustituir un token por otro son dos ediciones. El tope de 1800 es la suma de tokens suprimidos y añadidos del camino mínimo. En caso de empate de alcance en Myers prefiere suprimir, tanto al avanzar como al reconstruir. Guarda solo las diagonales necesarias para reconstruir el camino. No reserves una tabla del producto de las longitudes.
3. Hasta 1800 ediciones inclusive, entrega un camino mínimo y determinista. Conserva los tramos comunes, incluso los interiores. Un tramo de sustitución es la secuencia maximal de tokens no iguales entre dos tramos `igual` o delimitada por un extremo del texto. Dentro de cada tramo emite primero todos los suprimidos y después todos los añadidos, cada grupo en su orden original. Concatena marcas contiguas del mismo tipo. Sin segmentos vacíos, HTML ni marcas basadas únicamente en color. Al superar 1800, interrumpe la búsqueda y devuelve el original completo como suprimido y la otra redacción completa como añadida, sin conservar prefijos o sufijos comunes en esa alternativa. El límite se refiere a ediciones, no al número de caracteres ni a la longitud total del texto.
4. Si ambos textos están vacíos devuelve `[]`. Si solo uno está vacío devuelve el otro entero, con su tipo de adición o supresión. Dos cadenas no vacías idénticas dan una sola marca `igual`. Los espacios existentes son texto literal para este algoritmo. El estado jurídico `sin_texto` corresponde a F2-COMPARADOR y no se calcula aquí.

## Comprobación previa

- En `main` (`f2dd128`), `rg -n 'marcarCambios|comprobador/marcas|\bMyers\b' src tests` dio rc 1. Ejecuté `node -e 'for(const s of ["","A  B\r\nC","rúbrica 🖊️"]) {const t=s.match(/\s+|\S+/g)??[];console.log(t.length, t.join("")===s)}'` y obtuve `0 true`, `5 true` y `3 true`.
- Con `node -e 'for(const s of ["ancla"+" x".repeat(900),"ancla"+" x".repeat(900)+" "])console.log(s.match(/\s+|\S+/g).length-1)'` observé 1800 y 1801 inserciones sobre «ancla». Cada repetición añade dos tokens. El espacio final suma uno.

## Archivos que puedes tocar

`src/comprobador/marcas.ts`, `tests/comprobador/marcas.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Prueba los tres pares tipo y etiqueta, vacíos, textos iguales, cambio al inicio, en medio y al final, dos cambios con tramo común interior, tokens repetidos, cambios únicamente de signos o espacios, tildes, saltos CRLF, emoji y etiquetas literales. Exige secuencias exactas de marcas solo cuando hay un único camino. Si hay empate, comprueba el determinismo con dos ejecuciones, la reconstrucción y el orden de cada sustitución. En la frontera observada, a 1800 debe quedar «ancla» como igual y a 1801 deben aparecer únicamente dos marcas completas. Repite al invertir las entradas. Cubre también el tope por diferencias de contenido con el mismo número de tokens.
- Usa `test.prop` y `fc` de `@fast-check/vitest` con la semilla de `tests/core/propiedades.test.ts:9-10`. Para cualquier par, quitar lo añadido y concatenar reproduce exactamente el original. Quitar lo suprimido reproduce la comparada. Comprueba determinismo, ausencia de marcas vacías y de tipos iguales adyacentes. Para entradas cortas contrasta el coste de edición con un oráculo independiente de subsecuencia común máxima solo en el test.
- `GIT_DIR=/nonexistent pnpm test -- tests/comprobador/marcas.test.ts`, `pnpm verificar --sin-mutantes` y `pnpm mutar --mutate src/comprobador/marcas.ts`.

## Aceptación

- Órdenes a cero y ≥ 85 % de mutación en la fuente (regla 8g). Reconstrucción literal en ambos sentidos, límite probado y etiquetas de texto accesibles. Sin BD, red, dependencias nuevas, cambios de web ni archivos fuera del alcance. RESULTADO dirá que la web usa `diffWordsWithSpace` y que sus fronteras de edición no son comparables con las de estos tokens. Separa las propiedades de texto de la selección de vigencia y de la comprobación visual, que no se realizan aquí.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
