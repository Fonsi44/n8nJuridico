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

# H16-GANCHOSE — Garantizar la respuesta y la recuperación del supervisor PreToolUse

Complejidad: alta (plazo del protocolo, inicialización aislada, concurrencia de recordatorios y gestión de procesos)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0153 y los cuatro hallazgos de `tmp_codex/salidas/h16c-revision.md`. Antecedente H16-GANCHOS `1f553cb`. Lee `docs/encargos/RECIBOS/20261215_H16-GANCHOSC/ENCARGO.md`, `RESULTADO.md` y `codex.diff` del mismo recibo, y las páginas `docs/conocimiento/paginas/ganchos.md`, `ganchos-codex.md` y `gancho-advisor.md`. Conserva el contrato de D18, D32, D33 y el formato de las denegaciones ordinarias.

Usa como punto de partida explícito el `codex.diff` del recibo H16-GANCHOSC, SHA256 `9d1d6216df075b496e3656454bc97640bd9cfaf9c4e2bf23c467c216f56d3a02`. Comprueba y aplica el diff en el worktree propio de E. Si hay desvío de base, adapta allí los dos archivos permitidos y documenta el cotejo. Conserva la rama y el worktree de C. H16-GANCHOSD está en cola para #0154 y cambia bibliotecas del evaluador. Coordinación coteja el orden y las suites compartidas al integrar. La reparación E conserva la semántica de D18 vigente en su base.

## Lo que hay que hacer

1. El plazo del supervisor de PreToolUse se cuenta desde el arranque, antes de leer stdin. Mantén el presupuesto interno de 8 s y el límite exterior de 10 s. Después de vencer, emite una sola vez el bloqueo fijo de C con código 2 aunque el evaluador o sus descriptores nunca emitan `close`. Señala y recoge el evaluador y sus auxiliares si el sistema lo permite, sin supeditar la publicación ni la salida del supervisor a esa recogida. Prueba la carrera entre vencimiento y finalización y descarta toda salida parcial del evaluador vencido. Conserva las denegaciones normales y las salidas ordinarias completas.
2. Establece la protección en la entrada supervisora de `herramienta`, `bash` y `codex` antes de cargar las bibliotecas específicas de evaluación. Un fallo de carga, inicialización o arranque del hijo debe acabar en un único código 2, con «PreToolUse: no se pudo completar la comprobación» y sin trazas ni datos privados en la salida. Conserva el comportamiento de SessionStart, Stop y PostToolUse.
3. Coordina los recordatorios con la entrega de la salida ordinaria. Un evaluador vencido o fallido no consume recordatorios cuya salida se descarta. Conserva el máximo de cinco, la deduplicación por sesión y el reinicio tras compactación. Protege la actualización simultánea de sesiones y recupera un cerrojo cuyo titular ya terminó sin borrar un bloqueo activo de otra evaluación. Aplica el aislamiento temporal existente para las pruebas. Comprueba con un precheck suspendido y en la reejecución que el recordatorio se entrega una vez, y cubre la recuperación de un cerrojo abandonado.
4. El arnés debe conocer y recoger también el evaluador real en la prueba de entrada abierta, incluso si nunca inicia un `pjm` auxiliar. Asegura limpieza en `finally` del supervisor, el evaluador y los auxiliares de prueba propios. Comprueba terminación de los procesos creados por el arnés tras un bloqueo. El plazo de recuperación del arnés de 12 s solo recupera un fallo de la prueba. La aserción del contrato sigue siendo de 10 s.

## Comprobación previa

`git apply --check docs/encargos/RECIBOS/20261215_H16-GANCHOSC/codex.diff` terminó correctamente en la base cotejada. En el diff, el temporizador mata al hijo en `supervisar` y la decisión sigue tras un `await` de `close`. `gancho.mjs` mantiene importaciones estáticas del evaluador, registra las lecciones durante la evaluación y usa un directorio de cerrojo. El `finally` del test del recibo solo conoce al supervisor y a auxiliares registrados. El rojo se hará en el worktree con el diff de C aplicado, antes de corregirlo.

## Tests

- Ejecuta el gancho con procesos Node reales para entrada abierta y precheck suspendido. Para la falta de `close`, usa un doble focal del ciclo de vida que no emita el evento, sin dejar un proceso real en espera ininterrumpible. Para el arranque, induce un fallo de carga controlado en un temporal de prueba y comprueba código, salida única y diagnóstico fijo.
- `GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`

## Archivos que puedes tocar

- `herramientas/gancho.mjs`
- `herramientas/lib/gancho-pretool.test.mjs`
- `tmp_codex/RESULTADO.md`

## Aceptación

Los cuatro hallazgos tienen un rojo y un verde acreditados. El supervisor publica un único bloqueo y sale antes de 10 s aunque falte `close`. Un fallo de arranque conserva el mismo diagnóstico fijo. Un recordatorio descartado reaparece una vez y un cerrojo abandonado no obstruye la siguiente ejecución. El arnés acredita recogida incluso con stdin abierto, y pasan las pruebas de D18 y D32. Los dos clientes conservan sus 10 s configurados.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
