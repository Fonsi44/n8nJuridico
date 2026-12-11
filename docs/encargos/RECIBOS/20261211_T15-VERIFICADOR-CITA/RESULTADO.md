# T15-VERIFICADOR-CITA

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables al encargo.
- `superpowers:brainstorming` y `superpowers:writing-plans` para revisar el diseño ya fijado y ordenar las tandas. Primero pruebas, después esquema y prompt, después cotejo. El encargo fijó el alcance y autorizó ejecutarlo directamente.
- `superpowers:test-driven-development` para reproducir los fallos antes de modificar el verificador y aislar después el fallo de literalidad con el nuevo esquema.
- `superpowers:systematic-debugging` para identificar el fallback del esquema antiguo y reproducir por separado la aceptación de citas ausentes, cortas o ajenas a las referencias.
- `superpowers:requesting-code-review` para una revisión independiente del diff y del paso de evidencia al redactor. Sin hallazgos bloqueantes.
- `superpowers:verification-before-completion` y `cierre-de-sesion` para comprobar los códigos de salida, el alcance del diff y el lint documental, y dejar este recibo al coordinador.

## Bloqueado

- `pnpm verificar` salió a 1. La cola común devolvió `EPERM` al crear el ticket en `/Users/fonsi/.cache/n8njuridico/pesado/`, antes de admitir el trabajo. Quedan pendientes la cobertura v8 y las mutaciones de Stryker. TypeScript, ESLint y duplicación se comprobaron por separado. [Salida](salidas/verificar.txt)
- La batería sellada queda sin medir para T15. El encargo prohíbe llamar a la API real.

## Cambiado

- `src/pipeline/verificador.ts` exige `fragmento` en el esquema y el prompt, y acepta un veredicto positivo solo si `verifyQuote` lo encuentra en alguna evidencia referenciada.
- `tests/pipeline/verificador.test.ts` cubre el esquema, el prompt, la selección, los rechazos, la corrección de premisa falsa, el fallback y la propiedad de fast-check.
- `tests/pipeline/run.test.ts` comprueba la abstención antes de redactar y que el redactor recibe el texto filtrado sin un campo adicional para el fragmento.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` recogen las comprobaciones y sus salidas.

## Encontrado

- El esquema anterior rechazaba un veredicto con el campo nuevo y conservaba toda la evidencia. Con el esquema actualizado, el segundo rojo confirmó por separado que la selección anterior aceptaba citas ausentes, cortas o ajenas a `refs`.
- El prompt conserva la respuesta parcial, la corrección de una premisa falsa y la repregunta con una cita obligatoria. `verifyQuote` comprueba literalidad y mínimos según sus reglas existentes. Decidir si esa cita contesta a la pregunta sigue siendo tarea del verificador.
- Una salida que incumple el esquema conserva toda la evidencia para redacción y auditoría. Un veredicto positivo bien formado con `refs` vacías o desconocidas, o con una cita sin apoyo en esas referencias, produce abstención.
- La propiedad genera texto arbitrario tras un prefijo ausente de las fuentes y suficientemente largo. El segundo rojo produjo un contraejemplo incluso con sufijo vacío.
- ProjectMem recogía la integración de T14 y el criterio D31. El `precheck` de `verificador.ts` salió sin advertencias.

## Órdenes ejecutadas

| Orden | Código | Resultado |
| --- | ---: | --- |
| Lectura de `AGENTS.md`, `docs/README.md`, antecedentes «Con T14» y `cola-pesados.md` | 0 | Contrato del encargo, evidencia previa y receta de la cola comprobados. |
| `pjm brief`, `pjm search 'verificador'`, `pjm precheck src/pipeline/verificador.ts` desde el repo principal | 0 cada una | Sin incidencias abiertas ni advertencias de precheck. [Brief](salidas/pjm-brief.txt) · [Búsqueda](salidas/pjm-search.txt) · [Precheck](salidas/pjm-precheck.txt) |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Dependencias instaladas con pnpm 12.8.1. [Salida](salidas/install.txt) |
| `pnpm test tests/pipeline`, rojo inicial | 1 | 18 fallos de contrato y conducta, 76 pruebas aprobadas. [Salida](salidas/tests-rojo.txt) |
| `pnpm test tests/pipeline/verificador.test.ts`, rojo tras actualizar esquema y prompt | 1 | Ocho fallos de abstención esperados, 15 pruebas aprobadas. [Salida](salidas/tests-rojo-literal.txt) |
| `pnpm test tests/pipeline`, verde | 0 | 94 pruebas aprobadas en cinco archivos. [Salida](salidas/tests-verde.txt) |
| `pnpm verificar`, cola común, en el worktree | 1 | `EPERM` al publicar el ticket. [Salida](salidas/verificar.txt) |
| `pnpm test`, con `N8N_LIVE=0` y sin `DATABASE_URL` | 0 | 527 pruebas aprobadas y tres de PostgreSQL omitidas. [Salida](salidas/tests-completos.txt) |
| `pnpm typecheck --tsBuildInfoFile tmp_codex/salidas/tsconfig.tsbuildinfo` | 0 | TypeScript pasó. [Salida](salidas/typecheck.txt) |
| `pnpm lint` | 0 | ESLint pasó. [Salida](salidas/lint.txt) |
| `pnpm duplicados` | 0 | Cero clones en 41 archivos. [Salida](salidas/duplicados.txt) |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas comprobadas. Aviso de 28 de 30 filas en `DECISIONES.md`. [Salida](salidas/saber-lint.txt) |
| `node_modules/.bin/vitest run --no-cache tests/pipeline/verificador.test.ts tests/pipeline/run.test.ts`, revisión independiente | 0 | El revisor ejecutó directamente las dos pruebas focales e informó de 55 aprobadas. La comprobación del encargo se hizo con `pnpm test tests/pipeline`. |
| `git diff --check`, `git status --short --untracked-files=all`, `git check-ignore` y comprobación de patrones prohibidos | 0 | Tres archivos versionados permitidos, temporales ignorados, sin errores de espacios ni patrones prohibidos añadidos. [Salida](salidas/alcance.txt) |

Siguiente paso: ejecutar `pnpm verificar` en este worktree desde un entorno con acceso de escritura a la cola común.
