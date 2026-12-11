# T38-VERIFICADOR-INVALIDO · Ante una salida inválida del verificador, abstención

Complejidad: baja (un camino de error y sus tests)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Auditorías T16 (P2-3) y A01: en `src/pipeline/verificador.ts` (≈ línea 47), si la salida del verificador no se puede
  parsear (`verificacion === null`), se devuelve `{ responde: true, evidencia: evidence }`: se sigue con **toda** la
  evidencia, lo que apaga en silencio la protección del verificador (D31) justo cuando falla.
- Decisión del coordinador con el advisor (el propietario delegó esta noche): ante salida inválida, **abstención**; el
  otro caso de P2-3 (un fragmento literal pero no pertinente) queda como **límite documentado**, medido por los casos
  SIN_RESPUESTA de las baterías.

## Lo que hay que hacer

1. Salida inválida del verificador → abstención con el motivo **`llm_no_disponible`** y un mensaje propio («el
   verificador devolvió una salida inválida»). **No** `sin_evidencia`: el juez v2 contaría una respuesta mal formada como
   abstención correcta en SIN_RESPUESTA y DEROGADO (el P1-1 de T16 en pequeño). `llm_no_disponible` es uno de los motivos
   técnicos del juez (`ABSTENCIONES_TECNICAS` en `eval/judge.ts`), que invalidan la ejecución en vez de puntuar.
   `verificarEvidencia` debe distinguir «no responde» de «salida inválida» (p. ej. `{ kind: 'salida_invalida' }`, como
   `comprobarImplicacion`), y `run.ts` aplica el motivo.
2. **El mismo motivo para la salida inválida de la comprobación de implicación** (`src/pipeline/run.ts`, rama
   `salida_invalida` de `comprobarImplicacion`), con su propio mensaje, para que ambos caminos se cuenten igual.
3. Actualiza el test que hoy exige seguir con toda la evidencia ante JSON inválido (`tests/pipeline/verificador.test.ts`)
   y añade el de `run.ts`.
4. Documenta el límite del fragmento no pertinente en un comentario junto a la validación del fragmento.

## Archivos que puedes tocar

`src/pipeline/verificador.ts`, `src/pipeline/run.ts` (solo los dos caminos de salida inválida), `tests/pipeline/*`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo. Los tests no dependen del `.git` del repositorio.
- Órdenes (todas a 0), con la salida pegada: `node herramientas/pesado.mjs ejecutar -- pnpm test tests/pipeline`,
  `pnpm typecheck`, `pnpm lint`, `pnpm verificar` en el propio worktree.
- Prohibido llamar a la API de Anthropic o a la red.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
