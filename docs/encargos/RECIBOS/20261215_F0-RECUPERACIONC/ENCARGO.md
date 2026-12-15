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
