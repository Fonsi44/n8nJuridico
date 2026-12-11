# T08-PLAN · Plan de búsqueda y prompts

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables al encargo.
- `superpowers:brainstorming` para contrastar el alcance con el diseño y el plan ya fijados por el coordinador.
- `claude-api` para contrastar el contrato local de la salida JSON estructurada con la guía de esquemas.
- `superpowers:test-driven-development` para reproducir los fallos antes de implementar los módulos y los ajustes posteriores.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la cobertura y Stryker.
- `cierre-de-sesion` para ejecutar el lint documental y registrar la entrega para el coordinador.

## Bloqueado

Ningún bloqueo. Las llamadas reales al BOE y al proveedor quedaron fuera de esta verificación local.

## Cambiado

- `src/pipeline/plan.ts` define el esquema Zod, deriva el esquema de transporte, valida los planes y genera una búsqueda de respaldo en el BOE.
- `src/pipeline/prompts.ts` define los prompts fijos y construye el mensaje con delimitadores y datos de evidencia neutralizados.
- `tests/pipeline/plan.test.ts` cubre fechas, vallas, límites locales, proyección del esquema y búsqueda de respaldo.
- `tests/pipeline/prompts.test.ts` cubre el contrato del auditor, el formato de evidencia y la propiedad de una sola apertura y un solo cierre.
- `tmp_codex/RESULTADO.md` registra las decisiones y resultados del encargo.
- `tmp_codex/salidas/` conserva las salidas de comprobación.

## Encontrado

- La nota del Step 1 pide rechazar seis búsquedas también con el esquema enviado al proveedor. El encargo posterior reserva ese límite a Zod porque el proveedor no admite `maxItems`. El transporte declara la forma y las claves requeridas, y el validador local rechaza cero o seis búsquedas.
- `refDate` es obligatoria en el esquema de salida. `parsePlan` usa hoy si falta y rechaza el valor explícito `null` o las fechas inválidas. El prompt hereda la fecha de la repregunta conforme a §5.1 y pide la fecha de hoy en el mensaje de usuario.
- La búsqueda de respaldo normaliza las palabras a NFC y minúsculas, quita duplicados en orden de aparición y conserva ese orden al desempatar por longitud.
- Los delimitadores se neutralizan también en los metadatos de la evidencia. La vigencia mostrada proviene de `version.fechaVigencia`. El redactor pide al menos 25 caracteres y 4 palabras por fragmento de cita, en línea con el auditor.
- La primera verificación completa dio 82,02 % global y 37,60 % en `src/pipeline/`. Los mutantes supervivientes se concentraban en las palabras de exclusión. Se añadió una prueba que verifica el vocabulario de respaldo completo.
- El lint documental informó de 26 de 30 filas en `docs/DECISIONES.md`. ESLint emitió el aviso informativo del directorio `pages` ausente.

## Órdenes ejecutadas

| Orden | Código | Resultado |
| --- | ---: | --- |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1. |
| `pnpm test tests/pipeline` (rojo inicial) | 1 | Dos suites fallaron al importar los dos módulos pendientes. |
| `pnpm test tests/pipeline` (verde inicial) | 0 | 29 pruebas pasaron. |
| `pnpm test tests/pipeline` (rojo de id) | 1 | Fallaron las dos pruebas para id vacío y caracteres del atributo. |
| `pnpm test tests/pipeline` (verde de id) | 0 | 31 pruebas pasaron. |
| `pnpm test tests/pipeline` (rojo de palabras funcionales) | 1 | Falló la exclusión de «cuáles». |
| `pnpm test tests/pipeline` (verde final) | 0 | 33 pruebas pasaron en dos suites. |
| `pnpm verificar` (primera ejecución) | 1 | TypeScript, ESLint, cobertura y duplicados pasaron. Stryker quedó bajo el umbral del 85 %. |
| `pnpm verificar` (final) | 0 | 228 pruebas pasaron y una quedó omitida. Cobertura del 100 % en ambos módulos. Cero clones. Stryker obtuvo 93,35 % global y 94,03 % en `src/pipeline/` (92,59 % en `plan.ts` y 100 % en `prompts.ts`). |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas comprobadas. |
| `pjm brief`, `pjm search "plan de búsqueda"` y `pjm precheck` de ambos módulos desde el repositorio principal | 0 | Sin coincidencias en la búsqueda ni advertencias de precheck. |
| `pnpm exec tsx -e …` | 0 | Inspección del esquema JSON generado. |
| `git diff --check` y `git status --short --untracked-files=all` | 0 | Solo figuran los cuatro archivos del encargo. |
| `git diff --no-index --check /dev/null <archivo>` | 1 por archivo | Los cuatro archivos son nuevos y la comprobación no emitió errores de espacios. |
| `mv coverage tmp_codex/salidas/verificar-cobertura` | 0 | Informe generado de cobertura archivado bajo `tmp_codex/salidas/`. |

Siguiente paso: auditar e integrar T08-PLAN desde coordinación.
