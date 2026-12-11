# T12-JUEZD

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables al encargo.
- `superpowers:brainstorming` para encuadrar el cambio en el diseño ya aprobado en T12-JUEZC y en la especificación §9.
- `superpowers:systematic-debugging` para reproducir los tres huecos e identificar qué comprobaciones aportaban el auditor y el juez.
- `superpowers:test-driven-development` para convertir los `test.fails`, confirmar el rojo y verificar el verde con los controles de falsos positivos.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la suite completa local y el alcance del diff.
- `cierre-de-sesion` para documentar la tanda y ejecutar el lint del conocimiento.

## Bloqueado

- `pnpm verificar` salió con **1** en dos intentos por la cola común del worktree. El supervisor recibió `EPERM: operation not permitted` al abrir el archivo temporal de un ticket en `/Users/fonsi/.cache/n8njuridico/pesado/`, antes de admitir el trabajo. Evidencia en `tmp_codex/salidas/verificar-final.txt`.
- **Stryker para `eval/judge.ts` quedó sin medir**. El **97,4 %** corresponde a la revisión anterior T12-JUEZC. Queda por comprobar el umbral del **90 %** para este diff, junto con la puerta de cobertura de `pnpm verificar`.

## Cambiado

- `eval/judge.ts` vuelve a auditar cada respuesta final con umbral `1`, traduce todos los retiros a P0, deduplica los códigos y detecta jurisdicción ajena por línea. Los cinco ejes mantienen su cálculo.
- `tests/eval/judge-rubrica.test.ts` convierte los tres `test.fails` y cubre los oros de ejemplo, cifras respaldadas, referencias de la UE, el francés como idioma, palabras completas, misma línea y P0 acumulados.
- `tests/eval/judge.test.ts` exige los dos P0 del caso mixto con una cita no literal y otra de una versión antigua, y conserva las expectativas de ejes y conteos.

## Encontrado

- `auditDraft` también devuelve `cita_corta`. Se asignó a `cita_inventada` porque el fragmento es insuficiente para acreditar la cita y el encargo exige un P0 por cada línea retirada.
- La vigencia del auditor usa `refDate` de la evidencia. La puntuación y el P0 preexistente del juez siguen contrastando la versión con `fecha_referencia` del caso. Un test comprueba el P0 del auditor cuando esas fechas difieren y el eje de versión obtiene 2.
- La lista cerrada queda en francés, francesa, alemán, alemana, italiano, italiana, portugués, portuguesa, británico, británica, estadounidense, «de Francia», «de Alemania», «de Italia», «de Portugal», «del Reino Unido» y «de Estados Unidos». Solo activa `jurisdiccion_ajena` si encuentra en la misma línea alguna de las palabras «código», «ley», «ordenamiento», «derecho» o «legislación». El cotejo usa palabras completas Unicode y prescinde de mayúsculas y minúsculas.
- En `main`, `eval/cases/` contiene `ejemplo.jsonl`. Se omitió la validación de `v1.0.jsonl` por ausencia de esa batería.

## Órdenes ejecutadas

| Orden | Salida | Resultado |
| --- | ---: | --- |
| `pjm brief` desde el repo principal | 0 | Memoria del proyecto consultada. |
| `pjm search 'T12-JUEZD'` desde el repo principal | 0 | Sin coincidencias. |
| `pjm precheck eval/judge.ts` desde el repo principal | 0 | Sin avisos. |
| `git ls-tree --name-only main eval/cases/` | 0 | Solo `eval/cases/ejemplo.jsonl`. |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación con pnpm 12.8.1. `salidas/install.txt`. |
| `pnpm test tests/eval` en rojo | 1 | Nueve fallos esperados por P0 ausentes, incluidos los tres antecedentes. 120 pruebas pasaron. `salidas/tests-rojo.txt`. |
| `pnpm test tests/eval` tras implementar | 1 | Las pruebas nuevas pasaron y el caso mixto detectó un P0 adicional que faltaba en su expectativa anterior. `salidas/tests-verde-inicial.txt`. |
| `pnpm test tests/eval` sobre el diff final | 0 | 129 pruebas aprobadas en seis archivos. `salidas/tests-verde.txt`. |
| `pnpm test` | 0 | 477 pruebas aprobadas y 3 omitidas. `salidas/tests-completos.txt`. |
| `node herramientas/pesado.mjs estado` | 0 | La cola común se pudo consultar. `salidas/cola-estado.txt`. |
| `pnpm verificar` por la cola común, primer intento y repetición sobre el diff final | 1, 1 | `EPERM` al crear el ticket. `salidas/verificar.txt` y `salidas/verificar-final.txt`. |
| `pnpm typecheck --incremental false` | 0 | Tipos correctos. `salidas/typecheck.txt`. |
| `pnpm lint` | 0 | ESLint sin avisos. `salidas/eslint.txt`. |
| `pnpm duplicados` | 0 | Cero clones en 40 archivos analizados. `salidas/duplicados.txt`. |
| `node herramientas/saber.mjs lint` | 0 | 11 páginas válidas. Aviso de `docs/DECISIONES.md` por 26 de 30 filas. `salidas/saber-lint.txt`. |
| `git diff --check` y `git status --short` | 0, 0 | Tres archivos versionados modificados, todos autorizados. |

Siguiente paso: ejecutar `pnpm verificar` desde este mismo worktree en un entorno con escritura en la cola común y comprobar el umbral del 90 % de Stryker antes de integrar.
