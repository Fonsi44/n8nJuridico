# T45-SELLO

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables.
- `superpowers:test-driven-development` para reproducir los tres rechazos ausentes antes de cambiar el arnés.
- `superpowers:verification-before-completion` para comprobar los códigos y las salidas de las puertas.
- `cierre-de-sesion` para revisar el estado del worktree, ejecutar el lint del conocimiento y dejar este recibo.

## Bloqueado

- La primera invocación de `pnpm exec vitest` activó automáticamente la reconciliación de dependencias de pnpm y descargó paquetes de npm. Esto incumplió la restricción de red. Las invocaciones posteriores usaron modo offline y desactivaron esa reconciliación. No se llamó a Anthropic.
- La mutación de ambos archivos completos y `pnpm verificar` agotaron el límite de 285 segundos. El 100 % obtenido en las líneas modificadas solo acredita ese alcance y queda pendiente el umbral por archivo completo. La puerta integral completó las etapas previas a mutación con Postgres local.

## Cambiado

- `eval/contradicciones.ts` fija las tres huellas y añade una lectura que coteja los bytes y devuelve el texto verificado.
- `eval/medir-contradicciones.ts` exige los tres sellos antes de validar y abrir el pool o configurar el proveedor.
- `tests/eval/contradicciones-cli.test.ts` comprueba las tres huellas en el prerregistro, altera cada archivo por separado y usa dobles de Git, Postgres y proveedor.
- `tmp_codex/RESULTADO.md` y `tmp_codex/salidas/` contienen el recibo y la evidencia.

## Encontrado

- Reordenar la lista final conservaba sus 66 identificadores y el CLI llegaba a estimar el presupuesto. La prueba roja lo reproduce con un presupuesto local insuficiente.
- El arnés procesa los mismos bytes que acaba de verificar. El validador independiente conserva su lectura habitual para poder diagnosticar ediciones de la batería.
- Se cotejan ambas listas aunque la medición solicite solo una mitad.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief`, `pjm search "contradicciones"` y `pjm precheck` de los tres archivos de código y pruebas, desde el repo principal | 0 | A03 P2 registrado. Los prechecks terminaron correctamente. |
| `shasum -a 256 eval/cases/contradicciones-v1*` | 0 | Las tres huellas reales coinciden con el encargo. |
| `cp -cR /Users/fonsi/Documents/n8nJuridico/node_modules node_modules` | 0 | Reutilización local de dependencias. |
| `pnpm exec vitest run tests/eval/contradicciones-cli.test.ts` | 1 | Rojo esperado. `Tests 3 failed \| 3 passed (6)`. Para la lista final se recibió `La medición estima 2.871248 € y quedan 0 €` en lugar de un error de SHA-256. Véase `rojo.txt`. |
| `pnpm exec vitest run tests/eval/contradicciones-*.test.ts tests/eval/contradicciones.test.ts` | 1, 0, 0 | Una primera implementación alteró las pruebas del validador independiente. Tras limitar el sello a la medición, `Test Files 3 passed (3)`, `Tests 59 passed (59)` en la ejecución final. |
| Stryker focal inicial | 1 | Falló la prueba inicial del validador independiente, corregida después. |
| `node herramientas/saber.mjs lint` | 0 | `ok: 17 páginas`. Avisos de topes existentes de CLAUDE y DECISIONES. |
| `git diff --check` | 0 | Sin salida. |

| `pnpm typecheck` | 0 | `tsc --noEmit`, sin diagnósticos. |
| `pnpm lint` | 0 | `eslint --max-warnings 0`, sin diagnósticos. |
| `timeout 285 pnpm exec stryker run --mutate 'eval/medir-contradicciones.ts,eval/contradicciones.ts' --tempDirName tmp_codex/salidas/stryker-tmp --reporters clear-text --concurrency 6` | 124 | `Instrumented 2 source file(s) with 593 mutant(s)`, `Initial test run succeeded. Ran 59 tests`. Sin puntuación final. |
| Stryker por rangos, primera tentativa | 1 | `ENOENT` al copiar un temporal del Stryker general concurrente. Se excluyó ese directorio en una configuración temporal derivada. |
| `timeout 285 pnpm exec stryker run tmp_codex/salidas/stryker-aislado.mjs --mutate 'eval/medir-contradicciones.ts:182-188,eval/contradicciones.ts:194-213' --tempDirName tmp_codex/salidas/stryker-sello-aislado --reporters clear-text,progress --concurrency 4` | 0 | `Final mutation score of 100.00` en ambos rangos. 13 detectados por pruebas, 11 errores de mutación, 0 supervivientes. |
| `timeout 285 pnpm verificar` | 124 | `Test Files 42 passed (42)`, `Tests 847 passed (847)`, cobertura de ramas 98,02 %, 0 clones. Stryker global quedó en `242/4649 tested` según el último progreso. |
| `git status --short` | 0 | Solo tres archivos versionados modificados, todos permitidos. El recibo y las salidas están ignorados por Git. |

Siguiente paso: completar la mutación por archivo y la puerta integral en una ejecución del coordinador con tiempo suficiente.
