# F4-PALANCASB · Versión del texto elegido antes de verificar

integrar la rama: SÍ
verificado: SÍ (sondas de dos fechas, 195 y una omitida en la focal, 1713 y una omitida en producto, tres fuentes con mutación puntuable)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen y alcance

Sin P1, P2 ni P3 reproducidos en B. Se aprueba el instrumento de trazabilidad. El NO de A
sigue documentando el fallo de integración por ausencia del contrato en el informe. Esta vez
hay una proyección ejecutable utilizada en producción por el evaluador y cubierta por pruebas.

- `d32_palb_encargo` comprobó el encargo de huella
  `2d3dbc006f5da7f1c6bb77a69741f2e9371b66b15f551c9a8d8858ee682f0f42`.
  Tras la entrega, `d32_palb_resultado` revisó los seis archivos, los tramos y el cruce con
  `e3e531b` en memoria. Dictamen favorable. No hay solape de rutas con el lote anterior.
- META da rc 0, resultado presente y ejecutor cerrado. Resultado idéntico al del worktree.
  Índice y parche acumulado cotejados sobre `86a6afb`, SHA-256
  `1ea441917224292d562e9018682409616e4ace51805a104a706ba771969dc0be`.
  Frente a A se mantienen idénticos `src/pipeline/run.ts` y `tests/server/chat.test.ts`.
  En la prueba del pipeline solo se actualiza la comprobación de exportaciones de las líneas 78 y 79.
- `src/pipeline/contrato.ts:39-47` toma los ocho campos una vez y crea su propia copia.
  `eval/run.ts:553-574` obtiene la clave de bloque y la redacción mediante una llamada por
  selección y conserva el orden, los duplicados y únicamente el intento final.
  `src/pipeline/run.ts:168-183` calcula la huella sobre todo el texto UTF-8 elegido antes
  del verificador. El filtro de `src/server/chat.ts:87-93` excluye la instrumentación del
  flujo de progreso. Las pruebas incluyen respuesta, persistencia, accesos y campos ajenos.
- En el primer rojo faltaba la función. En el segundo, las listas coincidían pero no hubo
  ninguna de las cuatro llamadas previstas. La prueba verde exige las cuatro y la identidad
  de sus argumentos y de los objetos guardados en las dos listas.

## Repetición de coordinación

Desde el worktree, registros en `tmp_codex/salidas/coord-palb-1/`. Repetí las dos sondas del
encargo, líneas 59-62 y 66-89. La función existe. La LAU de prueba, artículo 9, dio
`BOE-A-2013-5941` para el 02/01/2015 y `BOE-A-2019-3108` para el 01/03/2024. Las dos fechas
de publicación y vigencia, la marca y las dos huellas coinciden con la tabla de RESULTADO.
Ambos dobles de redacción devolvieron la abstención prevista.

- `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts tests/eval/run.test.ts tests/server/chat.test.ts`
  dio 195 aprobadas y una omitida por ausencia explícita de Postgres.
- `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` y
  `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test --reporter=verbose`
  dieron rc 0, 1713 aprobadas y una omitida en 81 archivos. Se ejecutó la prueba de coste
  de Postgres. Solo se omitió el rechazo exclusivo de plataformas fuera de Darwin.
  En el entorno del autor hubo 1710 aprobadas y cuatro omitidas, incluidas las tres pruebas
  de aislamiento de macOS que sí pasaron en mi repetición. Sin cambios en las guardas.

## Mutación

Cotejé fuente completa y rutas de los nueve JSON finales de `tmp_codex/salidas/pb/` con B.
Tramos de RESULTADO, líneas 156-164. Verificados los límites, la continuidad y las 1411
identidades únicas por fuente, ubicación con columnas, mutador y sustitución. Los dos
intentos truncados con rc 124 no aportan datos al recuento.

Repetí el contrato y los tres tramos que contenían agotados mediante
`node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate <objetivo> --timeoutMS 15000 --concurrency 3`.
Objetivos `src/pipeline/contrato.ts:1-65`, `src/pipeline/run.ts:1-157`,
`eval/run.ts:595-652` y `eval/run.ts:653-759`. Todos con rc 0.
Comprobé identidad de los mutantes y sustituí solo esos tramos para el segundo recuento.

| Fuente | Autor, sin agotados | Contraste, sin agotados | Contraste, agotados como pendientes |
| --- | ---: | ---: | ---: |
| `src/pipeline/contrato.ts` | 1/1 | 1/1 (100 %) | 1/1 (100 %) |
| `src/pipeline/run.ts` | 189/202 | 190/205 (92,68 %) | 190/207 (91,79 %) |
| `eval/run.ts` | 581/659 | 581/659 (88,16 %) | 581/664 (87,50 %) |

Los literales de las líneas 38 y 39 del pipeline sobrevivieron y el de la 40 se eliminó.
Siguieron agotados dos mutantes de la línea 85 y cinco de las líneas 601 y 737 del
evaluador. El evaluador conserva cuatro sin cobertura. Ninguno se acredita como eliminado.
El recuento adicional por archivo supera el 85 % incluso con esos pendientes. Ambos juegos
pasan también `extraerPuntuaciones` y `comprobarPuntuaciones`. La puerta sobre la punta
conjunta se ejecuta al integrar.

## Trabajo pendiente

F4-PALANCAS sigue abierta según el Plan 5, líneas 138-140. La marca observada no acredita
una copia atómica ni la igualdad con el índice. Las tres propuestas permanecen en
RESULTADO, líneas 51-79. Cada ensayo requiere su regla y datos sellados por separado.
No se midió mejora, se abrió la reserva ni se adoptó ninguna variante.
PENDIENTE DEL PROPIETARIO cualquier gasto y autorización externa.

Aprendido: [[trampas-encargos]]

## Commit

feat(eval): F4-PALANCASB, conservar la versión y huella de cada bloque seleccionado

Distinguir las redacciones de un mismo artículo aunque el verificador descarte el bloque.
Proyectar la traza solo en el evaluador y conservar únicamente el intento final. Comprobar
dos fechas de la LAU, copias independientes, reintentos y privacidad del chat.
