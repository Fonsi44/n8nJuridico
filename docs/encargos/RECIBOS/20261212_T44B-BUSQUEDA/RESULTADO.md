# T44B-BUSQUEDA · codex/busqueda sobre 412e61e

## Skills usadas
- superpowers:test-driven-development para comprobar la base, provocar el fallo y pasar a verde.
- superpowers:verification-before-completion para cotejar el literal, revisar el diff y ejecutar las comprobaciones.

## Bloqueado
El listado bruto del diff incluye también .codex/config.toml, modificado por el coordinador antes del encargo. Lo dejé intacto y debe quedar fuera del commit.

## Cambiado
- src/pipeline/verificador.ts — añadí solo la línea 12 tras la premisa falsa.
- tests/pipeline/verificador.test.ts — comprobé ambas líneas consecutivas completas, incluidos los saltos de línea.
- tmp_codex/RESULTADO.md — recibo de pruebas y alcance.

## Encontrado
La regla T44B y la evidencia del brazo cerrado faltaban en esta revisión. Las consulté en el repositorio principal en solo lectura. El texto coincide con el prerregistro al unir sus líneas de Markdown. Al retirar la nueva línea en memoria, el archivo coincide íntegramente con 412e61e. Se conservan las tres aserciones anteriores. Sin consultas a eval/cases/ para ajustar el texto, sin llamadas reales a la API ni ejecución del brazo. El efecto sobre P0 queda por medir.

## Órdenes ejecutadas
Con TMPDIR="$PWD/tmp_codex". Registros en tmp_codex/salidas/. Códigos de salida entre paréntesis.

- git status --short --branch, git rev-parse --short HEAD (0 ambos). Solo .codex/config.toml de entrada.
- Lecturas locales con rg, head, cat, grep, sed y find de instrucciones, memoria, guía Vitest, scripts, configuración y fuentes (0 salvo las ausencias siguientes).
- grep T44B eval/PRERREGISTRO.md (1) y grep del brazo en docs/evidencia/2026-12-12-brazos.md (2). Ambos grep en el principal (0). Allí también pjm brief y pjm search T44B (0 ambos).
- grep "caso concreto" src/pipeline/verificador.ts (1, ausente).
- pnpm exec vitest run tests/pipeline/verificador.test.ts (0, 23/23). Edición del test con python3 (0). Misma orden (1, 23 verdes y solo el nuevo en rojo por faltar la secuencia literal). Edición del prompt con python3 (0).
- pnpm exec vitest run tests/pipeline (0, 167/167 en 6 archivos).
- GIT_DIR=/nonexistent pnpm exec vitest run tests/pipeline (0, 167/167 en 6 archivos).
- pnpm typecheck (0, tsc --noEmit).
- pnpm lint (0, eslint --max-warnings 0).
- pnpm verificar --sin-mutantes (0, 965/965 en 47 archivos, cobertura de líneas 99,95 %, 0 clones).
- git diff --check 412e61e, git diff --name-only 412e61e y cotejo con python3 y git show (0 todos). Los dos archivos de producto y prueba más la configuración previa.
- pnpm mutar --mutate src/pipeline/verificador.ts --thresholds.break 85 (1, opción desconocida). El umbral break ya vale 85 en stryker.config.json.
- timeout 280 pnpm mutar --mutate src/pipeline/verificador.ts (0, 88,24 % ≥ 85 %, 84 s). Lectura del JSON con node -e (0). De 41 mutantes, 15 detectados, 2 supervivientes y 24 descartados por error de compilación.
- git status --short (0, mismo alcance). Escritura del recibo con cat (0).

Siguiente paso: el coordinador puede auditar y confirmar solo los dos archivos TypeScript antes de lanzar el brazo T44B.
