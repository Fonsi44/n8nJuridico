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

# F0-ANIOS · Separar años ambiguos de importes y referencias a artículos
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0172 tras fd5ebe2. Limitar a fechasExplicitas y validarFechaDelPlan en src/pipeline/plan.ts:51-81. F4-FECHAS permanece aparcada.

## Lo que hay que hacer

1. Si una cifra de cuatro dígitos con unidad monetaria o porcentaje admite lectura temporal por el contexto, pedir precisión (null) en vez de sustituir el año por hoy. Incluir SMI 2019 euros e IVA 2012 % con variaciones de caja y espacios, y marcadores temporales explícitos como «en 2019 euros» o «año 2012 %». Mantener «multa de 3000 euros» y «recargo del 2000 %» como cantidades. Distinguir por contexto léxico y sintaxis, nunca mediante una lista de años.
2. Reconocer artº 1902 y secuencias de artículos con a u o bajo prefijo, incluidas «artículos 1902 a 1910» y «artículos 1902 o 1903». Sin prefijo «1902 o 1903» es ambiguo, conservar null. Distinguir «3000,50 euros», «3000 eur» y «€3000». En ausencia de otra fecha devolver hoy para importes y referencias inequívocas. Preservar fecha completa, fecha independiente y conflicto entre años reales, también en historial.
3. Añadir tabla de estos ejemplos y sus controles negativos. Ampliar propiedades fast-check existentes con números variables, prefijos, signos, espacios y fecha independiente. Probar propuesta coincidente y distinta, inicio y fin de mensaje y separación entre turnos.

Aplicar solo #0172. No tocar parsePlan, política de reintentos ni F4-FECHAS. Incluir controles con año independiente y cantidades inequívocas.

## Comprobación previa

Ejecuté node_modules/.bin/tsx con validarFechaDelPlan y propuesta=hoy=2026-12-14. SMI 2019 euros e IVA 2012 % devolvieron hoy. Artículos 1902 a 1910, 3000,50 euros, 3000 eur, €3000 y artº 1902 devolvieron null. Base 257045e. Ejecuta primero las pruebas nuevas en rojo y registra el motivo antes de corregir.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos incluida la cola. Pruebas focales en rojo y verde. Solo Postgres efímero del envoltorio cuando corresponda. Sin mediciones, red externa, API real ni datos privados. Da tiempo propio a las pruebas pesadas.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
git diff --check
git diff --cached --check
```

Si una fuente excede el límite, divide por funciones completas con `--mutate ruta:inicio-fin` y coteja el multiconjunto de claves de todos los tramos contra la instrumentación completa, incluidos mutantes multilínea.

## Aceptación

No perder un año potencial por la unidad posterior. Mantener verdes los controles de F4-NUMEROS y evitar decisiones basadas en el reloj real. Mutación ≥ 85 % por fuente sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con rc, duración, recuentos y omisiones.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
