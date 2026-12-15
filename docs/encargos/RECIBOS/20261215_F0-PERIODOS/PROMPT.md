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

# F0-PERIODOS · Mantener la ambigüedad de tarifas con dos períodos
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Nuevo worktree desde main 81b3a3a o su descendiente indicado por coordinación. Cierra #0228 de projectmem en la validación temporal del plan. Conserva LOCUCIONESB y los controles anteriores. Lee tmp_codex/mesa/hallazgos.md y tmp_codex/mesa/coordinador/F0-LOCUCIONESB.resultado.md. Ya tienes el focal adaptado y los dos oráculos. Tras las 1920 comprobaciones, cubre sistemáticamente los ejes y las parejas de períodos sin exigir el producto cartesiano de todos los ejes.

## Lo que hay que hacer

1. Un segundo separador de tarifa conserva el carácter inválido del período doble, con o sin espacios a ambos lados de cualquiera de las barras. Si una tarifa aparente competía con un posible año, ese sufijo no puede acreditarla y debe pedirse precisión, incluso con una fecha explícita en otro turno. Un solo período válido conserva la lectura tarifaria y la fecha explícita válida en el turno correspondiente. Mantén las cantidades y alternativas inequívocas por sus propios indicios cuantitativos, el tratamiento de `%` de LOCUCIONESB, los artículos y las locuciones ya cubiertas. Limita la reparación a la regla general de la tarifa doble sin ampliar vocabulario ni tocar `parsePlan`.
2. Traslada las 1920 comprobaciones de regla-periodos.cjs a pruebas del validador real y amplía la propiedad para variar de forma independiente los espacios antes y después de ambas barras. Incluye espacio normal, no separable, estrecho no separable y tabulación. Usa todos los períodos reconocidos en singular y plural en ambas posiciones y todas las unidades del oráculo. Contrasta cada familia con un período válido único, cantidades y alternativas inequívocas, una fecha explícita válida y un turno con fecha explícita junto a una tarifa doble ambigua. Conserva los casos de LOCUCIONESB y verifica los 2408 controles de regla-anios.cjs.

## Comprobación previa

Sobre main con el código de 81b3a3a, `node --import tsx tmp_codex/mesa/coordinador/regla-periodos.cjs` dio 576 fallos de 1920. Con hoy 2026-12-14, «3000 €/semana/mes» mantiene la ambigüedad y «3000 €/semana /mes» usa hoy. Con un turno adicional «12/07/2015» esta última acepta 2015-07-12. En ambos casos debe devolver null cuando el año siga siendo ambiguo. regla-anios.cjs dio 2408 controles en verde.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`

## Tests

Conserva las pruebas acumuladas. Una orden cada vez, hasta cinco minutos. Verificación de producto y mutación mediante el envoltorio con Postgres efímero. Mantén gestor, permisos y variables de la cola intactos, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Si context-mode da EPERM, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-periodos.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Reutiliza el focal final de LOCUCIONESB adaptando rutas al worktree. Mantén `tmp_codex/vitest.focal.mts`, `pool: "vmThreads"` y `related: false`, sin fijar `testFiles` de Stryker. Coteja el recuento en seco con la focal normal de esta entrega incluidas las pruebas nuevas. Usa `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/pipeline/plan.ts tmp_codex/focal.json`.

Parte de los seis tramos completos de LOCUCIONESB, 1–50, 51–52, 53–59, 60–97, 98–107 y 108–121, ajustados a la fuente final. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:INICIO-FIN tmp_codex/focal.json`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador.

## Aceptación

#0228 pasa de rojo a verde sin regresiones en los controles de LOCUCIONESB y los dos oráculos. Recuento de ejecución en seco cotejado y mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos y bloqueos. Solo los dos archivos permitidos. Sin API, coste ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
