# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Sin MCP (D22): todo por CLI. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. Salidas de más de ~20 líneas (tests, logs, JSON): redirígelas a tmp_codex/salidas/<nombre>.txt y lee solo
    lo necesario con grep, head o tail. No vuelques salidas enteras.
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

# T44-BUSQUEDA · El título solo lleva el nombre de la norma; el tema se busca en el texto

Complejidad: alta (decide qué normas encuentra el chat; la cobertura en vivo depende de ello)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Primera réplica en vivo (`eval/resultados/2026-12-11T21-33-51.166Z-…-r1.json`): cobertura del 41 %. En 25 de 30 casos
  respondibles acabados en `sin_evidencia`, la norma correcta **no estaba entre las candidatas**.
- **Causa comprobada por el coordinador contra la API real del BOE**: el planificador mete palabras del **tema** en
  `tituloWords` (p. ej. «Estatuto Trabajadores jornada»), y el título de la norma no las contiene:
  - `titulo:Estatuto and titulo:Trabajadores and titulo:jornada` → **0 resultados**;
  - `titulo:Estatuto and titulo:Trabajadores and texto:"jornada"` → el Estatuto (`BOE-A-2015-11430`) en la **posición 1**;
  - igual con `titulo:procedimiento and titulo:administrativo and texto:"días hábiles"` → `BOE-A-2015-10565` en la 1.
- `relajaciones` (`src/pipeline/run.ts:75`) quita frases del texto pero conserva todas las palabras del título, y solo al
  final deja la primera palabra del título.
- El prompt del planificador (`src/pipeline/prompts.ts:10`) dice «usa palabras sueltas en tituloWords y frases exactas
  en textoPhrases», sin decir qué va al título.

## Reproducción de los 25 fallos contra el BOE real (coordinador, `tmp_codex/replay25.py` y `tmp_codex/replay-sin-oraculo.py` en `main`)

- **Forma actual** (todas las palabras en `titulo`): 0 resultados siempre que la consulta lleva una palabra del tema.
- **Forma corregida con oráculo** (palabras del nombre de la norma esperada en `titulo`, el resto en `texto`): en 21
  casos alguna consulta nombraba la norma; posición 1-3 en 18 y 4-5 en 3. En 3 casos no la nombraba (solo texto:
  posiciones 1, 12 y 29; el BOE ordena por fecha de actualización, doc. de la API, p. 3) y en 1 no aparece nunca. Es
  una **cota superior**: separa las palabras usando el título de la norma esperada y usa palabras sueltas, no frases.
- **Sin oráculo** (el paso de solo título de la réplica, pasando al texto las últimas palabras del título de una en una
  hasta que haya resultados): en 22 casos con ese paso, la norma esperada queda en la posición 1-3 en 12, en la 7-8 en
  5 y no aparece en 5.
- Las candidatas equivocadas de la réplica salen del último paso de `relajaciones` (solo la primera palabra del título,
  p. ej. «Estatuto» o «procedimiento»): devuelve las normas más recientes con esa palabra.

## Lo que hay que hacer

1. **Planificador**: `tituloWords` lleva **todas las palabras significativas del nombre de la norma** cuando la pregunta
   la nombra o se puede inferir con seguridad, y **solo** esas; el tema va a `textoPhrases`. Debe intentar siempre
   nombrar la norma. (Los ejemplos de esta sección son solo para ti: el prompt no puede usar ninguna norma de
   `eval/cases/*`.)
2. **Relajación determinista** (`relajaciones`), sin saber qué palabras son del nombre: (a) la consulta del plan;
   (b) sin las frases del texto, de una en una; (c) si sigue sin resultados, se pasan al texto las **últimas** palabras
   del título de una en una (el título conserva al menos una). Se elimina el paso de «solo la primera palabra del
   título» y **no** se añade ningún paso solo por texto (ordenado por fecha, trae normas ajenas). Si el plan no trae
   palabras de título, su consulta se respeta tal cual. Máximo 6 pasos por búsqueda, para acotar las peticiones al BOE: (a) siempre, (b) como mucho 2 pasos (quitando
   las últimas frases) y (c) como mucho 3 pasos; así la red de seguridad (c) nunca se pierde por el tope.
3. **Candidatas por búsqueda**: `NORMS_PER_SEARCH` **no cambia** (3): con `MAX_NORMS = 5`, un límite de 5 llenaría las
   candidatas con la primera búsqueda y las demás búsquedas del plan no se harían.
4. Nada más cambia (verificador y redactor, igual).

## Archivos que puedes tocar

`src/pipeline/prompts.ts` (solo la parte del planificador), `src/pipeline/run.ts` (solo `relajaciones` y su uso),
`tests/pipeline/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- El conector de fixtures (`eval/fixtures.ts`, `search`) exige todas las palabras del título en el título y las frases
  en el texto, como el BOE; pero con el código actual el último paso («Estatuto» solo) también encontraría el Estatuto,
  así que el test en rojo debe comprobar **las consultas enviadas** (un conector que las registre, dentro del test) o
  usar un conjunto de fixtures en el que «solo la primera palabra» devuelva antes otra norma. Debe verse fallar con el
  código actual.
- Primero en rojo: con el conector de fixtures, la consulta «Estatuto Trabajadores jornada» encuentra el Estatuto tras
  la relajación; el orden de los pasos es el esperado; el prompt dice qué va al título.
- Los tests no dependen del `.git` del repositorio. Órdenes (todas a 0), con la salida pegada: los tests del área,
  `pnpm typecheck`, `pnpm lint`, `pnpm verificar` en el propio worktree.
- **Prohibido llamar a la API de Anthropic o a la red**: el efecto lo mide el coordinador con la evaluación en vivo.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (dos huecos en `relajaciones`, confirmados por el coordinador con `tmp_codex/sonda-relaj.ts`)

1. **Se pierde la consulta de solo título con tres o más frases**: `relajaciones(['a','b'], ['f1','f2','f3'])` da
   «a b + f1,f2,f3», «a b + f1,f2», «a b + f1» y salta a «a + b» sin pasar nunca por «a b» sin frases. La redacción del
   tope (2 pasos en (b)) era mía y estaba mal. **Arreglo**: (b) quita la última frase y luego **todas** (termina siempre
   en la consulta de solo título); como mucho 2 pasos: «sin la última» y «sin ninguna» (si solo hay una frase, un paso).
2. **Los planes solo por texto perdieron toda relajación** (`if (tituloWords.length === 0) return pasos`): el código
   anterior quitaba frases de una en una y el prompt nuevo pide dejar el título vacío si no se sabe la norma. **Arreglo**:
   también en esos planes, (b) quita la última frase (un paso), nunca hasta una consulta vacía; no hay paso (c).
3. **Tests en rojo primero**: `relajaciones(['a','b'], ['f1','f2','f3'])` contiene «a b» sin frases antes de cualquier
   paso de (c); `relajaciones([], ['f1','f2'])` da dos pasos («f1 f2» y «f1»); con un título de una palabra y tres
   frases, la consulta de solo título está. Mantén el tope de 6 pasos.
