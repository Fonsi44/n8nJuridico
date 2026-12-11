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
3. **Candidatas por búsqueda**: `NORMS_PER_SEARCH` sube de 3 a 5 (posiciones 4-5 en 3 casos); la caché ya incluye el
   límite en su clave (`queryHash`). La selección de bloques y el tope de evidencia (`maxEvidence`) no cambian.
4. Nada más cambia (verificador y redactor, igual).

## Archivos que puedes tocar

`src/pipeline/prompts.ts` (solo la parte del planificador), `src/pipeline/run.ts` (solo `relajaciones`, su uso y `NORMS_PER_SEARCH`),
`tests/pipeline/*`, `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo: con el conector de fixtures, la consulta «Estatuto Trabajadores jornada» encuentra el Estatuto tras
  la relajación; el orden de los pasos es el esperado; el prompt dice qué va al título.
- Los tests no dependen del `.git` del repositorio. Órdenes (todas a 0), con la salida pegada: los tests del área,
  `pnpm typecheck`, `pnpm lint`, `pnpm verificar` en el propio worktree.
- **Prohibido llamar a la API de Anthropic o a la red**: el efecto lo mide el coordinador con la evaluación en vivo.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
