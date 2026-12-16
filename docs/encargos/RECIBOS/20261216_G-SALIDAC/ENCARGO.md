# G-SALIDAC — Identificar el destino de las referencias del expediente con TypeScript

Complejidad: alta (frontera de seguridad de la salida y resolución de módulos)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0195, guardián de G-SALIDA en 3838227. Lee Plan 3, restricciones de la puerta y fase G, y el recibo `docs/encargos/RECIBOS/20261216_G-SALIDAB/`. D32 de B detectó un P2 de separadores y un P3 de homónimos. Aplica en tu worktree su parche tras comprobar el SHA256 `3f1d6afc3eff9b81f23c67fe3721f43db9a4f9c99679d809b10b74590be3e721` y ejecutar `git apply --check docs/encargos/RECIBOS/20261216_G-SALIDAB/codex.diff`. Usa `git apply docs/encargos/RECIBOS/20261216_G-SALIDAB/codex.diff`. Mantén las pruebas de B. #0044 queda fuera.

## Lo que hay que hacer

1. Empieza por dos rojos de `revisar` con consumidor virtual `src/expediente/consulta.ts`. Construye el texto del import mediante JSON.stringify del especificador para conservar una barra inversa en el valor leído por el AST. Con `../llm\provider` resuelto a `src/llm/provider.ts` exige exactamente la ruta del consumidor. En un árbol virtual con provider.ts y provider.tsx distintos, importar formatear desde `../llm/provider.tsx` debe dar lista vacía. Comprueba en cada caso la ruta resuelta como precondición.
2. En `tests/salida/arquitectura.test.ts:32–35` de B sustituye el cotejo por sufijo por identidad del destino. Usa `ts.resolveModuleName(modulo, consumidorAbsoluto, opciones, host).resolvedModule?.resolvedFileName` con opciones del tsconfig raíz (línea 6, bundler). Compara rutas absolutas normalizadas con las de `src/llm/provider.ts` y `src/llm/anthropic.ts`. Evita filtros previos que descarten separadores válidos. Un nombre sin resolución no acredita coincidencia. Pasa el host de resolución desde revisar por analizar, por defecto ts.sys. En los casos sintéticos usa un ts.ModuleResolutionHost en memoria con directorios y archivos coherentes, sin mezclar cachés entre árboles.
3. Repite con ambos destinos, importaciones a distinta profundidad, reexportación y referencia literal. Comprueba un mismo especificador con y sin homónimo cuando TypeScript cambie el destino. Conserva los casos de tipos, mixtos y sufijos de B, el ámbito exclusivo del expediente para esta regla, el detector de SDK, direcciones y constructor y la necesidad de cada excepción transitoria. Mantén la comprobación del árbol real. No cargues módulos de proveedor ni uses tráfico o credenciales.

## Comprobación previa

Sonda Node sobre el blob b2e292d de B transpilado en memoria. TypeScript del proyecto resolvió el primer caso a provider.ts y revisar devolvió []. Al ofrecer también provider.tsx en el host, resolvió el segundo a provider.tsx y revisar señaló src/expediente/consulta.ts. Coincide con los dos hallazgos de D32. El parche pasó git apply --check. El análisis estático no utiliza Postgres.

## Archivos que puedes tocar

- `tests/salida/arquitectura.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent pnpm test tests/salida/arquitectura.test.ts`
- `pnpm test tests/salida`
- `git diff --check`

## Aceptación

Registra ambos rojos sobre B, los verdes, los destinos efectivos y el resultado del árbol real sin ampliar excepciones. Señala cualquier consumidor real adicional sin modificarlo. Solo cambia la prueba de arquitectura, sin fuentes de producción para mutación.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
