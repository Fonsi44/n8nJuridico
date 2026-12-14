# F4-PALANCAS · Procedencia de la redacción elegida antes del verificador

integrar la rama: NO
verificado: SÍ (193 y 1 omitida en la focal, 1710 y 1 omitida en producto, fallo de integración por archivo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance

El fallo de la verificación por archivo sustituye al dictamen favorable de `584f682`.
F4-PALANCAS sigue abierta hasta los tres ensayos independientes y sellados.
Las propuestas de RESULTADO no autorizan un gasto, un cambio de modelo ni una afirmación de calidad.

## Bloqueo de integración · P2

En `f224bb5` ejecuté `node herramientas/codex.mjs integrar D4-FIRMAC F4-PALANCAS`.
La verificación del producto y la web pasó con el árbol candidato `69543ae` y un 91,10 %
global. La orden acabó con código 1. Stryker omitió `src/pipeline/contrato.ts`, que sólo
declara tipos. El informe focal vacío ya lo anticipaba. Fue un error aceptar en su lugar el
chequeo de tipos. La puerta exige datos válidos para cada fuente. Su último mensaje fue
`F4-PALANCAS src/pipeline/contrato.ts: sin datos válidos en el informe Stryker`.

El informe completo conservado en `tmp_codex/salidas/coord-relevo/lote-firma-palancas/`
coincide con ambas fuentes ejecutables. En el pipeline hay 190 eliminados, 15 supervivientes
y 2 agotados. En el evaluador son 582, 72 y 5, más 4 sin cobertura. Incluyendo todos los
agotados en el denominador se obtienen 91,79 % y 87,78 %. Falta el tercer cociente.
El intento dejó `main` en `f224bb5`. Deshice los dos commits locales de integración y
separé ambos parches. Cada índice vuelve a coincidir byte a byte con su recibo.

En F4-PALANCASB, definir junto al contrato la proyección del evento en la clave del bloque y
los ocho datos permitidos. El evaluador debe consumir esa única proyección. Probar primero
la exclusión de campos ajenos, la independencia de la copia y la correspondencia de ambas
salidas. Conservar las seis rutas y exigir un informe con fuente y mutantes en cada una de
las tres fuentes, sin alterar los controles. Sin otros hallazgos P1, P2 ni P3.

- Base `cf99203`, seis rutas permitidas. META con salida 0, RESULTADO presente y ejecutor cerrado.
  El índice del worktree coincide por bytes con el parche de SHA-256
  `5bd80d7f67bed6cb08e127bdb48f42fda3bfc993e971cf9d43b2f703b693a61b`.
  La entrega de resultados coincide con la conservada en el recibo.
- `d32_reanudar_palancas` revisó el encargo de huella
  `2b2da2f5089cd4fd6a082cfe32771ce53106042814474fd06f668e00ec1b2f6d`.
  Tras la entrega, `d32_palancas_resultado` revisó la integración de forma independiente.
  Ambas sesiones sin contexto de coordinación.
- En `src/pipeline/contrato.ts:21-39` y `src/pipeline/run.ts:167-183` la versión se observa
  al seleccionar el bloque. Se calcula el SHA-256 del texto íntegro en UTF-8. Los ocho campos se
  copian por nombre en `eval/run.ts:552-570`. La traza se crea en cada intento y conserva orden
  y multiplicidad. El veredicto se guarda aparte. La marca de ficha no demuestra que la lectura
  de fichas y bloques sea atómica ni que el índice corresponda a esa copia.
- El progreso público, el flujo SSE y la persistencia se mantienen separados. D32 comprobó
  respuesta y abstención, reintentos, concurrencia, campos adicionales descartados, corte y
  etapa vacía con sondas en memoria. Las propuestas de híbrida, selección por artículo y
  cambio de redactor exigen oro independiente a fecha, emparejamiento, correspondencia con la
  copia congelada, caché aislada, denominadores y la peor de tres réplicas. Ninguna se ejecutó.

## Pruebas y mutación

- Repetí la sonda de las líneas 33–56 del encargo desde el worktree. Para LAU a9 el 2015-01-02
  recuperó BOE-A-2013-5941 con huella `0ca7de2b…` y el 2024-03-01 BOE-A-2019-3108 con
  `284a3636…`. Coinciden los 64 dígitos en ambos casos con el resumen independiente del
  texto y las fechas con el resultado esperado. Ambos terminan en abstención sin evidencia.
- Repetí la focal exacta de los tres archivos sin BD y `GIT_DIR=/nonexistent pnpm verificar
  --sin-mutantes`, rc 0. En la primera se omite la prueba de coste de Postgres. El producto
  pasó 1710 pruebas de 1711 en 80 archivos con la misma cuenta de temporales al terminar.
  El ejecutor obtuvo 1707 y cuatro omitidas y acreditó el esquema de coste en producto2.
  Registros locales de coordinación en `tmp_codex/salidas/coord-f4pal-1` del worktree.
- Contrasté los ocho informes finales del ejecutor. Solo el contrato carece de mutantes,
  por ser tipos. El informe vacío coincide con la instrumentación de una fuente y cero
  mutantes. La prueba de tipos y el chequeo estricto verifican sólo la compatibilidad estática.
- Con las fuentes finales y sin solapar ubicaciones, mutadores ni sustituciones, el pipeline
  suma 353 mutantes en 1–157 y 158–283. Son 190 muertos, 14 supervivientes, 3 agotados
  y 146 errores de compilación. El evaluador suma 1054 en 1–217, 218–383, 384–508,
  509–653 y 654–760. Son 580 muertos, 74 supervivientes, 4 sin cobertura, 5 agotados
  y 391 errores de compilación. Al excluir agotados dan 190/204 y 580/658. Contándolos
  todos como pendientes dan 190/207 y 580/663. Se aplica el corte por archivo completo.
- No sobrevivió ninguna sustitución en los nuevos campos del evento, su huella o su recogida.
  Los supervivientes corresponden a código previo de selección, límites, tratamiento de
  errores, reintentos y resúmenes. No se declaran equivalentes. El primer intento sin
  dividir el pipeline fue interrumpido y queda fuera de las cuentas. Los informes focales
  se cotejaron por separado de la puerta de mutación de integración.

Aprendido: [[trampas-encargos]]

## Commit

feat(eval): F4-PALANCAS, registrar la versión y huella de cada bloque seleccionado

Distinguir las redacciones de un mismo artículo aunque el verificador descarte el bloque.
Conservar solo la traza del intento final, aislada del chat. Pruebas de dos fechas de la LAU,
reintentos y persistencia sin la instrumentación interna.
