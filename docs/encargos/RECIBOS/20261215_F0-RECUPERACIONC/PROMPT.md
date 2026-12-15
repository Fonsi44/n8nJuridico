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

# F0-RECUPERACIONC · Exigir una partición inequívoca por redacción observada
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-RECUPERACIONB.resultado.md y F0-RECUPERACIONB.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-RECUPERACIONB. Cierra #0226, P2 de F0-RECUPERACIONB.d32.md. Aplica regla-particiones.md y regla-particiones.cjs. Coordinación confirma B con 22 focales, 2317 generales y una omitida, y mutación íntegra cotejada de 203/221 muertos (91,86 %). Se conserva #0218.

## Lo que hay que hacer

1. Trata la observación como función parcial de la identidad completa de la redacción: norma, bloque, redacción y huella del cuerpo. Cada identidad usada por un acierto requiere exactamente una fila de partición independiente. Sin fila, con más de una aunque sean iguales o sin metadatos suficientes de la parte requerida, devuelve `no_observado` para trozos. Las particiones de otras identidades son irrelevantes. Con una fila única, una posición inexistente en la partición conocida sigue dando fallo observado. Una lista observada de aciertos vacía da cero. Preserva las validaciones de B y el resto de métricas, estados y privacidad.
2. Prueba las 341 listas ordenadas de hasta cuatro filas del oráculo contra `calcularRecuperacion` real con observaciones inventadas. Usa la partición exacta, otra de la misma identidad con valores distintos, una incompleta y una ajena. Comprueba además permutaciones de aciertos para varias identidades y aciertos repetidos sobre una única fila. La futura captura debe emitir la partición una vez por identidad aunque repita visitas o aciertos. Deja explícita esa garantía en el contrato de la traza; la captura queda fuera. Conserva la prueba #0218 con la misma referencia validada, inmutable, y el descenso de grado al cambiar de visita.

## Comprobación previa

Reproducido con tsx sobre el cálculo real de B. El mismo acierto con las filas `[particion, incompleta]` devuelve 1 y con `[incompleta, particion]` devuelve `no_observado`. En C ambos órdenes devuelven `no_observado`. El oráculo de 341 listas pasó en mesa.

## Archivos que puedes tocar

- `eval/recuperacion.ts`
- `tests/eval/recuperacion.test.ts`

## Tests

Conserva las pruebas de B. Focal puro con datos inventados. Verificación y mutación mediante el envoltorio con Postgres efímero. Mantén intactos gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Si context-mode da EPERM, ejecuta las órdenes autorizadas desde la terminal ordinaria y redirige salidas grandes a `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO. Una orden cada vez, hasta cinco minutos.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-particiones.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/recuperacion.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/recuperacion.ts tmp_codex/focal.json
git diff --check
git diff --cached --check
```

Reutiliza el focal acumulado, con mutación íntegra primero. Solo si agota el plazo, divide en tramos completos con el mismo focal y conserva los informes. Coteja con el inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador.

## Aceptación

El rojo de B pasa a verde. La decisión sobre trozos es igual para cualquier orden y #0218 sigue acreditada. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos y bloqueos. Solo los dos archivos permitidos. Sin captura, oráculo de desarrollo, agregados, baterías reales, red ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
