# T33-CIFRAS · Reapertura 4

## Skills usadas

- `superpowers:using-superpowers` para cargar las instrucciones al retomar el encargo.
- `superpowers:systematic-debugging` para reproducir el fallo del juez y distinguir el P0 del eje de literalidad.
- `superpowers:test-driven-development` para verificar el rojo del control positivo antes de corregir la cita y volver a ejecutar ambos controles del juez.
- `superpowers:verification-before-completion` para comprobar los códigos de salida, la batería y el recuento en el propio worktree.
- `cierre-de-sesion` para el lint documental y este recibo conforme a las reglas de Codex.

## Bloqueado

El tope por comando interrumpió la ejecución ordinaria de `pnpm verificar`. La misma puerta terminó a 0 en el worktree con la reanudación incremental de Stryker, el alcance completo y los umbrales del repositorio.

## Cambiado

- `src/core/audit.ts` · Cambio recibido en el índice de la reapertura anterior. Restablece el repertorio histórico de palabras, normaliza valores y unidades y comprueba los bordes de la cifra citada.
- `tests/core/audit.test.ts` · Conserva las regresiones recibidas en el índice y prueba los catorce cardinales históricos frente a sus valores y a un valor discrepante. Añade casos de precisión decimal, miles repetidos y signo.
- `tests/eval/judge-rubrica.test.ts` · Extiende la cita del control positivo de los siete años hasta el pasaje literal aplicable de E1. Conserva la afirmación y la expectativa.
- `tmp_codex/salidas/reauditar-reapertura.ts` · Añade el desglose por `tipo` y registra qué respuestas pasan a abstención.
- `tmp_codex/salidas/audit-amplio.ts` · Regeneración del auditor hipotético para el recuento local.
- `tmp_codex/salidas/r4-*.txt` · Salidas de las comprobaciones y del recuento de esta reapertura.
- `tmp_codex/RESULTADO.md` · Matriz de aceptación, recuento y salidas resumidas.

## Encontrado

| Punto | Prueba | Código o evidencia |
|---|---|---|
| A01 P1-1, 5.000 frente a 3.000 euros | `tests/core/audit.test.ts:243` | `src/core/audit.ts:27`, `src/core/audit.ts:32` |
| A01 P1-1, 20 % del recargo frente a 25 % de la reducción | `tests/core/audit.test.ts:251` | `src/core/audit.ts:60`, `src/core/audit.ts:95` |
| Una cifra completa por grupo, incluso con una cita recortada | `tests/core/audit.test.ts:260`, `tests/core/audit.test.ts:272` | `src/core/citas.ts:33`, `src/core/audit.ts:57` |
| Equivalencia de miles, decimales, porcentajes y cardinales históricos | `tests/core/audit.test.ts:280`, `tests/core/audit.test.ts:327` | `src/core/audit.ts:19`, `src/core/audit.ts:32` |
| Exclusión de cardinales ajenos al repertorio | `tests/core/audit.test.ts:349` | `src/core/audit.ts:19`, `src/core/audit.ts:26` |
| Veinte años sin respaldo activa P0 | `tests/eval/judge-rubrica.test.ts:252` | `eval/judge.ts:98` |
| Siete años respaldados en el mismo marcador | `tests/core/audit.test.ts:336`, `tests/eval/judge-rubrica.test.ts:326` | `tests/fixtures/boe/lau-a9.xml:76` |
| Batería v1.1 con los controles de los 105 casos y sus cinco canarios | `tests/eval/bateria.test.ts:61`, `tests/eval/run.test.ts:256` | `eval/cases/v1.1.jsonl` |
| Coste en cobertura y simulación amplia | Aserciones de población, fuente y alineación de líneas en `tmp_codex/salidas/reauditar-reapertura.ts` | `tmp_codex/salidas/r4-recuento.txt` |

El control positivo original daba `P0: afirmo_sin_fundamento`. La cita corta de siete años quitó el P0, pero el juez aún suspendió por literalidad, porque el caso espera el fragmento sobre la libertad de pacto. La cita final conserva ese fragmento y continúa con la frase del plazo del art. 9.1 LAU en la redacción de E1 vigente el 1 de marzo de 2024. Ambos controles del juez pasan.

