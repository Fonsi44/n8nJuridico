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

# F4-FECHASG · Acreditar la fecha de vigencia por la construcción de la pregunta
Complejidad: alta (alcance sintáctico de vigencia y regresiones temporales)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Continúa F4-FECHASF y su revisión independiente. Lee la decisión de mesa `/Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/respuestas/20261214-190230-F4-FECHASF.md` y la resolución `/Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/respuestas/20261214-191554-F4-FECHASG.md` del par #0140 frente a preaviso. El acumulado de F sirve de contraste. Coordinación fijará el estado reproducible del índice y su huella al preparar el encargo.

## Lo que hay que hacer

1. Empieza por los pares que determinan la función de la fecha. Una fecha inequívoca de vigencia vincula el día o mes a un estado normativo. Admite anclajes explícitos de vigencia, redacción o versión y construcciones acotadas que preguntan qué regía, decía o establecía la norma en esa fecha. Una construcción sin anclaje inequívoco, una fecha del hecho y un conflicto de fechas requieren precisar. Conserva el contrato del día o mes según la granularidad observada. Un rechazo temporal debe detener el flujo antes del primer conector.
2. Varía el objeto, el nombre del plazo y la materia en la misma construcción. Esas sustituciones no cambian la decisión temporal. Añade el contraste de esa misma familia con un anclaje explícito independiente del objeto. Comprueba los controles exactos #0139, #0140 y #0141, los dos equivalentes públicos de #0089 y los negativos de hecho o de conflicto. Por decisión de coordinación, #0140 y el control positivo de preaviso forman un par con la misma salida temporal. «¿Qué plazo de zupimiento/preaviso establecía la norma a 2028-07-14?» conserva el día en ambas variantes. El oráculo anterior de #0140 esperaba «precisar». La matriz de esta tarjeta cambia únicamente esa expectativa. Conserva #0139 y los conflictos como negativos.
3. Repite el recorrido completo con un conector controlado que ofrece evidencia para preaviso y carece de evidencia para zupimiento. Comprueba que las dos preguntas usan la misma fecha, que preaviso conserva la versión hasta el redactor y que zupimiento termina en `sin_evidencia` sin respuesta. Prueba separadamente los dos equivalentes públicos de #0089. Conserva los 112, 512 y 128 controles anteriores y la matriz independiente nueva. Si alguna expectativa heredada contradice un oráculo explícitamente autorizado, conserva el contraste y documenta cada discrepancia hasta que coordinación resuelva el contrato.
4. Coordinación autorizó un recuento separado en desarrollo v1.1. Solo coordinación ejecuta `fechas-anclaje-desarrollo.cjs` con las rutas absolutas de main, F, el JSONL público de desarrollo v1.1 y G, en ese orden. Registra huellas y el agregado de «precisar» entre respondibles. El recuento sirve para informar y elevar a coordinación si amenaza la cobertura del 80 % en TEMPORAL. La implementación y la aceptación usan los controles sintéticos y públicos fijados.

## Comprobación previa

La revisión de F tiene SHA-256 `48593f263db1527e1b089e9ac6ae81301ad0be3e361cadf59510da7de5712acc`. El bloque siguiente ejecuta la reproducción de F desde su worktree fijo. Observé cuatro discrepancias de seis: no precisa dos negativos y pierde dos anclajes explícitos. El resultado de preaviso en F confirma la colisión frente a #0140.

```sh
sed -n '97,128p' /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/fechasf-independiente.md | /bin/bash
```

Para las pruebas nuevas usa `/Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechasg-matriz.sh` y los dos equivalentes públicos diferenciados en `/Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/fechas-dos-preguntas-publicas.jsonl`. Ejecuta la matriz desde el worktree de la tarjeta y congela las expectativas antes del rojo. La revisión histórica sigue mostrando su expectativa original.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`
- `tests/pipeline/run.test.ts`
- `tests/eval/bateria.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

En `tests/eval/bateria.test.ts`, conserva el acumulado. Máximo cinco minutos por orden con espera incluida. Sin instalaciones ni cuentas externas. Para producto, Postgres Docker local con la base temporal propia del envoltorio.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
git diff --check
git diff --cached --check
```

## Aceptación

- Rojo previo y verde posterior. Cero asignaciones de fecha por el hecho o en conflicto y cero decisiones dependientes del nombre del objeto. Ambos miembros del par #0140 reciben el día, con abstención ordinaria por falta de evidencia para el objeto opaco. Recupera los dos equivalentes públicos #0089. Zonas sin anclaje suficiente cortan antes del conector. Los anclajes inequívocos conservan fecha y versión. Contrastes de 112, 512 y 128, matriz nueva y recorrido completo bajo los oráculos confirmados.
- Mutación completa del archivo final ≥85 %. Si se divide, coteja claves y mutantes multilínea contra la instrumentación completa. Registra Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con rc, duración, recuentos, omisiones y huellas.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y continúa con las comprobaciones independientes.

## División del acumulado y controles

Primera pieza de dos. Índice SHA-256 7ad91b5a58c5824cf94f299e683fef4800dbd521398923c521e7d7d50f9726f2 de F salvo las 738 líneas de tests/pipeline/plan.test.ts. Coordinación repite aparte esas 738 líneas antes de integrar y prepara su conservación como pieza de pruebas. En este encargo añade solo las pruebas nuevas en plan.test.ts. No copies el acumulado excluido. Conserva todos los controles externos y usa propiedades con fast-check para las sustituciones. Matriz SHA-256 707d219160796e9487af4d9d9f84b7b81ab006d0b3cf77c03905b44e68309365, rojo reproducido en este índice con 54 discrepancias de 108.
Los tres guiones están en /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/ y se ejecutan desde este worktree con /bin/zsh -e, en orden contraste-d-independiente.sh, contraste-relevo-d.sh y contraste-relevo-e.sh.
