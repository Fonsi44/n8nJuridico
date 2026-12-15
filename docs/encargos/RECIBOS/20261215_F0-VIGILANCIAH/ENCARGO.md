# F0-VIGILANCIAH · Sanear el diagnóstico de abstenciones tras una denegación propia

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-VIGILANCIAG.resultado.md y F0-VIGILANCIAG.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de VIGILANCIAG. Cierra **#0253 P2** de projectmem. Aplica la extensión H de `regla-vigilancia.md` y su oráculo. Lee `F0-VIGILANCIAG.d32.md` y el RESULTADO de G. G acreditó 192 focales, 2265 generales con una omitida y 644/737 muertos estrictos, con 1196 mutantes cotejados y cuatro descuentos. El acumulado tiene 965 líneas de diff.

## Lo que hay que hacer

1. Si un caso marcado por denegación propia devuelve una abstención, reconstruye su diagnóstico antes de proyectar el detalle. Usa el motivo HTTP fijo del caso en `text`. Excluye la causa técnica y las listas libres de diagnóstico procedentes del conector, incluidas las listas de intentos y candidatas y cualquier detalle auxiliar libre que se añadiría a esa abstención. Conserva id, clase, razón cerrada, duración, reintentos y consultas BOE medidas. Conserva el diagnóstico de una abstención independiente y el tratamiento de excepciones de G. El corte y su atribución siguen correspondiendo al primer causante.
2. Parametriza los controles de G para cubrir devolución de abstención además de excepción con y sin `cause`, sin duplicar la preparación. Usa vigilancia real con barreras y transporte inventado. Prueba A y B con códigos distintos en ambos órdenes, rutas habitual y búsqueda, denegación iniciada en fábrica, en ejecución y consulta pendiente esperada en segundo intento. Inserta centinelas distintos en mensaje, causa técnica y listas libres. Afirma que la abstención afectada muestra motivo fijo y razón original sin centinelas en detalle, errores, mensaje, corte ni JSON persistido. Conserva el diagnóstico visible de una abstención independiente como control. Afirma que solo A causa el corte y que consultas, intentos, tiempos y política de reintento conservan su comportamiento.
3. Conserva controles acumulados, incluidas las ventanas de validación y réplica, separación por vigilancia y la privacidad del estado transitorio.

## Comprobación previa

Ejecuté por tsx una réplica de búsqueda de G con casos inventados, vigilancia real y transporte sintético. B recibe un 403 en vuelo después del 429 de A y devuelve una abstención. A conserva la atribución. El detalle de B y el JSON incluyen los cuatro centinelas de mensaje, causa técnica, intento y candidata. Reproduce el rojo focal antes de corregir. El oráculo ampliado ejecutó 27 ventanas, 280 intercalados, 48 controles de identidad, 12 de privacidad, 16 de fábrica y 64 de abstención.

## Archivos que puedes tocar

- eval/run.ts
- tests/eval/run.test.ts

## Tests

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para examinarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-vigilancia.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Antes de mutar deja RESULTADO parcial y actualízalo al terminar cada tramo. Reutiliza el focal y los cinco tramos completos de G desde el inicio. Ajusta límites a la fuente final, sin huecos. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar tmp_codex/stryker.json --mutate eval/run.ts:INICIO-FIN --timeoutMS 30000`. Coteja informes e inventario íntegro del instrumentador por ruta, posición inicial y final, operador, reemplazo y multiplicidad. Incluye mutantes multilínea. Descuenta del numerador los Killed cuyo único fallo sea timeout de Vitest y consérvalos en el denominador junto con los Timeout de Stryker.

## Aceptación

El rojo observado pasa a verde. Abstenciones afectadas quedan saneadas, el control independiente conserva su diagnóstico y el corte sigue atribuido a A. Focal y verificación verdes. Mutación ≥ 85 % de muertos sobre puntuables. RESULTADO con órdenes, estados, recuentos, descuentos y bloqueos. Cambios en los dos archivos permitidos. Cero red, gasto y medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
