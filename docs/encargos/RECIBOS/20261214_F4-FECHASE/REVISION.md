# F4-FECHASE · Fecha de vigencia y fecha del hecho

integrar la rama: NO
verificado: SÍ (diff acumulado, pruebas de pipeline y evaluación, tres contrastes sintéticos, informes de mutación y D32)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Evidencia

META con exit 0 y resultado_md true. El diff de las cuatro rutas respecto de c807b5d coincide con el recibo, SHA-256 b49c7a7cc3f19a9d03577f4248abf8c79a0342f8bff298f331a327bd1714e53f. Repetí desde fechas-consulta-e la orden de producto del informe con pnpm test tests/pipeline tests/eval, 944 aprobadas y rc 0. La general es del implementador, con cuatro omisiones de plataforma. En E-tramo{1,2,3}.json confirmé la fuente y 519 claves distintas. De 352 muertos, 24 supervivientes, 29 agotados y 114 errores de compilación resulta 352/376 = 93,62 % sin agotados.

Repetí con /bin/zsh -e los guiones contraste-d-independiente.sh y contraste-relevo-d.sh de tmp_codex/salidas/coord-relevo/fechas en el principal. Pasan 112 y 512 recorridos. Al sustituir las líneas 15–27 del segundo por el siguiente bloque en contraste-relevo-e.sh obtuve rc 1 con 32 búsquedas indebidas de 128, cero omisiones.

```js
for (const x of ['evaluación de bienes','evaluación de garantías','certificación de entregas','liquidación de descuentos','evaluación de activos','certificación de existencias','inscripción de licencias','renovación de autorizaciones']) add(x, x.startsWith('inscripción')||x.startsWith('renovación'),prefijo+'requisitos exige el artículo de '+x)
```

## Hallazgos

- #0127 P1, src/pipeline/plan.ts:139-175. Cruzar dos conjuntos de palabras da por normativa la fecha de evaluación de bienes o garantías, certificación de entregas y liquidación de descuentos. En esas cuatro lecturas también puede fechar el hecho o cuantificar su resultado. runQuestion busca una vez y devuelve sin_evidencia con el conector vacío.
- #0128 P2, líneas 220-236. «¿Qué pagos exige el artículo a 2028-07-14?» pide precisión. Al añadir 7 después de artículo o usar «la ley», busca. D32 observó la versión serie-1 al redactor.
- #0129 P3, líneas 117-133. «¿Qué plazo de X establecía la norma a 2028-07-14?» conserva el día para apelación y lo pierde para desistimiento, caducidad y preaviso respecto a la base.

Revisión única en tmp_codex/salidas/fechase-independiente.md, con 8 discrepancias de 28 variantes adicionales. Reproduje los dos últimos contrastes con validarFechaDelPlan('2028-07-14','2026-12-14',[pregunta]). No sumo las muestras.

Aprendido: nada nuevo

La identificación de la norma y el análisis de la fecha son decisiones distintas. El número del artículo no resuelve la ambigüedad del complemento. La siguiente entrega debe aplicar el mismo criterio en ambos marcos y contrastar pares fuera del vocabulario de prueba.

## Commit

fix(pipeline): F4-FECHASE, comprobar a qué se refiere la fecha de la consulta

Propuesta descartada por selección de versión sin acreditar.
