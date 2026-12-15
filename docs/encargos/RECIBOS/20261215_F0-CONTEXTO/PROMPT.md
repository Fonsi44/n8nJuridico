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

# F0-CONTEXTO · Conservar el indicio temporal junto a una cantidad
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0191 (P2). Rama nueva desde main por coordinación. Lee tmp_codex/mesa/coordinador/regla-anios.md y docs/encargos/RECIBOS/20261215_F0-ANIOSD/RESULTADO.md. #0186 trata la aceptación de una barra separada seguida de un período inválido. Es otra frontera del reconocimiento de unidades y queda abierta.

## Lo que hay que hacer

1. Reconoce el indicio temporal completo que precede a la cifra, aunque sus últimas palabras sean «de» o «del». Usa los marcadores simples vigentes y reconoce los compuestos por su estructura, con «año» o «ejercicio» seguidos de «de/del», y la construcción «a partir de». Respeta límites de palabra y separación. Una cantidad entera de cuatro cifras con unidad ambigua en un contexto temporal mantiene la ambigüedad, tanto sola como al comienzo de una alternativa con unidad compartida. La preposición sola carece de valor temporal o cuantitativo; conserva los indicios positivos de magnitud y límites, y el tratamiento vigente de decimales y tarifas inequívocos. Conserva el comportamiento de alternativas sin indicio cuantitativo aunque carezcan de un marcador temporal explícito. Mantén fechas, artículos, historial y parsePlan.
2. En la prueba fija hoy = 2026-12-14. Los dos textos de #0191 deben dar null con propuesta 2018-01-01. Añade propiedades por cada marcador simple vigente y cada forma compuesta, con y sin alternativa, incluyendo «o» y «u», mayúsculas, espacios y contextos con palabras que solo contienen el marcador. Comprueba null también ante otra fecha independiente que coincida con la propuesta, y que un año inequívoco sin unidad siga conservándose. Añade controles de magnitud y de límites cuantitativos, importes decimales y por período válidos, fechas completas, referencias de artículo, millares y turnos separados. Mantén las propiedades de A a D.

## Comprobación previa

Reproducido en main: «SMI del ejercicio de 2018 euros» y «SMI a partir de 2018 euros» devuelven 2026-12-14. Las dos variantes con «o 900 euros» devuelven null. #0186 se reproduce aparte: «3000 €/mensual» devuelve null y «3000 € /mensual» devuelve hoy. Registra el rojo de #0191 y deja #0186 fuera del cambio.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. La prueba focal llama a la función pura y no precisa Postgres. La verificación de producto usa su Postgres efímero.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```
Recupera del antecedente la configuración focal y repite seis tramos completos ajustados a la fuente final con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:INICIO-FIN tmp_codex/focal.json`. Conserva cada informe. Obtén el inventario íntegro completo con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts --testFiles tests/pipeline/plan.test.ts --timeoutMS 10000`. Usa su informe solo para cotejar la misma fuente y el multiconjunto de ruta, posiciones inicial y final, operador y reemplazo. Incluye los mutantes multilínea y excluye informes incompletos.

## Aceptación

#0191 en rojo antes y verde después, propiedades por marcador y controles anteriores verdes, incluidos los 2408 del oráculo. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.

Aclaración de coordinación. Incluye los ocho marcadores temporales del oráculo, desde «a partir de» hasta «en el curso de», con y sin alternativa. El inventario íntegro puede obtenerse por instrumentación directa de Stryker con el cotejo exigido.
