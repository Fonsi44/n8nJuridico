# F2-GRAMATICA · Gramática común y compatibilidad del chat

integrar la rama: NO
verificado: SÍ (261/261 focales, 2.042 aprobadas y una omitida en producto, dos regresiones reproducidas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Devolver las cuatro rutas a F2-GRAMATICAB. Bloquean #0087 y #0088. Sin P3 confirmado.
`d32_gram_encargo` revisó la petición antes de lanzarla. `d32_gram_resultado` revisó el
acumulado en lectura y detectó ambos problemas. Coordinación repitió las dos sondas por
separado con el selector real, la versión anterior en memoria y controles positivos.

- Base `247f225b2aaf220f8ef635d4a66d6b72752356b3`, encargo
  `d67d78f4f14d8d714ff033152cc24e2590bf88a412a26c7587ce039261d9ddc3`.
- META rc 0, 1.139 s, sin vencimiento, resultado presente y ejecutor cerrado. Comparé el
  resultado y el diff binario de 507 líneas con el worktree `gramatica-citas`. Coinciden.
  SHA-256 del diff `e8c53972c516f6f772e5929e700a735804e61a687813b824bde6995590db119f`.
  `git diff HEAD --check` limpio. No hay migración.

## Hallazgos reproducidos

- **P1 #0087**. En `src/comprobador/gramatica.ts:59-62,76-79,127-130`, el adaptador
  pierde claves que el buscador de `src/pipeline/select.ts:7-15,28-37` todavía entrega.
  En Unicode la expresión con `iu` reconoce la s larga U+017F. Pasar la palabra a minúsculas
  la deja como «ſ». Ante «art. 9 biſ», la clave pasa de `9-biſ` a null. El conjunto de
  la pregunta contiene null y ahora coinciden las rúbricas cuyo número también da null.
  Entre cinco bloques sintéticos, la selección cambia de vacía a «Artículo adicional» y
  «Artículo único». Repetido con ſexies, ſepties, quinquieſ, ſexieſ, decieſ y novieſ.
  Se mantienen los tres controles «art. 9 bis», «art. 9» y «art. 1» (rúbrica «Artículo
  primero»). El efecto observado termina en la selección. No se generó una respuesta.
  Conservar las claves anteriores en la compatibilidad, sin igualar dos claves distintas
  ni ampliar las diecinueve formas de la lectura de citas y rúbricas.
- **P2 #0088**. En la misma fuente, líneas 59-62, 76, 87, 96-99, 114, 154 y 160,
  NFC recibe tokens de longitud ilimitada. Incumple el coste lineal del punto 3.
  Con «9 b» y después k veces U+0301 y k veces U+0327, la mediana de tres lecturas
  creció de 0,925 a 3,122, 13,105, 51,074 y 184,282 ms al doblar k de 512 a 8.192.
  Con las mismas marcas en orden inverso tardó 0,702 ms en el último tamaño. La lectura
  con paréntesis final tardó 275,883 ms, la de [0,1) 94,796 y la rúbrica 94,625.
  El revisor midió otra serie hasta k de 16.384 con igual tendencia. Descartar antes
  de NFC los tokens que por longitud no pueden representar ninguna palabra o letra
  admitida, incluidas las fronteras. Probar ese límite estructural sin depender del reloj.

En el worktree, desde la raíz, `env -i PATH="$PATH" TSX_DISABLE_CACHE=1 node --import tsx tmp_codex/salidas/coord-gram-1/contraste.mts`
da 1 con siete diferencias. Incluye la comparación con `git show 247f225:src/core/normalize.ts`
y la comprobación de identidad del selector. El registro `contraste.log` conserva la serie de
tiempos y las comprobaciones de corte. El código de salida comprueba la selección.
Las mediciones de tiempo se interpretan aparte.

## Pruebas y alcance

- Repetí los dos ejemplos de partida. Pasaron los 19 sufijos, `9.º bis`, la forma NFD,
  el entero grande y 53 rúbricas sobre 90 bloques de la LAU. Se conservan las claves
  históricas `9-quater` y `9-novies` solo en el adaptador. La gramática se abstiene
  ante estas grafías reales. No extender la lista sin decisión editorial.
- D32 comprobó 2.336 designaciones y 7.008 listas con intervalos y miembros no reconocidos.
  Como observación para F2-DETECTOR, al delimitar X debe evitar aislar «9» en
  «9 quater», «9 º» y «9 a 12» o «2» en «9 apartado 2». Los campos completos se
  trataron como se pidió. El detector es responsable de entregar el campo entero.
- Repetí `pnpm test` con las cuatro rutas del encargo, BD vacía, sin verificación en vivo
  y con `GIT_DIR=/nonexistent`. Repetí `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`
  en 13 s, 84 archivos y 2.042 aprobadas con una omitida. El autor registró 2.039 y cuatro
  omitidas. Conservo ambos recuentos. Inventario de BD temporales sin cambio en coordinación.
- Recalculé los JSON del autor sobre los bytes del parche. Los tramos 1–44 y 45–201 de
  gramática suman 420 identidades únicas, coincidentes según D32 con el primer informe.
  Eliminados 316, supervivientes 11, errores de compilación 93. Resultado 316/327 (96,64 %).
  La repetición completa interrumpida en 281/420 no produjo informe nuevo. Para normalize,
  22 eliminados, cuatro errores de compilación y tres agotados en sinEtiquetas.
  22/22 sin agotados y 22/25 (88 %) si se penalizan. Ningún agotado se acredita como
  eliminación. No repetí Stryker.

Aprendido: [[trampas-encargos]]

## Commit

feat(comprobador): F2-GRAMATICA, compartir la lectura de artículos y sus posiciones

Propuesta retenida hasta conservar las selecciones del chat y acotar la normalización Unicode.
