# T14-MEJORAS · Cita literal obligatoria y verificador calibrado

## Skills usadas

- `superpowers:using-superpowers`, `superpowers:brainstorming` y `superpowers:writing-plans`. Revisé el alcance y la secuencia del encargo antes de editar. El diseño y el plan ya venían especificados por el coordinador.
- `superpowers:test-driven-development`. Ejecuté las regresiones antes de modificar el código de producción. Fallaron siete pruebas por los motivos esperados.
- `superpowers:verification-before-completion`. Ejecuté la suite completa, el control específico de la batería v1.1 y los comprobadores disponibles. Revisé el diff final.
- `cierre-de-sesion`. Comprobé el lint documental y dejé este recibo para que el coordinador registre las decisiones y audite el cambio.

## Bloqueado

- `pnpm verificar` salió con código 1. La cola común recibió `EPERM` al crear el temporal de admisión en `/Users/fonsi/.cache/n8njuridico/pesado/`. La puerta falló antes de arrancar sus comprobaciones. `typecheck`, `lint` y `duplicados` pasaron en ejecuciones independientes. Cobertura y mutación quedan pendientes en la cola común.
- La medición con la API real queda a cargo del coordinador. La validación de este encargo usó pruebas locales y los controles sellados.

## Cambiado

- `src/core/audit.ts` retira con `sin_cita` una línea con referencias vigentes que carece de una cita entre comillas. Evalúa el motivo antes de los errores de cita y de cifras.
- `src/pipeline/prompts.ts` exige al menos una cita literal por línea de 25 caracteres y 4 palabras como mínimo, prohíbe comentarios sobre la evidencia y pide corregir premisas falsas cuando haya respaldo.
- `src/pipeline/verificador.ts` admite evidencia para respuestas parciales, correcciones de premisas falsas y la última pregunta de una conversación. Reserva `false` para la falta de evidencia sobre lo preguntado.
- `src/server/deps.ts` activa el verificador con la variable ausente o en `on`, admite `off` y conserva el error de configuración para valores inválidos.
- `.env.example` declara `VERIFICADOR=on`.
- `eval/judge.ts` añade únicamente `sin_cita` → `afirmo_sin_fundamento` a la tabla de reauditoría.
- `tests/core/audit.test.ts` cubre ausencia de cita, comillas vacías y prioridad de los motivos. Añade citas a los ejemplos previos que necesitan llegar a vigencia, cifras o umbrales de filtrado.
- `tests/pipeline/prompts.test.ts` comprueba la cita por línea, la prohibición de comentar la evidencia y la corrección de premisas falsas.
- `tests/pipeline/verificador.test.ts` comprueba las condiciones de aceptación y abstención del prompt.
- `tests/server/deps.test.ts` comprueba que la configuración ausente activa el verificador.
- `tests/eval/judge.test.ts` comprueba el P0 al reauditar una línea con marcador y sin fragmento literal.
- `tmp_codex/RESULTADO.md` reúne las comprobaciones y el bloqueo.
- `tmp_codex/salidas/` conserva las salidas de prueba y de diagnóstico. `node_modules/` y `.pnpm-store/` proceden de la instalación congelada.

## Encontrado

- La batería v1.1 pasa sus controles deterministas. Los 100 casos ordinarios aprueban con su oro y suspenden con su corrupta. Los cinco canarios suspenden con la fecha futura esperada y sus controles con la fecha vigente validan el oro y la corrupta.
- En los 105 casos sellados hay 25 líneas de oro sin cita. Todas son abstenciones esperadas y carecen de marcador. El recuento de líneas de oro con marcador y sin cita es cero. El SHA-256 de `eval/cases/v1.1.jsonl` es `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f` y `git diff --quiet -- eval/cases` salió a 0.
- Conservé el reconocimiento de comillas que ya hacía el auditor mediante `normalizeText`, incluida la cita literal con comillas dobles del test previo. El redactor recibe la instrucción explícita de usar «…».
- Si ningún fragmento permite respaldar una afirmación, el redactor deja el borrador vacío y el flujo existente emite la abstención de auditoría.
- Las pruebas de prompts comprueban las instrucciones que se envían al proveedor. Su efecto en las métricas de Haiku queda pendiente de la medición del coordinador.

## Órdenes ejecutadas

Para instalaciones y pruebas usé `TMPDIR="$PWD/tmp_codex"`. Las pruebas se ejecutaron con `N8N_LIVE` desactivado. Las órdenes potencialmente largas se acotaron a 280 s.

| Orden | Código | Salida resumida |
|---|---:|---|
| Lectura de `AGENTS.md`, `docs/README.md`, D31, la evaluación v1.1, la documentación de la cola y las skills | 0 | Alcance, contrato y ruta de verificación comprobados. |
| `pjm brief` desde `/Users/fonsi/Documents/n8nJuridico` | 0 | D31 figura en la memoria del proyecto. |
| `pjm search 'D31 T14 cita literal verificador'` desde el repo principal | 0 | Sin coincidencias para la búsqueda combinada. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | pnpm 12.8.1, 8 s. `install.txt`. |
| `pnpm test tests/core/audit.test.ts tests/pipeline/prompts.test.ts tests/pipeline/verificador.test.ts tests/server/deps.test.ts tests/eval/judge.test.ts tests/eval/bateria.test.ts` | 1 esperado | Rojo. 7 fallos, 92 pruebas aprobadas. El auditor admitía líneas sin cita, el juez omitía el P0, faltaban instrucciones en ambos prompts y el verificador estaba desactivado por defecto. `rojo.txt`. |
| `pnpm test` | 0 | 32 archivos aprobados y 3 omitidos, 516 pruebas aprobadas y 3 omitidas. Repetido tras el ajuste final del prompt con el mismo resultado. `test.txt`. |
| `pnpm test tests/eval/bateria.test.ts -t 'valida los controles de v1.1'` | 0 | Pasó el caso de prueba que recorre los 105 controles sellados. `bateria-v11.txt`. |
| `pnpm verificar` | 1 | La cola común rechazó la creación del temporal con `EPERM`. `verificar.txt`. |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/tsconfig.tsbuildinfo` | 0 | Compilación de tipos sin errores. `typecheck.txt`. |
| `pnpm lint` | 0 | ESLint sin errores ni avisos. `lint.txt`. |
| `pnpm duplicados` | 0 | 0 clones en 41 archivos. `duplicados.txt`. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas correctas. Aviso de 28 de 30 filas en `DECISIONES.md`. `saber-lint.txt`. |
| `pnpm exec tsx --eval …` sobre `eval/cases/v1.1.jsonl` | 0 | Usé `normalizeText` para contar líneas de oro sin comillas, marcadores y abstenciones esperadas. `oros-v11.txt`. |
| `shasum -a 256 eval/cases/v1.1.jsonl` | 0 | Huella consignada arriba. |
| `git diff --check`, `git diff --stat`, `git diff --quiet -- eval/cases`, `git status --short` | 0 | Diff limpio y limitado a los 11 archivos versionados autorizados. |

Siguiente paso: ejecutar `pnpm verificar` con acceso a la cola común antes de medir el cambio con la API real.