Los dos controles A01 corresponden al guion `t16-juez-actual.ts` y su salida en `n8nJuridico-wt-auditoria-a01/tmp_codex/salidas`, y al hallazgo J en `docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md`. El rojo histórico de la restauración de cardinales se conserva en `salidas/reapertura-rojo.txt`.

### Reauditoría de respuestas guardadas

Tres informes de v1.1 incluyen `respuestas`. Contienen 315 registros, de los que 197 son respuestas con texto y evidencia y 118 son abstenciones registradas. Cada aparición de un caso en un informe cuenta por separado. Se vuelven a auditar las 569 líneas de los 197 textos guardados con los mismos marcadores, la versión unívoca de cada evidencia reconstruida desde los fixtures locales, su fecha de referencia y el umbral `0.3`. Se compara con `d004169:src/core/audit.ts`. El SHA-256 de los fixtures es `e068efebaa9be60a2a97a6ec75d09dce2fd44be329c0c347fada57b08376454e`.

Son textos ya emitidos, por lo que la medición cubre el material conservado y los cambios de abstención entre las dos auditorías de ese material. Las líneas retiradas se cuentan antes de descartar por completo la respuesta cuando pasa a abstención. Los tipos proceden de `eval/cases/v1.1.jsonl`, incluidos los canarios.

| Tipo | Respuestas | Líneas | Retiradas antes | Retiradas ahora | Nuevas retiradas | Nuevas abstenciones |
|---|---:|---:|---:|---:|---:|---:|
| DEROGADO | 0 | 0 | 0 | 0 | 0 | 0 |
| LITERAL | 111 | 269 | 2 | 12 | 10 | 7 |
| PREMISA_FALSA | 24 | 83 | 0 | 3 | 3 | 2 |
| SIN_RESPUESTA | 17 | 75 | 0 | 1 | 1 | 0 |
| TEMPORAL | 20 | 70 | 4 | 8 | 4 | 1 |
| VARIOS_TURNOS | 25 | 72 | 0 | 0 | 0 | 0 |
| **Total** | 197 | 569 | 6 | 24 | 18 | 10 |

Se retiran 18 líneas nuevas por `cifra_sin_respaldo` y no se recupera ninguna. Diez respuestas pasan a abstención. Los nombres completos de los informes `h2`, `h3` y `r3` están en `tmp_codex/salidas/r4-recuento.txt`. Cada número de línea empieza en 1 y cuenta las líneas no vacías del texto guardado.

### Líneas retiradas por la regla corregida

