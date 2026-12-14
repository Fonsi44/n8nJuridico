# F4-FECHASC · Separar la fecha de consulta de los hechos y de los intervalos

integrar la rama: NO
verificado: SÍ (438 focales, 837 de pipeline y evaluación, general con una omisión en mi repetición, mutación y dos matrices adicionales con fallos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Conservar el índice de `codex/fechas-consulta` para F4-FECHASD. D32 y coordinación
coincidimos en el NO. Se reproducen P1 de #0101 y #0102. Abrí #0107 por las omisiones
según el sustantivo. Los controles conocidos de #0104 y #0105 pasan en este parche.
La corrección de #0089 sigue pendiente y no habilita una medición.

### P1 · El día puede fijar la fecha de otro hecho

En `src/pipeline/plan.ts:87-89,105-112,149` el patrón de acción terminada en
«ción» y un supuesto plural permite desechar el año de contexto aunque el día se
refiera al objeto de la pregunta. En «Para un ejercicio cerrado en 2013, ¿qué
requisitos exige el artículo de reprogramación de pagos a 30 de junio de 2024?»
el día puede precisar el nuevo vencimiento. Con propuesta 2024-06-30 se hace una
búsqueda y se obtiene `sin_evidencia` con conector vacío. Se exige
`fecha_por_precisar` y cero búsquedas. También fallan «anticipación de vencimientos»
y «determinación de saldos», con «a» y «a fecha de».

Además del filtro, D32 comprobó el efecto en `src/pipeline/run.ts:279-285` con
un plan simulado de una búsqueda, `keyTerms: ["requisitos"]`, tres redacciones
ficticias de 2013, 2020 y 2025 y la etapa de búsqueda. Las seis pruebas con «a»,
con y sin historial que repite el día, escogieron la versión de 2020. Corte antes
de redactar. No se consultaron normas reales ni un proveedor.

### P1 · El extremo final de un intervalo gobierna la vigencia

La misma regla acepta «de entonces a 17 de mayo de 2023», «de antes a…» o «de lunes a…»
tras «artículo de contratación» y admite «inscripción de lunes a…». Los sufijos
admiten adverbios y días de la semana. En vez de detenerse ante el intervalo se
busca con la fecha final. La repetición de ese día en el historial no resuelve
la ambigüedad. También se reproduce ante «a fecha de».

### P2 · Se exige un nombre concreto antes del verbo

En `plan.ts:90-92,111-112,121-123` se admiten «tipo de permiso» y «plazo de recurso».
Con fecha inicial o final, pasar de permiso a licencia en «qué tipo de permiso exigía
el texto aprobado en 2014» deja el resultado en `null`, sin búsqueda. Ocurre lo
mismo al cambiar recurso por apelación, impugnación, alegaciones o prescripción en
«qué plazo de recurso establecía el texto aprobado en 2013». La función de la
fecha no cambia. Contradice la exigencia de la línea 21 del encargo.

El rediseño debe distinguir el objeto previo al verbo del complemento contiguo al
día, identificar en cada mención su función y comprobar que la consulta tiene un
solo anclaje inequívoco. Probar pares con la misma forma en que la acción admite
o no un término propio. Conservar T34 y T39, sin listas de materias, vetos de
palabras o excepciones a la prueba. Ante duda, pedir precisión.

## Reproducción

- Base `972b509a4dd92faa06db7a16fc27531b61421266`. La fuente y tres pruebas son
  las cuatro rutas permitidas. `git diff --binary HEAD` y el recibo coinciden en
  `ad87c01298e0a54f884ecaca6b61f0b08f705094e13e2acd1b47817a32403873`.
  Índice y árbol sin diferencias de contenido entre sí ni errores de espacios.
  META registra salida 0, 580 s, resultado y cierre del broker. Encargo
  `00744190a11cde223339c9ef903e6e21655564731b04b6ad3a9cb408f6a7dce5`.
- Desde el árbol, `d=/Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas`
  y `/bin/zsh -e "$d/periodos.sh"`, SHA-256
  `0fe33371b0de81a030f841cce4fe19b896e0d457766e855a56e5b3f09dd2ad54`.
  Rc 1, 34 búsquedas indebidas y 24 omisiones entre 216 combinaciones.
  `/bin/zsh -e "$d/contraste-relevo-c.sh"`, SHA-256
  `e50f7375f480abf68f63b613dd379c05b841f3f86f6c794a2ffa8431dd67ba61`.
  Rc 1, 12 búsquedas indebidas y 16 omisiones entre 80. Mismo filtro y
  `runQuestion` reales, propuestas del día y del año incidental y dos relojes.
- Repetí individualmente con el mismo intérprete `contraste-c.sh` (856),
  `matriz-c.sh` (100), `contraste-b.sh` (80), `neutral.sh` (80), `inicial.sh` (80)
  y `contraste-funcion.sh` (84), sin discrepancias. `contraste-105.sh`, 105 de
  105 con cada reloj, 25 referencias propias del caso y 80 del reloj en las tres
  pasadas con reloj fijo, y las 105 con la fecha de cada caso en la otra.
  Se conservan los bytes de v1.1. Los controles se solapan y se informan por separado.
- Ejecuté las cuatro órdenes del encargo, todas con rc 0. Focal sin BD, 438/438.
  Pipeline y evaluación con el verificador, 837/837. `GIT_DIR=/nonexistent pnpm
  verificar --sin-mutantes`, 86 archivos, 2.222 correctas de 2.223. Al repetir
  el adaptador con `--reporter=verbose` se omite la prueba exclusiva de sistemas
  ajenos a Darwin. El ejecutor informó 2.219 correctas y cuatro omitidas.
- `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar
  --mutate src/pipeline/plan.ts` en 266 s. Los JSON de la entrega y de mi
  repetición acreditan los bytes finales de fuente `132556d7671f` y las mismas
  299 claves únicas de ubicación, mutador y sustitución. Ambos tienen 11 supervivientes
  en líneas 41, 43, 63, 64 y 137, 49 errores de compilación y cero sin cobertura,
  ignorados o errores de ejecución. La entrega obtuvo 228 eliminados y 11 agotados
  (228/239, 95,40 %, o 228/250, 91,20 %). Mi repetición obtuvo 230 eliminados y
  nueve agotados en las líneas 29, 51 y 86 (230/241, 95,44 %, o 230/250, 92,00 %).
  Dos agotados en la línea 51 sí murieron en mi pasada. Ningún agotado se cuenta
  como eliminado. Las supervivencias afectan al parseo, capturas y límite del año.
  La cobertura del patrón no demuestra que identifique la función temporal correcta.

Aprendido: nada nuevo

## Commit

fix(pipeline): F4-FECHASC, reconocer una única consulta temporal

Propuesta retenida hasta resolver los hechos, intervalos y puestos nominales.
