# F0-LECTORB · Cotejar mapas de hechos sin evaluar accesores
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-LECTOR.resultado.md y F0-LECTOR.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-LECTOR. Cierra #0227 confirmado en F0-LECTOR.d32.md. Lee el RESULTADO de LECTOR y conserva #0212, #0213 y #0214.

## Lo que hay que hacer

1. Antes de que Zod lea cada mapa de hechos, toma una instantánea de descriptores propios. Acepta un mapa de datos JSON con claves propias de texto y valores del tipo ya admitido. Rechaza `__proto__` propio aun cuando coincida en ambos lados. Rechaza descriptores accesorios propios sin ejecutar getters ni setters. No copies propiedades heredadas. Entrega al esquema únicamente la copia de las entradas de datos válidas, sin releer el objeto original. Conserva claves válidas como `constructor`, `prototype`, `toString` y `hasOwnProperty` como datos ordinarios. Mantén el cotejo exacto, la interfaz y los motivos seguros establecidos.
2. Aplica la misma frontera a la referencia y a la regla revisada del lector. En TDD reproduce el getter de `constructor` que introduce `__proto__` después de la comprobación previa. Inyecta accesores en cada lado por separado y en ambos, incluso si devolverían el mismo valor. Cubre getter que lanza con centinela, getter en clave corriente y propiedad con solo setter. Usa contadores para afirmar cero lecturas y escrituras. Prueba claves de datos válidas que coinciden o difieren, un mapa vacío, un mapa de datos con prototipo nulo y el control existente de `__proto__` propio. Afirma resultado seguro para validación individual y por lote, sin pérdida de claves válidas ni filtración. Solo datos inventados.

## Comprobación previa

Reproducido con tsx sobre el validador real del acumulado. Los getters de `constructor` insertan `__proto__` con valores distintos en los dos mapas. La validación acepta ambos y produce `{ constructor: 'C' }`. La nueva regresión exige rechazo sin que se invoque ningún getter.

## Archivos que puedes tocar

- `eval/referencias.ts`
- `tests/eval/referencias.test.ts`

## Tests

Conserva las pruebas de LECTOR y el gestor común sin cambiar ninguna variable de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Si context-mode da EPERM, ejecuta las órdenes autorizadas desde la terminal ordinaria, conserva permisos y redirige salidas grandes a `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, consigna el bloqueo en RESULTADO. Una orden cada vez, hasta cinco minutos. Verificación y mutación mediante el envoltorio con Postgres efímero.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Parte de los seis tramos completos de LECTOR desde el inicio. Ajusta 1–83, 84–163, 164–192, 193–245, 246–301 y 302–343 a la fuente final y al tiempo. Reutiliza el focal acumulado y ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`. Coteja los informes completos con el inventario del instrumentador de la fuente íntegra por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest. Conserva esos mutantes y los Timeout de Stryker en el denominador.

## Aceptación

El rojo de LECTOR pasa a verde en los dos mapas sin invocar accesores. Conserva entradas JSON válidas, el cotejo y los diagnósticos. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos y bloqueos. Solo los dos archivos permitidos. Sin material privado, red ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
