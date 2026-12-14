# F4-LIMITEB · Control de la entrada al modelo del chat

integrar la rama: NO
verificado: SÍ (368/368 focales, 1802 pasadas y 1 omitida en producto, P2 reproducido)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Revisé el plan de fuentes y comprobador, el contrato de B y el parche acumulado de diez rutas
sobre `cf99203`. Cuatro se conservan desde A. META confirma salida 0, RESULTADO presente y
ejecutor cerrado. El índice coincide con `codex.diff` por bytes. SHA-256
`52c52ced6787706f1a714382912785503a456d85b3aba0aa7328f809179962e1`.
`d32_reanudar_limite` validó el encargo de huella
`305374723697191ec3457d3c903273031793a5721d90fb11f9bbb0536bb14f00`.
`d32_limiteb_resultado` revisó independientemente la entrega. Ambas sesiones se abrieron
sin contexto de coordinación.

P2, con dos manifestaciones. Los pasos 2 y 3 del encargo exigen acreditar datos simples antes
de conceder la exención o recorrer valores. Probar el prototipo y los descriptores no descubre
las entradas internas de un Map o Set. Sin P1 ni P3 adicionales demostrados. No observamos
una entrada de usuario que fabrique estos objetos. Los casos son sintéticos.

- `src/server/limite-entrada.ts:20-29,57-66,71-75`. Desde el worktree repetí con
  `TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx -` y modelo local.
  En una petición p con sistema de redacción, 100000 equis y maxTokens 4000, poner en
  `p.jsonSchema.x` el valor
  `Object.setPrototypeOf(new Map([["k",{get a(){lecturas++;p.maxTokens=99;return 42}}]]),null)`.
  Antes de devolver `instantanea_invalida`, structuredClone ejecuta el accesor una vez y
  cambia maxTokens a 99. Lo mismo con Set. Cero recuentos y generaciones. El segundo control
  detecta el tipo demasiado tarde. D32 lo reprodujo también con Object.prototype y comprobó
  cero lecturas con el prototipo nativo.
- `src/server/limite-entrada.ts:46-54,71,114`. Asignar con Object.assign los campos propios
  de p con PLANNER_SYSTEM exacto a un Map, Set o Date con prototipo nulo. Se delegan los tres,
  con cero recuentos y una generación por caso. El control de objeto plano sí debe delegarse.
  D32 confirmó en Map con proveedor y cliente local una reserva, un envío y una liquidación
  simulados. Sin llamadas externas ni gasto.

## Pruebas y alcance

- La sonda de los 95001 bytes dio un recuento y corte con tokens_contados en el control.
  El Buffer, que al clonar pasa a 94988, y el Map original quedan rechazados sin gasto.
  D32 contrastó 96 combinaciones de tamaño, codificación, aislamiento y recuento, y las
  proyecciones de verificación e implicación, que conservaron los 307 y 359 bytes respectivos.
- Repetí desde el worktree la focal de siete archivos con las cuatro variables del encargo
  y `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`. Ambas con salida 0. La focal pasó
  368/368 y producto 1802 con una omitida en 81 archivos. El ejecutor obtuvo 1799 y cuatro
  omitidas. Registros en `tmp_codex/salidas/coord-f4lim-1`. Había otra prueba de producto en
  curso. El censo de verif cambió de nombre durante la prueba, sin restos del motor.
- Contrasté los cinco JSON finales del ejecutor con las fuentes. Se excluyeron los informes
  intermedios que difieren de la entrega. No repetí Stryker tras el P2. Sin contar los dos
  agotados de las líneas 61 y 62, el límite dio 119/119. Incluso si sobrevivieran, 119/121.
  Deps 51/53, provider 102/109, verificador 16/18 e implicación 15/15. Los supervivientes
  están en deps 28 y 56, provider 45, 52, 61, 75, 89, 106 y 108 y verificador 26 y 49.
  Estas puntuaciones no descartan la ejecución de accesores.

Pedida F4-LIMITEC a la mesa. Cambiar el diseño de la captura, mantener la identidad del
planificador ordinario con datos anidados y las garantías de B. Exigir rojos sobre el parche
conservado y repetir las cinco fuentes. F4-VERIFICADOR espera. Conectar el contador real queda
para G-SALIDA-MIGRAR tras G-SALIDA-RED.

Aprendido: [[trampas-encargos]]

## Commit

docs(recibos): devolver F4-LIMITEB por efectos previos a validar la entrada

Conservar la evidencia de los accesores ejecutados durante la copia y de la exención
concedida a objetos especiales.
