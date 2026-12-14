# F4-FECHASB · Fecha final, complemento nominal y marco inicial

integrar la rama: NO
verificado: SÍ (344/344, 743/743, 2.128 correctas y una omitida en mi repetición, dos defectos reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Conservar el acumulado en `codex/fechas-consulta` para F4-FECHASC. El cierre ya distingue
la fecha de la norma del vencimiento y el extremo de intervalo de #0101–0102, y recupera
los dos complementos de #0103. #0089 y #0101–0103 siguen abiertas hasta integrar una
solución general. Ningún gasto ni medición de cobertura o exactitud jurídica.

`d32_fechasb_encargo` revisó el encargo. `d32_fechasb_resultado` recomienda NO con un P1
y un P2. Repitió 140 recorridos de control y ocho comprobaciones adicionales de T39 y de
identificadores. En coordinación mantengo dos P1 por los motivos siguientes. Sin P3 nuevo.

## Hallazgos

- **P1 #0105, marco inicial**, `src/pipeline/plan.ts:123-129,148`. El prefijo con una
  fecha válida y una lista de términos excluidos dejan pasar una segunda pregunta de
  vigencia. Con «A 2023-05-17, ¿qué decía el texto aprobado en 2014 entonces y qué dice
  ahora?» se ejecuta una búsqueda para 2023. El control con «hoy» pide precisar.
  D32 observó además que, entre tres versiones ficticias de 2014, 2020 y 2025, solo se
  seleccionó la de 2020 antes del corte de búsqueda. No se redactó respuesta.
  Mi sonda `inicial.sh` (SHA-256 `a0175d7f8fe23b91d0601f81b24b877148c562566e4e09488a5ed1d5003d296d`)
  registró 14 búsquedas indebidas y cero omisiones en 80 combinaciones. En la base
  `c770e23`, sin cambios en esas rutas hasta `b4dfc68`, el mismo contraste dio cero
  búsquedas indebidas y 16 omisiones. Ambos rc 1. Exigir una sola consulta inequívoca
  también tras el marco inicial, conservando el aplazamiento, el mes repetido y los
  dos contextos legítimos. Sin prolongar la lista de términos excluidos.
- **P1 #0104, dependencia de la materia**, `src/pipeline/plan.ts:98,105`. D32 la juzga P2.
  La elevo porque el único complemento admitido de «el artículo» es la frase literal
  «de formulación de cuentas» de la fila 100 de v1.1, una de las dos que motivan el
  cambio. Infringe A línea 18 y B línea 9 y condiciona una evaluación posterior.
  Con la misma construcción, otras fechas y dos relojes, admite esa frase o su ausencia.
  Al cambiar solo «formulación» por «presentación» o «cuentas» por «informes» pasa a
  `fecha_por_precisar`. D32 probó ocho sustituciones. Mi sonda `neutral.sh` (SHA-256
  `d7a6a1b83c03e7e74f9b4cb68e69704c7b0aa8f71b8ecf0693d04edbe0ad58de`) dio rc 1,
  12 omisiones y cero aceptaciones indebidas en 80 combinaciones. Reconocer la función
  del complemento por estructura, sin incorporar nombres de materias o frases del banco
  y sin abrir el cierre a intervalos o fechas de hechos.

## Reproducción

Desde el árbol de B con el parche acumulado, sin red ni credenciales.

```sh
env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent N8N_LIVE=0 node --import tsx --input-type=module <<'JS'
import {validarFechaDelPlan as v} from './src/pipeline/plan.ts'
const dia='2023-05-17'
for (const hoy of [dia,'2026-12-14']) {
  for (const tiempo of ['ahora','hoy','actualmente'])
    console.log(tiempo,v(dia,hoy,['A 2023-05-17, ¿qué decía el texto aprobado en 2014 entonces y qué dice '+tiempo+'?']))
  for (const asunto of ['formulación de cuentas','presentación de cuentas','formulación de informes'])
    console.log(asunto,v(dia,hoy,['Para un ejercicio cerrado en 2014, ¿qué documentos enumeraba el artículo de '+asunto+' a 17 de mayo de 2023?']))
}
JS
```

Por reloj se obtiene el día, null y el día en el primer grupo, y el día, null y null en
el segundo. Las sondas externas en `tmp_codex/salidas/coord-relevo/fechas/` del principal
verifican además `runQuestion` y `limitarModeloEval` con un plan simulado y conector vacío.
Orden desde el árbol asignado, `/bin/zsh -e "$d/inicial.sh"` y `/bin/zsh -e "$d/neutral.sh"`,
donde `d` es aquel directorio absoluto. Una búsqueda termina en `sin_evidencia` y ninguna
en `fecha_por_precisar`. Siempre una llamada al planificador.

## Contrastes

- META rc 0 en 574 s. Cuatro rutas. Coinciden los bytes de `codex.diff` y
  `git diff HEAD --binary`, SHA-256 `5b562dff776bafb871052e8752230c30a63a500914cfe702571742804a83ad0d`.
  Comprobé los cuatro archivos finales, el sello v1.1 y los registros de rojo del autor
  (33 fallos entre 344 antes de cambiar producción).
- Repetí cortes 0/64, rangos 0/32, sintagmas 0/20 y contraste-b 0/80 errores.
  Matriz B sin diferencias. Contraste de función rc 1 con solo las dos omisiones
  `final-sinonimo` («fijaba») admitidas como observación. Las tres sondas originales
  de A y el oráculo externo de 105 filas en los cuatro relojes pasan. Se solapan las
  muestras. No se suman sus denominadores.
- Repetí las tres órdenes del encargo previas a mutación. 344/344 sin BD, 743/743
  en 21 archivos con `producto` y 2.128 correctas, una omitida de 2.129 en 86 archivos
  con `pnpm verificar --sin-mutantes`, que restablece el entorno Git. El autor obtuvo
  2.125 y cuatro omitidas de adaptadores. Sin diferencias entre censos de mantenimiento
  en mi ejecución, sin bases de verificación, roles de motor ni su candado al terminar.
- Cotejé los 8.803 bytes de la fuente y 363 claves distintas de `b-mutation-1.json`.
  262 eliminados, 13 supervivientes, 13 agotados y 75 errores de compilación. 262/275
  (95,27 %) sin agotados y 262/288 (90,97 %) al penalizarlos. No repetí Stryker.

Aprendido: nada nuevo

## Commit

fix(pipeline): F4-FECHASB, acotar la fecha final a la pregunta de vigencia

Propuesta retenida hasta resolver el marco inicial y la dependencia de la materia.
