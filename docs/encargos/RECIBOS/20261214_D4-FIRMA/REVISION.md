# D4-FIRMA · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (base d3baea1, 34/34 focales, 445/445 de web, mutación 187/207, navegador 144/146 y dos regresiones reproducidas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen y alcance

Solicitada D4-FIRMAB sobre la misma entrega. Sin P1. La descarga local prepara un PDF sin firmar.
La firma y comprobación con el certificado del abogado quedan PENDIENTES DEL PROPIETARIO
(D4-FIRMA-VALIDACION). No se enviaron documentos a proveedores.

- META indica salida 0, RESULTADO presente y agente cerrado. El índice de `codex/firma-pdf`
  coincide con el diff SHA-256 `d2609509cd42e8e96c8309e16bd842f446fad186a22f799619520b2d6807ebc1`.
  Solo cambian `web/componentes/redaccion/Exportar.tsx`, `web/pruebas/firma.test.tsx`
  y `web/recorridos/exportacion.spec.ts`. El servidor, la comprobación de citas y los permisos
  permanecen intactos.
- Sesiones sin contexto de coordinación. Antes de lanzar, `d32_firma_lanzar` sobre el encargo
  `3b9310d48410d9315c71551ca43bd9860338ffb6aa50e1bf0b71a9e59aa14b55`.
  Antes del dictamen, `d32_firma_resultado` revisó el diff, el plan, la especificación, las pruebas,
  la implementación y la mutación. Reprodujo el cierre tardío y la pérdida de foco en jsdom.

## Hallazgos

1. **P2.** En `Exportar.tsx:54-91,342-366` se aborta la preparación al desmontar las opciones.
   `Dialogo.tsx:21,33` usa el evento nativo de cierre, que llega después de cambiar `open`.
   El doble de `firma.test.tsx:45-48` emite el evento dentro de `close()`. En Chrome se confirmó
   el PDF, se cerró y se reabrió el diálogo en el mismo turno, y se resolvió la respuesta anterior.
   Con `fetch` y con `blob()` pendientes se observó en ambos casos la señal sin abortar al reabrir,
   cero eventos de cierre recibidos hasta entonces, un clic de descarga de
   `escrito-para-firmar.pdf` sin nueva confirmación y un diálogo abierto sin opciones tras el evento.
   Se instrumentó la respuesta en la página con un PDF simulado y se interceptó el clic.
   Invalidar la preparación al reabrir e ignorar el cierre anterior si el diálogo ya está abierto.
   Probar que una continuación anterior tampoco desbloquea ni modifica la preparación nueva.
2. **P2.** La clave de `Opciones` depende de `medio` en `Exportar.tsx:326-337,364-367`.
   Remonta también `Copia`, que inicia su nombre en «Escrito». El recorrido
   `escrito-nube.spec.ts:64` esperaba «Informe de consulta.docx» y recibió «Escrito.docx»
   al pasar de Google Docs a Word. El doble de Copia oculta esta regresión en la suite unitaria.
   Conservar el nombre al cambiar de proveedor sin conservar una confirmación obsoleta.
3. **P3.** La misma clave remonta los radios de destino. Al enfocar y seleccionar Word o Descargar
   en jsdom, el control dejó de estar conectado y el foco pasó a BODY. En la base siguió en INPUT.
   Probar el cambio por teclado y mantener el selector accesible y estable.

## Repetición de coordinación

- Repetidas las órdenes de Tests en la rama. Vitest 34/34 y 445/445, tipos, lint, compilación y
  mutación con salida 0. Se compararon los nombres de esquemas temporales antes y después,
  42 al inicio y 41 al final, sin nombres nuevos. No se atribuye la desaparición a una sola tarea.
- Playwright listó 146 pruebas. Foco en exportación y nube, 5/5 por defecto. Con
  `PRUEBA_CONEXIONES=1` y motor apagado, 4/5 en la entrega frente a 5/5 sobre `d3baea1`
  sin cambios. Las pruebas adicionales de cierre nativo en Chrome dieron 0/2. Las credenciales
  de los proveedores se dejan vacías en la configuración de los recorridos.
- En la suite completa pasaron 144/146. `expedientes.spec.ts:48` es la incidencia de invitación
  de esa base (#0051). `visor.spec.ts:101` falló en la línea 113 al buscar «Artículo 9 · Ley 29/1994».
  En tres repeticiones de ese caso sobre la base sin el parche hubo dos éxitos y el mismo fallo (#0055).
  No se atribuyen esos dos fallos a esta entrega. Repetir todo en la reparación sobre la nueva base.
- Registros en `tmp_codex/salidas/` del árbol de firma, `coord-web.ClPrqS`,
  `coord-e2e.LkyYUh` y `coord-e2e.t5I7FT`. Contraste sin cambios en `coord-e2e.Wgreih`
  del árbol de alcance antes de su lanzamiento.

## Mutación

`Exportar.tsx` en los dos informes coincide con el fichero entregado. En ambos se eliminaron
187 de 207 puntuables (90,34 %), con 19 supervivientes, uno sin cobertura, 48 descartados
por compilación y cero tiempos agotados, incluidos los de Vitest. No se cuenta el primer intento
interrumpido del ejecutor. El resultado no cubre por sí solo las carreras del diálogo.

- 57 y 142 mantienen dependencias constantes. El 4, sin cobertura, es un valor por defecto
  de la función de guardado a la que se pasa el argumento.
- Queda sin distinguir el comportamiento de avisos y limpieza (50, 63, 230), error tardío (120),
  foco (143, 175, 178, 180, 184), presentación (148, 265, 266), selector (203, 204, 213),
  montaje inicial (239) y espacios en blanco (247). No se dan por equivalentes.

Aprendido: [[trampas-encargos]]

## Commit

feat(redaccion): D4-FIRMA, preparar el PDF local para su firma fuera de Cotejo

Permitir revisar el escrito y confirmar una copia sin firmar.
Retenido por la reapertura del diálogo, la pérdida del nombre en nube y el foco.
La reparación debe repetir la revisión, el navegador y la mutación.