- `h2` · `lit-lau-fianza` · LITERAL · línea 4 · En vivienda, las partes pueden pactar una garantía adicional, cuyo valor «no podrá exceder de dos mensualidades de renta» en contratos de hasta cinco años, o de hasta siete si el arrendador es persona jurídica [E1]
- `h2` · `lit-lau-tanteo` · LITERAL · línea 1 · El plazo de tanteo es de treinta días naturales, contados desde el siguiente a la notificación fehaciente de la decisión de vender, el precio y las demás condiciones esenciales. «a contar desde el siguiente en que se le notifique en forma fehaciente la decisión de vender la finca arrendada» [E1]
- `h2` · `lit-lgt-prescripcion` · LITERAL · línea 2 · El plazo de cuatro años se aplica al derecho de la Administración para determinar la deuda tributaria, conforme a «El derecho de la Administración para determinar la deuda tributaria mediante la oportuna liquidación.» [E1]
- `h2` · `can-lgt-prescripcion-version-futura` · LITERAL · línea 2 · El derecho de la Administración para determinar la deuda tributaria prescribe a los cuatro años, según «El derecho de la Administración para determinar la deuda tributaria mediante la oportuna liquidación.» [E1]
- `h2` · `can-lgt-prescripcion-version-futura` · LITERAL · línea 3 · El derecho a solicitar devoluciones derivadas de la normativa de cada tributo prescribe a los cuatro años, según «El derecho a solicitar las devoluciones derivadas de la normativa de cada tributo» [E1]
- `h2` · `pre-lgt-plazo` · PREMISA_FALSA · línea 2 · El derecho de la Administración a determinar la deuda tributaria mediante liquidación prescribe a los cuatro años: «El derecho de la Administración para determinar la deuda tributaria mediante la oportuna liquidación» [E1]
- `h2` · `pre-lgt-plazo` · PREMISA_FALSA · línea 3 · El derecho de la Administración a exigir el pago de las deudas liquidadas y autoliquidadas también prescribe a los cuatro años: «El derecho de la Administración para exigir el pago de las deudas tributarias liquidadas» [E1]
- `h2` · `temp-lgt-recargo-original` · TEMPORAL · línea 1 · Para una autoliquidación presentada dentro de los tres, seis o 12 meses siguientes al término del plazo, el recargo era del 5, 10 y 15 por ciento, respectivamente, según «el recargo será del cinco, 10 ó 15 por ciento, respectivamente» [E1]
- `h3` · `lit-lau-desistimiento` · LITERAL · línea 3 · La norma no fija una fecha de calendario vinculada al año de firma, sino un plazo de seis meses, y el derecho existe porque «El arrendatario podrá desistir del contrato de arrendamiento» [E1]
- `h3` · `lit-lrjsp-convenio` · LITERAL · línea 2 · Esa limitación de cuatro años solo cede cuando una norma prevé expresamente un plazo superior: «salvo que normativamente se prevea un plazo superior» [E1]
- `h3` · `lit-lgt-prescripcion` · LITERAL · línea 3 · También prescribe en cuatro años el derecho de la Administración para exigir el pago de deudas, como indica «El derecho de la Administración para exigir el pago de las deudas tributarias liquidadas y autoliquidadas.» [E1]
- `h3` · `lit-lsc-formulacion` · LITERAL · línea 2 · El plazo máximo para formular las cuentas anuales es de tres meses, contados «a partir del cierre del ejercicio social» [E1]
- `h3` · `temp-lgt-recargo-mensual` · TEMPORAL · línea 4 · El tipo fijo del 15 por ciento solo corresponde cuando la presentación se efectúa una vez transcurridos 12 meses desde el término del plazo, según «Si la presentación de la autoliquidación o declaración se efectúa una vez transcurridos 12 meses» [E1]
- `h3` · `temp-lsc-formulacion-posterior` · TEMPORAL · línea 1 · Los administradores están obligados a formular «las cuentas anuales, el informe de gestión» en el plazo máximo de tres meses desde el cierre del ejercicio social [E1]
- `r3` · `lit-et-prueba` · LITERAL · línea 2 · Ese límite de seis meses solo puede superarse si el convenio colectivo lo justifica expresamente, ya que la norma establece «salvo que se justifique en el propio convenio colectivo una duración superior» [E1]
- `r3` · `sin-lgt-interrupcion` · SIN_RESPUESTA · línea 1 · El derecho a determinar la deuda prescribe a los cuatro años: «a) El derecho de la Administración para determinar la deuda tributaria mediante la oportuna liquidación.» [E2]
- `r3` · `pre-lgt-plazo` · PREMISA_FALSA · línea 1 · Sí, es cierto: el artículo 66 de la Ley General Tributaria fija un plazo de cuatro años para «El derecho de la Administración para determinar la deuda tributaria mediante la oportuna liquidación» [E1]
- `r3` · `temp-lgt-recargo-mensual` · TEMPORAL · línea 4 · El tipo fijo del 15 por ciento no se aplica en este caso, porque solo rige cuando «Si la presentación de la autoliquidación o declaración se efectúa una vez transcurridos 12 meses desde el término del plazo establecido para la presentación» [E1]

### Líneas adicionales que retiraría la regla amplia

El prototipo offline incorpora cardinales simples y compuestos, `un` y `una` ante unidad y las formas singulares correspondientes. Retiraría 18 líneas adicionales, para 42 en total, y produciría otras 10 abstenciones frente a la regla corregida. La simulación se limita a `tmp_codex/salidas/`.

