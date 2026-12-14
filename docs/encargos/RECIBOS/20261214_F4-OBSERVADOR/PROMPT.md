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

# F4-OBSERVADOR · Adaptar el observador integrado a la petición real de V
Complejidad: alta (observación de dos formatos y preservación de los oráculos)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Adenda para el P1 #0146, pendiente de instrucción de coordinación para preparar la reparación. Acumulado de `procedencia-hechos` (original sobre `97191e6`) trasladado al índice del nuevo worktree, SHA-256 del diff indexado `1502b56dd52ced77891032997bc7d83e2f47cbdeeb56bc525ef34f3ed34c965a`. Lee RESULTADO y REVISION en `docs/encargos/RECIBOS/20261214_F4-HECHOSC/`. La revisión de coordinación reproduce 10 fallos y decide NO. El pipeline distingue los ocho pares y el observador de HECHOSB exige a V el formato de R.

## Lo que hay que hacer

1. Actualiza la observación de `eval/diagnostico-hechos.ts:199-211`. En P registra la reformulación efectivamente devuelta por el doble del planificador. Clasifícala con las expectativas existentes. En V interpreta la petición efectiva y coteja la pregunta original, los turnos previos del usuario por orden y cada pasaje con los datos del caso. Coteja su procedencia y contenido con el oráculo del diagnóstico, independiente de la función productiva que construye el mensaje. La verificación del mensaje de R y la observación de su texto efectivo conservan el cotejo íntegro.
2. En `tests/eval/diagnostico-hechos.test.ts:116-125`, conserva las expectativas por canal y la comprobación de formatos de R, I y SSE. Ajusta la comprobación de V a sus campos reales. Verifica los ocho pares opuestos con pasajes iguales. Incluye una alteración adversa de procedencia o contenido en V que el observador deba rechazar, junto al recorrido íntegro positivo. Congela los 136 oráculos vigentes. Sin cambiar las reglas de producto, las salidas simuladas, los oráculos del juez ni el alcance de VERIFICADORB.

## Comprobación previa

Sonda original repetida en `procedencia-hechos`. Rc 1, «Ensayo sintético incompleto». Bloque XML del RESULTADO repetido en memoria. Rc 0, 136/136 oráculos, 68 filas de chat, 8/8 pares distinguibles. SHA-256 de la fuente temporal `17612bbd79cc91bacfcc71dacc020f988d76c01388bebc52bee673f0590b297b`. El cambio del observador temporal sirve de reproducción, con las pruebas nuevas como criterio de aceptación.

## Archivos que puedes tocar

- `eval/diagnostico-hechos.ts`
- `tests/eval/diagnostico-hechos.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Máximo cinco minutos por orden con espera incluida. Sin archivos de entorno en raíz o web, red externa ni gasto. Solo Postgres temporal local del envoltorio cuando corresponda.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/eval/diagnostico-hechos.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

## Aceptación

- Rojo previo y verde posterior. Sin fallos focales ni generales. 136 oráculos íntegros, ocho pares con su diferencia comprobada en V y evidencia idéntica dentro del par, observación de reformulación desde P y de redacción efectiva desde R. La alteración de V se detecta y el cierre SSE se conserva.
- Registra rc, duración, huellas y recuentos en Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas de `tmp_codex/RESULTADO.md`. La prueba acredita la simulación determinista.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y continúa con las comprobaciones independientes.

## Comprobaciones del acumulado

El índice inicial incluye cuatro archivos de HECHOSC, de solo lectura y sin cambios adicionales. Comprueba su identidad al terminar. No alteres código productivo. Ejecuta también por separado para cada una de las tres fuentes src/pipeline/run.ts, src/pipeline/verificador.ts y eval/diagnostico-hechos.ts la orden siguiente, sustituyendo la ruta y guardando cada informe por separado bajo tmp_codex. Umbral del 85 % por fuente sin contar tiempos agotados. Si se agota, deja constancia de la cobertura pendiente y continúa con las demás.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 GITHUB_ACTIONS=false pnpm mutar --mutate src/pipeline/verificador.ts
```
