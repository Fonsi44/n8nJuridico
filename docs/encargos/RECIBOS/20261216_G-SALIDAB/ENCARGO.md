# G-SALIDAB — Comprobar la frontera de salida del expediente

Complejidad: media (prueba de arquitectura y clasificación de importaciones TypeScript)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0195. El guardián de arquitectura nació con G-SALIDA en `3838227`. El cambio `00e2aa35` incorporó el camino de embeddings que acompaña a T57. Lee la fase G y la regla de puerta de salida de `docs/superpowers/plans/2026-12-12-motor-expedientes.md`, y el recibo `docs/encargos/RECIBOS/20261213_G-SALIDA/REVISION.md`.

## Lo que hay que hacer

1. Empieza por una prueba roja del guardián con un archivo virtual de `src/expediente/` que importa el contador de entrada de `src/llm/provider.ts`. Un uso de módulo en tiempo de ejecución desde el expediente que referencie cualquiera de los dos módulos heredados de `src/llm/` de las excepciones debe señalar el archivo consumidor. Coteja el destino relativo con la ruta del consumidor para admitir las profundidades y sufijos que resuelve el proyecto. Conserva el análisis de importación, reexportación y referencia literal de módulo que ya hace la prueba. Las importaciones exclusivamente de tipo y un módulo distinto con el mismo nombre de archivo quedan fuera de esta regla. Compruébalo con casos locales.
2. Mantén el detector de SDK, direcciones directas y constructor de ContenidoAprobado. Conserva el inventario transitorio y su chequeo de necesidad. La regla añadida se aplica al expediente, mantiene las entradas actuales de la puerta autorizada y preserva los usos heredados fuera del expediente mientras se tramita su migración. Evita cambios en el código productivo, el chat y la tabla de tarjetas.
3. Ejecuta las pruebas con datos sintéticos, sin invocar proveedores, sin tráfico y sin credenciales. Coteja el análisis del árbol real con las excepciones vigentes. Si detecta un consumidor productivo adicional, indica la ruta en el resultado para decidir su reparación por separado.

## Comprobación previa

En una sonda de solo lectura ejecuté el analizador real transpilado en memoria. Ante una referencia estática sintética desde el expediente al proveedor heredado que exporta el contador de entrada, devolvió una lista vacía. La sonda analizó texto y terminó sin cargar el proveedor ni llamar a servicios. `src/llm/provider.ts` y `src/llm/anthropic.ts` tienen excepciones transitorias para los propios archivos del chat heredado hasta G-SALIDA-MIGRAR.

## Tests

- `pnpm test tests/salida/arquitectura.test.ts`
- `pnpm test tests/salida`
- `git diff --check`

## Archivos que puedes tocar

- `tests/salida/arquitectura.test.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

La prueba nueva falla con el guardián anterior y pasa cuando el consumidor virtual queda señalado. También comprueba el cotejo por ruta, los usos exclusivos de tipos, el código autorizado y las excepciones históricas. La prueba del árbol real sigue pasando. Registra el rojo y el verde. El encargo cambia exclusivamente pruebas de arquitectura, sin fuentes de producción para medir mutación.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