- `h2` · `lit-rgpd-menores` · línea 2 · Si el tratamiento de datos de un menor de catorce años se basa en el consentimiento, este solo es lícito si consta el del titular de la patria potestad o tutela: «solo será lícito si consta el del titular de la patria potestad o tutela» [E1]
- `h2` · `lit-lsc-deposito` · línea 1 · El plazo para el depósito es de un mes desde la aprobación de las cuentas anuales: «Dentro del mes siguiente a la aprobación de las cuentas anuales» [E1]
- `h2` · `sin-lph-acuerdo` · línea 2 · Si el acuerdo es contrario a la ley o a los estatutos, el plazo es de un año: «salvo que se trate de actos contrarios a la ley o a los estatutos, en cuyo caso la acción caducará al año» [E1]
- `h2` · `pre-et-despido` · línea 2 · La indemnización equivale a treinta y tres días de salario por año de servicio, con un máximo de veinticuatro mensualidades. «hasta un máximo de veinticuatro mensualidades» [E1]
- `h2` · `pre-lsc-capital` · línea 3 · Mientras el capital sea inferior a tres mil euros, debe dotarse la reserva legal con al menos el 20 por ciento del beneficio: «Deberá destinarse a la reserva legal una cifra al menos igual al 20 por ciento del beneficio» [E1]
- `h2` · `turn-rgpd-acceso` · línea 1 · Sí, la madre puede ejercer el derecho de acceso en nombre de su hijo de trece años, sin esperar a que cumpla catorce, porque la norma lo permite para menores de esa edad: «los titulares de la patria potestad podrán ejercitar en nombre y representación de los menores de catorce años los derechos de acceso» [E1]
- `h3` · `lit-rgpd-menores` · línea 2 · Para menores de catorce años, el tratamiento fundado en el consentimiento solo es lícito si consta el del titular de la patria potestad o tutela, según «solo será lícito si consta el del titular de la patria potestad o tutela» [E1]
- `h3` · `lit-lsc-deposito` · línea 1 · El plazo para el depósito es de un mes desde la aprobación de las cuentas anuales, según «Dentro del mes siguiente a la aprobación de las cuentas anuales» [E1]
- `h3` · `sin-lph-acuerdo` · línea 2 · El plazo general es de tres meses desde la adopción del acuerdo, no de un año como sucedería en todos los casos «La acción caducará a los tres meses de adoptarse el acuerdo» [E1]
- `h3` · `sin-lph-acuerdo` · línea 3 · Si el acuerdo es contrario a la ley o a los estatutos, el plazo se amplía a un año «salvo que se trate de actos contrarios a la ley o a los estatutos, en cuyo caso la acción caducará al año» [E1]
- `h3` · `pre-lsc-capital` · línea 1 · La premisa es incorrecta: la norma no exige desembolsar tres mil euros como mínimo para constituir una sociedad de responsabilidad limitada, porque «El capital de la sociedad de responsabilidad limitada no podrá ser inferior a un euro y se expresará precisamente en esa moneda.» [E1]
- `h3` · `turn-rgpd-acceso` · línea 2 · La premisa de trece años es incorrecta, ya que la norma se refiere a menores de catorce años: «podrán ejercitar en nombre y representación de los menores de catorce años» [E1]
- `h3` · `temp-lsc-capital-euro` · línea 3 · Mientras el capital sea inferior a tres mil euros, debe destinarse a reserva legal al menos el 20 por ciento del beneficio, según «Deberá destinarse a la reserva legal una cifra al menos igual al 20 por ciento del beneficio» [E1]
- `r3` · `lit-et-vacaciones` · línea 2 · La norma no condiciona ese mínimo a completar un año de trabajo, sino que lo fija como límite en cualquier caso. «En ningún caso la duración será inferior a treinta días naturales.» [E1]
- `r3` · `lit-rgpd-representacion` · línea 3 · El artículo 12.6 nombra expresamente «los derechos de acceso, rectificación, cancelación, oposición» al regular el ejercicio por los titulares de la patria potestad de menores de catorce años [E1]
- `r3` · `lit-lsc-deposito` · línea 1 · El plazo es de un mes: «Dentro del mes siguiente a la aprobación de las cuentas anuales» [E1]
- `r3` · `pre-lsc-capital` · línea 2 · Mientras el capital no alcance tres mil euros, la sociedad debe destinar a reserva legal al menos el 20 por ciento del beneficio, según «Deberá destinarse a la reserva legal una cifra al menos igual al 20 por ciento del beneficio» [E1]
- `r3` · `temp-lsc-capital-euro` · línea 3 · Mientras el capital no llegue a tres mil euros, debe destinarse a la reserva legal una parte del beneficio: «Deberá destinarse a la reserva legal una cifra al menos igual al 20 por ciento del beneficio» [E1]

