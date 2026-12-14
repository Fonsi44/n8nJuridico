# P2-PLANES · Cálculo privado de las propuestas y de los catorce días civiles

integrar la rama: SÍ
verificado: SÍ (39/39 focales, 823/823 web, tipos, lint y build, 25/27 mutantes puntuables incluyendo los dos errores de ejecución)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance

La única función nueva calcula importes mensuales netos en céntimos, capacidad
compartida o estado de la prueba a la fecha suministrada. Solo cambia la fuente
`web/lib/cuenta/planes.ts` y su prueba. La oferta sigue cerrada. La entrega
carece de altas, cobros, concesión de saldo, pantallas y migraciones.

- Base `3a73ca5c54dcba1215f1fb11467eec6ed9cc94d2`. Encargo
  `7be457330d692d58e7720efd7832520f76459ce2ade356361a1276516329cb12`.
- META rc 0, 247 s de pared y despierto, sin vencimiento, ejecutor cerrado,
  recibo presente. Resultado
  `2c106a0041f92b57de4d0f1df0d43ecf5e5d3265bd2a49d5e0c8c42f2052715a`.
  El recibo y la diferencia coinciden byte a byte con el worktree. SHA-256
  de `git diff HEAD --binary`
  `abcf6cd5283634ce4978a8d4ad78ba960efbd5c2c2dacee2f06e2b8fc00c2518`.
- Revisión previa `d32_p2planes_encargo` y contraste de resultado
  `d32_p2planes_resultado`. Este último comprobó por separado los diez
  precios y capacidades, 204 entradas negativas y 54.748 comparaciones de
  calendario sobre 9.132 fechas, además de los dos ficheros del informe de
  mutación y la condición de publicación.

## Contraste de coordinación

El rojo del ejecutor registró 23 fallos de aserción y 9 pases con la firma
mínima, y después 32/32. Revisé las tablas de importes contra §9. Repetí las
dos sondas de ENCARGO. Vi cero fichas aprobadas, precios ocultos incluso con
`WEB_PRECIOS=1` y los siete controles de calendario esperados.

En una sonda aparte, con zona `Pacific/Kiritimati`, usé un calendario gregoriano
independiente por número de días del mes, año bisiesto y avance de un día.
Recorrí los últimos quince inicios de cada mes de 24 años entre 0000 y 9999.
Pasaron 21.529 comprobaciones de fecha y estado, los 14 inicios cuyo fin sale
de cuatro cifras, 76 entradas negativas y los diez precios. La comparación
incluye inicio, víspera y fin exclusivo. El almacenamiento de prueba queda
sin cifra. Los límites de una llamada se mantienen independientes de otra.

Repetí en la base de la entrega, anterior a la nueva portada, con
`GIT_DIR=/nonexistent` en los tests y en Stryker.

- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-planes.test.ts pruebas/cuota.test.ts pruebas/publica-metodo.test.tsx` dio 39/39.
  `pnpm -C web typecheck` y `pnpm -C web lint`, rc 0.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` dio 823/823
  en 62 archivos, sin omisiones. `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`, rc 0.
  Usé PostgreSQL 17 desechable y una base aparte de solo lectura para las
  consultas públicas, con títulos y marcas de 12.505 fichas y 259 bloques de
  las dos normas de prueba. Al salir quedaban cero esquemas de prueba en el
  servidor temporal y comprobé su retirada. El ejecutor había cotejado los 52
  nombres preexistentes antes y después sin diferencias.
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/planes.ts`.
  En ambos informes son idénticos los bytes de fuente y prueba y los 52
  mutantes por ubicación, operador, sustitución y estado. Hay 25 eliminados,
  25 errores de compilación y dos de ejecución al cargar la unión discriminada
  mutada en líneas 6 y 8. Cero supervivientes, sin cobertura, agotados o
  ignorados. Resultado ordinario 25/25 y conservador 25/27 (92,59 %).
- `git diff HEAD --check` limpio. Sondas y JSON en
  `tmp_codex/salidas/coord-relevo/planes/`. La verificación conjunta con la
  portada corresponde al paso de integración.

## Hallazgos y límites

Sin P1 ni P2. Observación P3 de D32 reproducida en `web/lib/cuenta/planes.ts:43`.
La validación de datos por Zod admite propiedades heredadas y omite las no
enumerables. Con `Object.create({plan:"profesional",plazas:1})` el resultado
es 3.900 céntimos y con su representación JSON `{}` se rechaza. Un extra
enumerable `cobrar` se rechaza y uno no enumerable queda fuera de los datos.
La función está aislada y solo calcula. Si más adelante se le entregan
objetos JavaScript arbitrarios, revisar la frontera de entrada.

El propietario decide apertura, validación de la oferta y cobro. Quedan fuera
el evento de inicio real, su zona civil, el prorrateo, saldo y devoluciones,
la anualidad y Plus. No se toca el catálogo público.

Aprendido: nada nuevo

## Commit

feat(web): P2-PLANES, calcular la propuesta mensual y el período de prueba

Calcula el precio en céntimos y la capacidad de los planes de una a diez
plazas. Distingue inicio y fin exclusivo de la prueba de catorce días sin
activar una oferta ni conceder saldo.
