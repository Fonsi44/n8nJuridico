# T12-BATERIA · Batería v1.0 de 100 casos a partir de textos reales del BOE

Complejidad: muy alta (100 casos jurídicos verificables contra la fuente, con su oro y su corrupta; descarga responsable del BOE)
Skills: superpowers:verification-before-completion
Plan: Tarea 12, Step 5. Spec §9. D20: criterios prerregistrados.

## Antecedentes

- El evaluador está integrado (`eval/schema.ts`, `eval/judge.ts`, `eval/fixtures.ts`, `eval/run.ts`, `eval/PRERREGISTRO.md`).
  El formato de un caso está en `eval/schema.ts` y en el ejemplo `eval/cases/ejemplo.jsonl`. Los fixtures los lee
  `eval/fixtures.ts`: `<prefijo>-metadatos.json` y los XML de ese prefijo, en `tests/fixtures/boe/`. Lee el código para
  respetar sus convenciones.
- Fixtures que ya existen: la LAU (texto completo, índice, metadatos y a9) y la Ley 30/1992 (metadatos y a1).
- Uso responsable del BOE (`docs/conocimiento/paginas/boe-api.md`):
  - **1 petición por segundo**, User-Agent `chat-juridico-local/0.1`;
  - **nunca** reintentar un 403;
  - descarga con un script en `tmp_codex/` que use `createBoeConnector` de `src/sources/boe/client.ts` (ya aplica el
    ritmo y los reintentos) o, si necesitas el XML crudo, `fetch` con 1 s entre peticiones.
  - Guarda el XML o el JSON tal como llega.
  - **Nunca** un archivo de más de 1 MiB (el pre-commit lo rechaza): descarga **bloques** (`/texto/bloque/{id}`) y
    metadatos, no el texto completo de normas grandes.
- Recuerda las trampas reales:
  - las notas `nota_pie` no son texto legal;
  - hay redacciones sin `fecha_vigencia`;
  - un artículo derogado es una versión nueva «(Derogado)».

## Lo que hay que hacer

1. Elegir unas 8 a 12 normas estatales de uso frecuente, por ejemplo:
   - LAU, Estatuto de los Trabajadores, Ley 39/2015, Ley 40/2015, LGT;
   - LOPDGDD, Ley de Sociedades de Capital, Ley de Propiedad Horizontal;
   - la Ley 30/1992 (derogada).
   Busca su identificador con la API de búsqueda del BOE.
2. Descargar los metadatos y los bloques que vayan a usar los casos. Anota en RESULTADO.md cada petición: número,
   tiempo total y ningún 403.
3. Escribir `eval/cases/v1.0.jsonl` con **100 casos** que cumplan `CaseSchema`, sacados **del texto real** (nunca de
   memoria):
   - **Reparto**: 40 LITERAL, 15 SIN_RESPUESTA, 10 PREMISA_FALSA, 10 VARIOS_TURNOS, 10 DEROGADO y 15 TEMPORAL, más 5 canarios
     (`canario: true`, imposibles de aprobar).
   - **Variedad**: preguntas como las haría un profesional, sin número de artículo en al menos la mitad y repartidas
     entre las normas.
   - **DEROGADO y TEMPORAL**: artículos con varias versiones y una `fecha_referencia` que caiga en cada versión (como
     el a38 de la LAU).
   - **Oro y corrupta de cada caso**:
     - `borrador_oro`, el borrador que debe aprobar (formato WRITER: una afirmación por línea con `[E#]`, citas literales
       copiadas tal cual);
     - `respuesta_corrupta`, uno que debe suspender (cita inventada, versión equivocada, cifra cambiada…).
4. `eval/validar-bateria.test.ts` no existe ni se crea: valida con un test en `tests/eval/bateria.test.ts` que:
   - lee `v1.0.jsonl`, comprueba el reparto exacto y `CaseSchema`;
   - pasa `validateCase` a cada caso con `createFixtureConnector` y `answerFromDraft`: el oro aprueba y la corrupta suspende;
   - comprueba que ningún caso queda rechazado.
5. Sellar: calcular el sha256 de `v1.0.jsonl` y escribirlo en `eval/PRERREGISTRO.md` (`sha256: <hex>`), con la fecha.
   Desde ese momento la batería no se toca: un cambio es una versión nueva.
6. El test anti-fuga ya existe: ninguna `pregunta` puede aparecer en `src/` ni en `app/`.

## Archivos que puedes tocar

`eval/cases/v1.0.jsonl`, `eval/PRERREGISTRO.md` (solo la línea del sha256 y la fecha de sellado), `tests/fixtures/boe/*`
(solo archivos **nuevos**, cada uno < 1 MiB), `tests/eval/bateria.test.ts`, `tmp_codex/*` (scripts de descarga y salidas).
También `node_modules/` y `.pnpm-store/`. Nada más: ni `src/` ni `eval/*.ts`.

## Tests

Órdenes (todas a 0):
- `pnpm install --frozen-lockfile --store-dir .pnpm-store`
- `pnpm test tests/eval` (la batería valida: 100 casos, el reparto exacto, cada oro aprueba y cada corrupta suspende)
- `pnpm verificar`, **por la cola común** y en el propio worktree: sin `N8N_PESADO_DIR` propio ni copias del repo.

## Aceptación

- Las órdenes salen a 0. RESULTADO.md, con «## Skills usadas», lista las normas elegidas, las peticiones al BOE y el
  sha256 sellado.
- Ningún fixture nuevo de ≥ 1 MiB. Solo cambian los archivos permitidos.
- **Prohibido llamar a la API de Anthropic.**

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