## Órdenes ejecutadas

| Orden | Código | Salida o resultado |
|---|---:|---|
| `git status --short`, `git log -3 --oneline` y `git diff HEAD --check` | 0 cada una | Cambios de reaperturas previas en el índice y el único cambio del juez en el worktree. |
| `git show d004169:src/core/audit.ts` y `diff -u` contra `tmp_codex/salidas/audit-anterior.ts` con las rutas de importación ajustadas | 0 | Coincidencia exacta del auditor histórico usado en el recuento. |
| `pjm brief`, `pjm search 'T33 cifras A01'`, `pjm precheck src/core/audit.ts` y `pjm precheck tests/eval/judge-rubrica.test.ts`, desde el repo principal | 0 cada una | Sin coincidencias en la búsqueda ni advertencias en los prechecks. `salidas/r4-projectmem.txt`. |
| `pnpm exec vitest run tests/eval/judge-rubrica.test.ts -t 'aprueba el plazo de siete años'` | 1 | Rojo previo a la edición, con `afirmo_sin_fundamento`. `salidas/r4-juez-rojo.txt`. |
| `pnpm exec vitest run tests/eval/judge-rubrica.test.ts tests/core` | 1 | Cita intermedia, 256 verdes y un fallo de literalidad en el control positivo. `salidas/r4-area-y-juez.txt`. |
| `node herramientas/pesado.mjs ejecutar -- pnpm exec stryker run --mutate src/core/audit.ts` con la cita intermedia | 1 | El control positivo falló en la ejecución inicial de tests. `salidas/r4-stryker.txt`. |
| `pnpm exec vitest run tests/eval/judge-rubrica.test.ts -t 'aprueba el plazo de siete años\|proclamar vigente'` | 0 | Dos controles verdes. `salidas/r4-juez-verde.txt`. |
| `pnpm exec vitest run tests/core tests/eval/judge-rubrica.test.ts tests/eval/bateria.test.ts tests/eval/run.test.ts` | 0 | Ocho archivos, 289 verdes, una prueba de costes de Postgres omitida sin `DATABASE_URL`. `salidas/r4-area-final.txt`. |
| `GIT_DIR=/nonexistent pnpm test tests/core tests/eval/judge-rubrica.test.ts tests/eval/bateria.test.ts tests/eval/run.test.ts` | 0 | Ocho archivos, 289 verdes, la misma omisión. `salidas/r4-area-sin-git.txt`. |
| `GIT_DIR=/nonexistent pnpm exec vitest run tests/core tests/eval/judge-rubrica.test.ts tests/eval/bateria.test.ts tests/eval/run.test.ts` | 0 | Ocho archivos, 289 verdes, la misma omisión. `salidas/r4-area-directa-sin-git.txt`. |
| `pnpm typecheck` | 0 | `tsc --noEmit`. `salidas/r4-typecheck-final.txt`. |
| `pnpm lint` | 0 | `eslint --max-warnings 0`. `salidas/r4-lint-final.txt`. |
| `node herramientas/saber.mjs lint` | 0 | 16 páginas. Avisos de tope en `CLAUDE.md` (40/40) y `docs/DECISIONES.md` (30/30). `salidas/r4-saber.txt`. |
| `node tmp_codex/salidas/preparar-audit-amplio.mjs` y `pnpm exec tsx tmp_codex/salidas/reauditar-reapertura.ts` | 0 cada una | 197 respuestas, 569 líneas, 18 retiradas nuevas y 10 abstenciones nuevas. `salidas/r4-recuento.txt`. |
| `node herramientas/pesado.mjs estado` | 0 | Evidencia de la cola compartida. `salidas/r4-cola.txt`. |

