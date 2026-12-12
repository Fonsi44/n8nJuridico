# n8nJuridico — plan

> Editable **intent** file: ideas + plans — what we *mean to do*.
> This is NOT the event log. `events.jsonl` -> `summary.md` records what
> *happened*; this file records what we *intend*. The AI reads it at
> session start and edits it directly (like `PROJECT_MAP.md`): add ideas
> and plans, check items off, move done work down to Shipped. Plans are
> never logged as events.

## Ideas
_Loose thoughts, not yet committed to._

## Active plans
_What we're working toward now. Use `- [ ]` / `- [x]` checklists._

Plan 1 en modo automático (el propietario: «ejecuta el plan completo hasta que te diga parar»). Paralelizar al máximo sin solapes.
- [x] T1-T11 integradas; chat funcionando de punta a punta (docs/evidencia/2026-12-11-primera-respuesta.md)
- [x] T12 juez integrado (judge.ts al 68 % en Stryker: no medir con él hasta T12-JUEZC)
- [ ] T12-JUEZC (en curso): tests del juez hasta ≥ 90 % de Stryker (solo tests/eval/)
- [ ] T12-BATERIA (terminado, por auditar): 100 casos de textos reales del BOE y sellado del sha256 en eval/PRERREGISTRO.md
- [x] Cablear `pnpm eval` (eval/run.ts con createRunQuestion real y createFixtureConnector) y ejecutarlo con Haiku (tope de 5 €)
- [ ] v1.1 es ahora conjunto de desarrollo (T14 y T15 se diseñaron con sus fallos); «la v1 aprueba» (6ef8d35) RETIRADO: una sola ejecución. Decidir con 3 ejecuciones según la regla escrita en docs/evidencia/2026-12-11-eval-v1.1.md
- [ ] Afirmación final: batería v1.2 nueva y sellada, una sola medición con la configuración congelada (pendiente de que decida el propietario)
- [ ] T13 verificador (3.ª llamada opcional, desactivado por defecto): medir v1.1 con y sin verificador; adoptarlo solo si mejora (propietario: «prueba el verificador cuando tengas la evaluación corregida»)
- [ ] Verificación final del plan (pnpm verificar, test:live, eval) y anotar resultados en docs/evidencia/
- [ ] Clave de Anthropic: Llavero `anthropic-api-key-n8njuridico` → .env.local (hecho); Postgres: `docker-compose up -d db` + `pnpm db:migrate`

## Next
_Queued, but not started._

- [ ] Chat de pruebas como artefacto de claude.ai (solo hasta tener el producto): comprobar el CORS de la API del BOE
  desde el navegador y las capacidades del artefacto (describe_capabilities); el núcleo puro (vigencia, citas y
  auditoría) se empaqueta en la página; el LLM, con la cuenta de cada probador; el propietario comparte el enlace.

- [ ] Al retomar el plan: adaptar spec y plan a D9/D12 (solo Haiku; sin LM Studio ni qwen; advisor apagado por defecto):
  Global Constraints, .env.example (T1 ya integrada), T7 (proveedores), T12 (evaluación) y spec §5.4/§10.

- [x] D28: toda norma con su hook (como cli_reglas.py de corpushonduras): inventario de reglas de CLAUDE.md y de las CLIs, y un gancho por regla.
- [x] Cola de trabajos pesados con margen del 15 % (H01-PESADO, 04a2526) y su gancho.

- [x] T02 (Tarea 2 del plan, a4f2a32). Comprobar en su recibo lo que solo un encargo real puede probar:
  Codex arranca con 0 MCP por el app-server (META y log), descubre `.agents/skills` (RESULTADO
  «## Skills usadas») y `pjm brief` le funciona desde el sandbox apuntando al repo principal.
- [x] D13 y D14 fusionadas (DECISIONES en 23/30).

## Someday / maybe

## Shipped
_Move completed plans here so the top stays about the future._

- [x] Fase A (D6, D10, D16-D18), fase B (D19, D20), D24 y Tarea 1 integrada (cce19aa) — 2026-12-11
- [ ] Tras integrar T21: ajustar el gancho de cierre (D33) para que no bloquee mientras haya encargos de corrección o auditoría en curso (lo pidió el propietario)
- [ ] Ganchos o tests para las reglas de «Medir y afirmar» (D28): informe con identificador y sin sobrescribir (juez v2), estimación de coste antes de lanzar, comprobar antes de lanzar
- [ ] Tras integrar T21: encargo herramientas/mutantes.mjs (informe JSON de Stryker → encargo de supervivientes por archivo) y herramientas/ bajo Stryker con el command runner (propietario: «sí, encarga mutantes.mjs cuando acabe T21»)
- [ ] Tras integrar T26: encargo T27-KNIP. Quitar la dependencia openai (resto de qwen, D9), configurar knip para eslint (typescript-eslint) y el binario pjm, dejar de exportar tipos sin uso (SentenceVerdict, Intento, MotivoAbstencion) y meter `pnpm sin-usar` (knip) en `pnpm verificar`, que hoy no lo ejecuta
- [ ] Pre-push (T21, P2-13): rechaza el push con cualquier archivo sin comitear, y con encargos en curso siempre hay recibos sin comitear. Cambiarlo para verificar el árbol del OID enviado en un worktree temporal (`git worktree add --detach`) sin exigir que el directorio esté limpio
- [ ] Plan 2: EUR-Lex SOAP. Alta aceptada el 2026-12-11; credenciales ya guardadas (Llavero eurlex-webservice-n8njuridico y .env.local)
- [ ] Orden acordado con el advisor (propietario: «adelante con ese plan, consulta antes a tu advisor»):
  1. Terminar la cadena (T24, T25) e integrar T23; comitear recibos y revisiones (T20, T23 a T26).
  2. Comitear `.codex/config.toml` (writable_roots de la cola: arregla el EPERM de Codex, repetido de T18 a T26).
  3. Arreglar el pre-push: verificar el árbol del OID en un worktree temporal. Después push y CI en verde (la CI con Postgres aún no ha corrido).
  4. Volver a ejecutar las reproducciones de T16 (`../n8nJuridico-wt-auditoria/tmp_codex/*.ts`) contra main: los P1 cerrados = ya no se reproducen.
  5. `pnpm mutar:herramientas` sobre main; comprobar a mano 3 supervivientes (uno en auditoria.mjs); `mutantes.mjs` → 3 encargos disjuntos con triaje (muerto → borrar; equivalente o texto → lista justificada; hueco → test de comportamiento; prohibido fijar textos). Orden: normas, ganchos, auditoria, codex, pesado, limites; linea y ayuda al final. Solo el coordinador toca stryker.herramientas.json y package.json.
  6. Antes de medir IMPLICACION: prueba de contradicciones (oros con la conclusión invertida, Haiku real, tasa de detección y de falsas retiradas), anotada en PRERREGISTRO.md con el juez v2.
- [ ] Escala (propietario, 2026-12-12): miles de preguntas a la vez contra NUESTRA base, no contra el BOE. (1) Búsqueda local con la copia y el índice (T56/T57); el BOE solo para sincronizar. (2) Evaluador con casos en paralelo (3-4) y el limitador del BOE compartido mientras la búsqueda siga en el BOE; declarar la concurrencia en el prerregistro antes de usarla y vigilar 429 del modelo. (3) Prueba de carga concurrente sobre Postgres y el chat.
