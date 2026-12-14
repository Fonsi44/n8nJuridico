# D4-FIRMAC · Revisión y descarga del PDF local sin firmar

integrar la rama: SÍ
verificado: SÍ (61/61, web 535/535, Exportar 199/216, recorridos 5/5 en cada modo y 146/146)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

- Sin hallazgos bloqueantes P1, P2 o P3. Plan de despacho, líneas 89–99. El alcance es preparar
  y descargar un PDF sin firmar. D4-FIRMA-VALIDACION sigue PENDIENTE DEL PROPIETARIO. Falta su
  comprobación externa con AutoFirma. No se usaron certificados, cuentas ni proveedores reales.
- META de C registra vencimiento, salida 143, RESULTADO parcial y ejecutor cerrado. Contrasté el
  índice de las tres rutas de C sobre `cf99203` con `codex.diff` por bytes. SHA-256
  `2a98154416075f2d44ec2dccebb4237252f1bee9225c482c750892d246c3bbad`.
  La prueba de navegador conserva el objeto de B `285d977`. Se repitieron todas las puertas
  de C, incluida la mutación que quedó incompleta en la entrega. Los intentos con rc 124 y el
  informe previo de B no sirven para puntuar C.
- `d32_firmac_lanzar` aprobó el encargo de huella
  `bed8483d34bf6dbfa4677567d8c738957c1f9f92233f588ead8cf5f4cb74b565`.
  Tras la entrega, `d32_firmac_resultado` revisó el diff y contrastó los objetos de B y C
  en jsdom. Reprodujo seis pérdidas con B y seis correcciones con C, incluidos los cuatro
  abortos sustituidos por una sola descarga en cada caso. Comprobó además 9/9 permutaciones
  equivalentes, 8/8 reaperturas y 20/20 abortos ante cambios reales. Su aprobación quedó
  condicionada a la mutación y los recorridos completados abajo.
- En `Exportar.tsx:309-324` la clave conserva los valores del escrito en orden fijo, los dos
  niveles de listas en su orden original y los datos de vista y contexto. La preparación
  sigue siendo local. Se mantienen los controles de señal, solicitud vigente y apertura.
  En `firma.test.tsx` se comprueban antes de confirmar y con fetch y blob pendientes tanto
  las permutaciones de claves como los cambios reales. Rojo del ejecutor sobre B, 6 fallos
  de 61. La corrección conserva el cuerpo y el archivo descargado.

## Repetición de coordinación

- En el worktree repetí las órdenes del apartado Tests con las dependencias locales.
  Vitest focal 61/61 y suite 535/535. Tipos, lint, build y listado de 146 recorridos, rc 0.
  El listado se comprobó después con navegador. Con el entorno sintético y puertos reservados
  pasaron exportacion y escrito-nube, 5/5 con PRUEBA_CONEXIONES=0 y 5/5 con 1. Suite
  completa con 0, 146/146. Enlace temporal retirado y cero esquemas nuevos al terminar.
- Stryker exclusivo sobre `componentes/redaccion/Exportar.tsx` con la fuente cotejada.
  De 271 mutantes hubo 199 muertos, 16 supervivientes, 1 sin cobertura, 55 errores de
  compilación y 0 agotados. 199/216 = 92,13 %. Ninguna supervivencia en la nueva proyección.
  Registros de coordinación en `coord-firma-c-1`, `coord-firma-c-mutacion` y
  `coord-firma-c-e2e` bajo `tmp_codex/salidas`.
- El 4 sin cobertura cambia un valor predeterminado que la llamada pasa explícitamente.
  El 58 usa una dependencia estable, el 150 mantiene la dependencia constante y el 271
  genera una secuencia igualmente única. El 188 rearma el foco, ya solicitado al volver.
  Quedan huecos al comprobar la limpieza del anuncio y la preparación (64, 209), la condición
  completa de vigencia (89), el orden de tabulación y el estilo (151, 156, 279, 280), la clave
  y visibilidad del selector y la opción local (231, 243, 244, 253), y los textos de solo
  espacios (266). Los recorridos no se cuentan como muertes de mutantes de Vitest.

Aprendido: [[trampas-encargos]]

## Commit

feat(web): D4-FIRMAC, conservar la revisión del PDF al reordenar claves del escrito

Preparar el PDF sin firmar y pedir confirmación antes de descargarlo. Una proyección estable
del escrito conserva la revisión y las descargas equivalentes e invalida cambios reales.
Verificado con 535 pruebas web, 146 recorridos y 199 de 216 mutantes de Exportar.