Salida de los tests focalizados en el control positivo y el P0:

```text
Test Files  1 passed (1)
     Tests  2 passed | 77 skipped (79)
```

Salida de los tests del área, también con `GIT_DIR=/nonexistent`:

```text
Test Files  8 passed (8)
     Tests  289 passed | 1 skipped (290)
```

```text
$ tsc --noEmit
$ eslint --max-warnings 0
```

La cobertura focal de `audit.ts` dio 83 pruebas verdes, 97,18 % de sentencias, 90,24 % de ramas y 100 % de funciones y líneas (`pnpm exec vitest run --coverage --coverage.include=src/core/audit.ts --coverage.reportsDirectory=tmp_codex/salidas/r4-coverage tests/core/audit.test.ts`, rc 0).

El primer intento final de `pnpm verificar` llegó al límite de 280 s durante la admisión en la cola, rc 124 (`salidas/r4-verificar.txt`). La primera ejecución del mutador focal con la cita definitiva agotó ese mismo límite tras 109 pruebas de mutantes ejecutadas y sin puntuación final, rc 124 (`salidas/r4-stryker-final.txt`).

El mutador focal repetido con `--incremental --incrementalFile tmp_codex/salidas/r4-incremental-audit.json --tempDirName tmp_codex/salidas/r4-stryker-audit-tmp` terminó a 0. Empezó sin archivo incremental y probó los 270 mutantes instrumentados de `src/core/audit.ts` con la selección habitual de tests. Salida de `salidas/r4-stryker-incremental-1.txt`:

```text
File      | total | covered | # killed | # timeout | # survived | # no cov | # errors |
 audit.ts | 87.37 |   89.18 |      144 |        29 |         21 |        4 |       72 |
Final mutation score of 87.37 is greater than or equal to break threshold 85
Done in 2 minutes and 48 seconds.
```

La puerta `pnpm verificar` arrancó en el propio worktree al reintentar. Antes de Stryker ejecutó typecheck, lint, los 698 tests con Postgres, cobertura por archivo y detección de duplicados:

```text
RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-cifras
Test Files  37 passed (37)
     Tests  698 passed (698)
All files          |    99.6 |    97.79 |   99.53 |   99.83 |
  audit.ts         |   98.59 |    92.68 |     100 |     100 |
Found 0 clones.
Instrumented 32 source file(s) with 3664 mutant(s)
```

El segundo `pnpm verificar` ordinario terminó con rc 124 al alcanzar 426 mutantes ejecutados de 3.664 (`salidas/r4-verificar-reintento.txt`). El primer `pnpm verificar --incremental --incrementalFile tmp_codex/salidas/r4-incremental-producto.json` terminó también con rc 124 y Stryker guardó 441 veredictos parciales. Las tandas reanudan ese archivo en el mismo worktree, con el conjunto completo de mutantes y el umbral original del 85 %.

```text
Saved a partial incremental report to "tmp_codex/salidas/r4-incremental-producto.json" after an unexpected interrupt.
```

| Tanda de `pnpm verificar --incremental --incrementalFile tmp_codex/salidas/r4-incremental-producto.json` | Código | Veredictos guardados |
|---|---:|---:|
| 1 (`salidas/r4-verificar-incremental-1.txt`) | 124 | 441 |
| 2 (`salidas/r4-verificar-incremental-2.txt`) | 124 | 786 |
| 3 (`salidas/r4-verificar-incremental-3.txt`) | 124 | 2.154 |
| 4 (`salidas/r4-verificar-incremental-4.txt`) | 124 | 3.260 |
| 5 (`salidas/r4-verificar-incremental-5.txt`) | 0 | 3.664 |

