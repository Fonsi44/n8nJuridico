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

# F4-HECHOSB · Observar la redacción efectiva y exigir un flujo SSE completo
Complejidad: alta (traza de auditoría en dos canales y encuadre del evento final)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Continúa `docs/encargos/RECIBOS/20261214_F4-HECHOS/ENCARGO.md` y su REVISION. Conserva el acumulado de `diagnostico-hechos` sobre `2f684cc`, índice SHA-256 `fbafd33c08ddcd3de026a66acee5084cbf837882ebab8366cce07c0e94f3769f`, igual al diff del recibo. Los defectos #0134 y #0135 afectan al instrumento sintético. Se mantienen los contratos de chat, evaluación, auditoría y juez.

## Lo que hay que hacer

1. TDD, #0134. En `eval/diagnostico-hechos.ts:193-209,217-232`, toma el texto efectivo en el punto donde el doble devuelve R. Contrasta el cuerpo enviado a I con ese texto y sus citas. Distingue la decisión de auditoría que deja avanzar de la que corta antes de I, conforme a `src/pipeline/run.ts:311-318`. La expectativa de que I se ejecuta exige que el recorrido observado alcance ese paso y que su configuración lo habilite. Comprueba que la traza, los eventos y el resultado concuerdan con la decisión y el texto efectivo. Conserva el rechazo ante incoherencias reales. En ambos canales prueba dos cambios únicamente en el retorno R con implicación activa. Al devolver solo la regla citada, el instrumento reconoce el texto realmente enviado a I y el sentido que resulte. Al devolver «Sí, puede.» sin cita, reconoce el corte por auditoría sin petición a I y conserva la fila de abstención. No adoptes el borrador esperado como dato observado ni uses un único resultado final como prueba de que ocurrió un paso.
2. #0135. En `eval/diagnostico-hechos.ts:154-163` verifica el delimitador final crudo del protocolo de `src/server/sse.ts:2-4` antes de recortar o separar. Exige un único evento final completo y conserva el cotejo con progreso y con `appendExchange`. Prueba quitar el último salto aunque el JSON siga completo, truncar el cuerpo y conservar un flujo íntegro como positivo. Ningún diagnóstico parcial si el flujo queda incompleto.
3. Mantén los 136 recorridos del caso base y el oráculo independiente. Las dos reparaciones se limitan a datos y dobles sintéticos del diagnóstico. Sin tocar rutas de producto, datos o batería, ni hacer llamadas reales. Los recuentos del diagnóstico describen los ejemplos sintéticos.

## Comprobación previa

Repetido el bloque de `tmp_codex/salidas/f4-hechos-independiente.md:91-123`, SHA-256 `e4509e5de683d7d31c400551b3bacfcf01fc1d75b76cb03671adeeece95eaefe`. Solo compila perturbaciones en memoria. Sobre el índice de HECHOS, `base 136`, `regla Ensayo sintético incompleto`, `sinCita Ensayo sintético incompleto`, `sseTruncado 136`. El bloque informa esos resultados con rc 0. Conserva el positivo y la perturbación equivalente en las regresiones. Si cambia un ancla textual del guion, verifica que el nuevo test ejerce efectivamente la misma perturbación.

```sh
d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas
shasum -a 256 "$d/f4-hechos-independiente.md"
sed -n '91,123p' "$d/f4-hechos-independiente.md" | /bin/zsh -e
```

## Archivos que puedes tocar

- `eval/diagnostico-hechos.ts`
- `tests/eval/diagnostico-hechos.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Usa solo el Postgres Docker local temporal del envoltorio cuando corresponda. Máximo cinco minutos por orden con la espera de la cola incluida. Ejecuta las regresiones automáticas de HECHOS con sus lecturas internas normales.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/diagnostico-hechos.test.ts tests/eval/run.test.ts tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts tests/eval/judge.test.ts tests/pipeline/implicacion.test.ts tests/server/chat.test.ts tests/server/limite-entrada.test.ts tests/salida/arquitectura.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/diagnostico-hechos.ts
git diff --check
git diff --cached --check
```

## Aceptación

- Rojo previo y verde posterior. Ambos cambios de R se observan correctamente y el truncamiento SSE se rechaza sin filas parciales. Conserva las 136 filas de base, 68 por canal, 16 P0 por canal, cuatro pares de conclusiones opuestas aprobadas y cuatro rechazos genéricos, con cero red.
- Focal, general y mutación íntegra ≥85 % sobre la fuente final, con los siete estados y las dos tasas del encargo anterior. Si necesitas tramos por el límite de tiempo, coteja cada clave contra el conjunto instrumentado de la fuente final, incluidos los mutantes multilínea.
- Actualiza `tmp_codex/RESULTADO.md` con Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, huellas, rc, recuentos, duración y controles pendientes.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y continúa con las comprobaciones independientes.
