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

# CONSUMOC — Contar el consumo por instante dentro del día local

Complejidad: media (orden temporal, calendario local y sesiones de varios días)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0176 de 709a59c según devolución de coordinación 20261216-125735-CONSUMOC. Lee «Consumo de Codex» en `docs/conocimiento/paginas/herramientas-contexto.md` y el recibo `docs/encargos/RECIBOS/20261215_CONSUMOB/` incluido el dictamen cuando esté disponible. Parte de su `codex.diff` (SHA256 `89aa08851349eedb74221cec1c79dd59e01a8015295ecdadd9d96fd6e7796afe`). Comprueba la huella y aplica ese parche en tu worktree con `git apply --check --exclude=docs/conocimiento/paginas/herramientas-contexto.md docs/encargos/RECIBOS/20261215_CONSUMOB/codex.diff` y después `git apply --exclude=docs/conocimiento/paginas/herramientas-contexto.md docs/encargos/RECIBOS/20261215_CONSUMOB/codex.diff`. Conserva las pruebas de B. No modifiques el recibo.

## Lo que hay que hacer

1. Empieza por los rojos de biblioteca y CLI en `herramientas/lib/consumo.test.mjs:44–112` de B. Usa solo JSONL sintético con HOME temporal y TZ=Europe/Madrid en el hijo. En `herramientas/consumo.mjs:19–33` valida por componentes el día civil y la hora antes de leer. Rechaza 2026-02-30 con y sin hora, 24:00 y minutos 60 con diagnóstico del argumento y salida 2. Acepta 2028-02-29. Con --desde calcula el inicio inclusivo y la medianoche local siguiente exclusiva por calendario. Prueba los cambios de hora del 29 de marzo y 25 de octubre de 2026 según TZ, incluyendo el último minuto local y excluyendo la medianoche siguiente.
2. Con --desde recorre una vez por archivo los JSONL de los directorios de fecha en ~/.codex/sessions, sin seguir enlaces ni descartar por mtime o carpeta de inicio. Procesa por archivo. Sin --desde conserva la selección del directorio y el resumen completo para días válidos.
3. En `herramientas/lib/consumo.mjs:7–31` amplía a `resumirSesion(lineas, corte, finExclusivo)` en milisegundos, sin límite superior si se omite. Selecciona por instante máximo la muestra estrictamente anterior al corte y por separado la del intervalo. A igualdad de instante elige la última línea de cada grupo. Resta entrada, cacheada y salida usando esas dos muestras. Conserva base cero si falta la anterior y documenta la posible sobreestimación. Cuenta solo llamadas del intervalo, conserva clasificación y omite sesiones sin actividad fechada dentro. Solo llamadas da cero tokens. Conserva el tratamiento de fechas ausentes o inválidas de B.
4. Prueba CLI con --dia 2026-12-15 --desde 00:00. Archivo del 14 con 9 M a las 23:55 y 10 M a las 00:05 del 15, una llamada justo al inicio y otra del 16 en archivo del 15. Exige una sesión, 1 M, una llamada y 1000 k por llamada. Aísla también una sesión iniciada varios días antes. Para el corte 12:00 usa en orden de lectura 11:50/9 M, 11:40/8 M y 12:10/10 M. Exige 1 M y diferencias de 10 cacheados y 100 de salida con muestras de 90/900, 80/800 y 100/1000 respectivamente. Añade inversión dentro del intervalo, empates, eventos al final exclusivo y la regresión original de #0176. Documenta en JSDoc en `herramientas/consumo.mjs` el intervalo, el alcance de lectura y la posible sobreestimación. En Encontrado de RESULTADO incluye como pendiente el texto completo para sustituir la sección «Consumo de Codex» en la página, con los cambios de fuentes y fecha de B, ejemplo histórico y semántica corregida de C. La página y el índice quedan fuera del encargo, incluso durante la aplicación del parche.

## Comprobación previa

En 80cde79d pasó la comprobación excluyendo la página. En 7957849 pasó git apply --check. Cotejadas las cuatro huellas de B contra el diff. Sonda Node sobre B con los tres eventos de la devolución dio 2 M, 20 y 200. CLI con sistema de archivos simulado en memoria solo consultó el directorio del 15, contó una llamada del 16 y aceptó 2026-02-30. Postgres no interviene en esta herramienta local.

## Archivos que puedes tocar

- `herramientas/consumo.mjs`
- `herramientas/lib/consumo.mjs`
- `herramientas/lib/consumo.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `env -u GIT_DIR node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`
- `env -u GIT_DIR pnpm mutar:herramientas --mutate herramientas/lib/consumo.mjs`

## Aceptación

Registra rojo y verde, contraste de ambas suites y si persiste el fallo heredado de git init en `herramientas/lib/codex.test.mjs:815` con GIT_DIR según RESULTADO de B. No cambies ese test ni los controles. Exige 85 % de mutación por fuente incluida sin computar agotados como eliminados. El ejecutable fuera del patrón de biblioteca se prueba por CLI. No abras sesiones reales.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