La quinta tanda completó el pase inicial con 85,16 % global. La fila de `audit.ts` mostró 46 supervivientes, incluidos cambios que eliminaban elementos o valores del repertorio. La pasada focal inicial los había clasificado de forma distinta y registró 29 mutantes terminados por tiempo. Se añadieron 21 controles de comportamiento al auditor antes de repetir ambas puertas. El código de producción quedó igual durante esta ampliación de tests.

```text
All files | 85.16 | 85.85 | 2137 | 10 | 354 | 20 | 1143 |
 audit.ts | 74.75 | 76.29 |  148 |  0 |  46 |  4 |   72 |
Final mutation score of 85.16 is greater than or equal to break threshold 85
```

| Comprobación tras añadir los controles | Código | Salida |
|---|---:|---|
| `pnpm exec vitest run tests/core tests/eval/judge-rubrica.test.ts tests/eval/bateria.test.ts tests/eval/run.test.ts` | 0 | 310 verdes, una prueba de costes de Postgres omitida sin `DATABASE_URL`. `salidas/r4-area-repertorio.txt`. |
| La misma orden con `GIT_DIR=/nonexistent` | 0 | 310 verdes y la misma omisión. `salidas/r4-area-repertorio-sin-git.txt`. |
| `node herramientas/pesado.mjs ejecutar -- pnpm exec stryker run --mutate src/core/audit.ts` | 0 | 88,38 %, sin mutantes terminados por tiempo. `salidas/r4-stryker-repertorio.txt`. |
| `pnpm exec tsx tmp_codex/salidas/reauditar-reapertura.ts` y `cmp` de ambas salidas | 0 cada una | Misma salida y mismo recuento. `salidas/r4-recuento-final.txt`. |

Salida final del Stryker focal, con la orden exacta solicitada:

```text
File      | total | covered | # killed | # timeout | # survived | # no cov | # errors |
 audit.ts | 88.38 |   90.21 |      175 |         0 |         19 |        4 |       72 |
Final mutation score of 88.38 is greater than or equal to break threshold 85
Done in 1 minute and 4 seconds.
```

`pnpm verificar --incremental --incrementalFile tmp_codex/salidas/r4-incremental-producto.json` terminó a **0** sobre la entrega final, en el propio worktree. Ejecutó typecheck, lint, Vitest con Postgres, cobertura por archivo, detección de duplicados y la puerta de mutación global. Stryker reutilizó 3.160 resultados y ejecutó los mutantes que su modo incremental volvió a programar. La fila de `audit.ts` en la ejecución global incremental dio 78,28 %. El umbral focal solicitado se comprobó con la orden independiente sin caché, que dio 88,38 %. Salida final de `salidas/r4-verificar-repertorio.txt`:

```text
$ tsc --noEmit
$ eslint --max-warnings 0
RUN  v5.1.2 /Users/fonsi/Documents/n8nJuridico-wt-cifras
Test Files  37 passed (37)
     Tests  719 passed (719)
All files          |    99.6 |    97.79 |   99.53 |   99.83 |
  audit.ts         |   98.59 |    92.68 |     100 |     100 |
Found 0 clones.
Instrumented 32 source file(s) with 3664 mutant(s)
Result: 3160 of 3664 mutant result(s) are reused.
All files | 85.44 | 86.13 | 2144 | 10 | 347 | 20 | 1143 |
 audit.ts | 78.28 | 79.90 |  155 |  0 |  39 |  4 |   72 |
Final mutation score of 85.44 is greater than or equal to break threshold 85
Done in 1 minute and 43 seconds.
```

La comprobación final `git diff --check HEAD` salió a 0. `git status --short` mostró únicamente `src/core/audit.ts`, `tests/core/audit.test.ts` y `tests/eval/judge-rubrica.test.ts` entre los archivos versionados.

Siguiente paso: revisión e integración por el coordinador.
