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

# F4-HECHOSC · Llevar al verificador la pregunta y los turnos del usuario
Complejidad: alta (contraste de procedencia en la petición al verificador)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Parte de principal con HECHOSB integrado en `7b5215e`. Lee las decisiones de mesa `/Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/respuestas/20261214-190104-F4-HECHOSB.md` y `/Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/respuestas/20261214-191340-pares-hechos.md`. El instrumento sintético ya observa R efectivamente y valida el cierre SSE. En `src/pipeline/run.ts:369` V solo recibe la pregunta reformulada. La sonda de coordinación observa la petición efectiva y encuentra ocho pares de preguntas distintas con expectativas opuestas y entrada idéntica en V tras normalizar el identificador aleatorio de los delimitadores.

## Lo que hay que hacer

1. Empieza por el rojo en la entrada efectiva que recibe el doble de V a través de `runQuestion`. Construye los ocho pares de la sonda conservando sus dimensiones y oráculos. Comprueba en cada par la igualdad de los pasajes y la diferencia entre las preguntas originales. Aísla las causas con una repregunta con y sin hecho aportado por el usuario, una reformulación con el mismo hecho inventado y un antecedente del asistente con ese hecho. Usa marcadores sintéticos y comprueba su procedencia en el contenido realmente enviado. Conserva los 136 recorridos del diagnóstico integrado.
2. En la invocación a V lleva la pregunta original y los turnos previos del usuario como campos identificables. Mantén su orden y reutiliza el límite de contexto ya aplicado a los turnos del planificador. Representa la pregunta, los antecedentes del usuario y los pasajes como datos con límites que un marcador incluido en su texto no pueda falsear. Los enunciados del asistente y la reformulación quedan fuera de esas fuentes. La recuperación sigue con sus entradas actuales. El cambio se limita a construir y pasar este contexto a V.
3. En las pruebas deterministas, fija el dictamen del doble según marcadores conocidos en la entrada legítima. Comprueba en el punto de llamada que (a) se distingue el hecho aportado en la pregunta, en un turno pertinente del usuario o en el pasaje del caso, (b) la regla general no acredita el hecho ausente, (c) los marcadores de la reformulación o del asistente no llegan como hechos del usuario ni de los pasajes y (d) un marcador en texto no crea una fuente adicional. Con el recorrido real del pipeline, un dictamen ordinario negativo se traduce en `sin_evidencia` y un resultado inválido en `llm_no_disponible`, ambos antes de R. Incluye un caso de regla general con una pregunta general y un positivo con todos los hechos.
4. Mantén la política semántica vigente, los contratos de rutas, las reglas de I y R, el diagnóstico SSE y el almacenamiento. No uses batería, juez, Haiku ni servicios externos. La eventual medición pareada de abstenciones indebidas, cobertura y afirmaciones sin fundamento, con lo peor de tres, queda pendiente de presupuesto y de autorización del propietario. Registra el alcance de la simulación.

## Comprobación previa

Repetido en principal con el guion de coordinación. Rc 0, 136 filas, 8/8 preguntas originales distintas, 8/8 resultados esperados opuestos y 8/8 peticiones a V iguales tras normalizar solo los identificadores aleatorios. El guion usa fuente temporal en memoria y corta la red. Su última línea de salida imprime los recuentos.

```sh
sonda=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/sonda-pares.sh
shasum -a 256 "$sonda"
/bin/zsh -e "$sonda"
```

SHA-256 `1dce1ffaba492bd9af1d8a3dc72ccae71345d7c562dad4cc5c0722fd60df0d7a`. La igualdad observada corresponde al síntoma previo. Las regresiones nuevas comprueban el contenido y la procedencia después del cambio.

## Archivos que puedes tocar

- `src/pipeline/run.ts`
- `src/pipeline/verificador.ts`
- `tests/pipeline/run.test.ts`
- `tests/pipeline/verificador.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Máximo cinco minutos por orden con espera incluida. Sin instalaciones ni lectura de archivos de entorno. Si el envoltorio de producto lo requiere, solo su Postgres temporal local y aislado.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0 GIT_DIR=/nonexistent
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/diagnostico-hechos.test.ts
timeout -k 8 280 pnpm verificar --sin-mutantes
unset GIT_DIR
git diff --check
git diff --cached --check
```

## Aceptación

- Rojo previo y verde posterior. Ocho pares distinguibles en V por la pregunta original o por el turno legítimo que se varía. Misma evidencia en los pares de control, procedencia verificable, separación de abstención ordinaria y fallo técnico, y conservación del cierre SSE sintético. Cero llamadas externas.
- Cita comandos, huellas, rc, recuentos y duración en los apartados Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas de `tmp_codex/RESULTADO.md`. Los resultados solo acreditan transporte y comportamiento determinista del doble.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y continúa con las comprobaciones independientes.
