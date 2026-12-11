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

# T36-EVAL · Evaluación: cota de coste segura, IMPLICACION, etiqueta de aprobado y arnés de contradicciones

Complejidad: alta (decide cuánto se gasta y qué se declara aprobado)
Skills: superpowers:test-driven-development, superpowers:systematic-debugging, superpowers:verification-before-completion

## Antecedentes

- Auditoría A01 (`docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`): P1-3 (la estimación del lote usa el coste
  medio histórico y una evaluación puede quedarse sin saldo a mitad; D3 exige que nada quede a medias), P1-4 (la CLI no
  cablea `IMPLICACION`), P2 de D30 (`v1Aprobada` se etiqueta con una sola réplica de la v1.1, que es de desarrollo).
- `eval/PRERREGISTRO.md`, «Prueba de contradicciones»: unidad por línea; salida inválida o error técnico invalida la
  ejecución. Tras T34, `comprobarImplicacion` distingue `rechazadas` de `salida_invalida`.
- Stryker de `eval/run.ts`: 74 % (67 supervivientes).
- Los tests no dependen del `.git` del repositorio (`docs/conocimiento/paginas/trampas-encargos.md`).

## Lo que hay que hacer

1. **Cota de coste (P1-3)**: la estimación del lote es una **cota superior** (por caso: entrada estimada y `maxTokens` de
   cada llamada posible, incluidos el verificador y la implicación si están activos), nunca el coste medio histórico. Si
   la cota no cabe en el saldo, se para antes de la primera llamada y pide la aprobación del propietario.
2. **`IMPLICACION` en la evaluación (P1-4)**: `eval/cli.ts` lee `leerImplicacion`, la pasa al pipeline y la incluye en la
   huella de configuración y en la cota.
3. **Etiqueta (D30)**: `v1Aprobada` solo puede ser `true` con la batería de publicación (`v1.2`), 3 réplicas y la puerta
   completa; en otro caso el resumen dice `aprobadoDesarrollo` y `v1Aprobada: false`.
4. **El arnés de contradicciones no va en este encargo**: irá en otro pequeño cuando T31 y T36 estén en `main`.
5. **BOE en vivo (decisión del propietario: «todas las mediciones con datos reales y en entornos reales»)**: `pnpm eval`
   usa **el mismo conector que el chat** (`createBoeConnector` con `withCache` y el repositorio de Postgres, como en
   `src/server/deps.ts`; respeta su intervalo de 1 s entre peticiones), no `createFixtureConnector`. **Se construye en un
   solo sitio**: exporta desde `src/server/deps.ts` una función que construya el conector del BOE con caché, y úsala tanto
   en el servidor como en `eval/cli.ts` (nada de copias). Un **403 o 429** del BOE **detiene la réplica** sin reintentar
   ni hacer más peticiones (robots y límites de uso); solo se reintentan los tiempos agotados y los 5xx. La validación previa
   de la batería (oro aprueba, corrupta suspende) también usa el conector en vivo. Los fixtures quedan solo para los
   tests, que no pueden usar la red. Un caso cuyo texto en vivo ya no coincide con lo esperado al sellar (el BOE cambió)
   se informa aparte como **deriva**, nunca se oculta ni se cuenta como acierto. El informe guarda la fecha y hora de las
   consultas al BOE. La cota de coste no cambia (el BOE no cuesta), pero la duración sí: informa del tiempo estimado.
6. **Abstenciones técnicas en vivo** (regla fijada antes de tener datos en vivo): contra el BOE en vivo, un fallo
   transitorio no debe anular sin más una réplica sin nadie despierto. Regla: **solo los fallos de la fuente**
   (`fuente_no_disponible`: el BOE no responde o da 5xx; el cliente del BOE no reintenta) se reintentan, hasta 2 veces con
   espera creciente. Una salida mal formada del modelo (`llm_no_disponible`) o un corte por `presupuesto` **no** se
   reintentan (el chat tampoco lo hace): cuentan una vez como abstención técnica. La réplica
   es inválida si las técnicas superan el **2 % de los casos**; por debajo, la réplica vale, pero esos casos no puntúan
   como acierto y se informan aparte. El resumen siempre da el recuento de técnicas y de reintentos.
7. **Abstenciones por motivo** en el resumen (`sin_evidencia`, `auditoria`, `fecha_por_precisar`, `llm_no_disponible`,
   `fuente_no_disponible`, `presupuesto`), para que se vean la regla de fechas de T34 y la de T38.
8. **Mutantes de `eval/run.ts`** hasta ≥ 85 % en ese archivo, con su puntuación pegada.

## Archivos que puedes tocar

`eval/run.ts`, `eval/cli.ts`, `eval/fixtures.ts`, `eval/judge.ts` (solo `summarize` y la etiqueta), `src/server/deps.ts` (solo
exportar el constructor del conector), `tests/server/*`, `tests/eval/*` (sin cambiar las expectativas de `contradicciones.test.ts`),
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`. También `node_modules/` y `.pnpm-store/`.

## Tests

- Primero en rojo, a partir de las reproducciones de A01 (`/Users/fonsi/Documents/n8nJuridico-wt-auditoria-a01/tmp_codex/`).
- Órdenes (todas a 0), con la salida pegada: `node herramientas/pesado.mjs ejecutar -- pnpm test tests/eval`,
  `GIT_DIR=/nonexistent` delante de lo mismo, `pnpm typecheck`, `pnpm lint`, Stryker de `eval/run.ts` y `pnpm verificar`
  en el propio worktree.
- **Prohibido llamar a la API de Anthropic o a la red** (los tests usan fixtures; la medición en vivo la hace el coordinador).

## Aceptación

- RESULTADO.md, con «## Skills usadas», enumera cada punto → test → archivo:línea. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.
