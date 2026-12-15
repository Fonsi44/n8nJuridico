# F0-CUERPOE · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (531 focales, 2532 generales y una omitida, 108 controles sin red y 89/99 mutantes muertos, 89,90 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 y coordinación confirman que hay que desactivar los reintentos del SDK por petición. La fábrica productiva ya usa cero, pero con un cliente inyectado un único intento puede enviar dos veces bajo una reserva antes de obtener cabeceras (#0222). Reproducido en las dos rutas con conexión y respuestas 429 y 500. Los 12 controles de regla-envios.cjs comparan con la opción por petición. En la ruta de gasto, errorClass lee constructor.name y puede exponer una clase privada (#0223). Aplicar la regla general ampliada de regla-cuerpo.md.

La frontera tras asResponse y la eliminación del observador son correctas. Cotejo independiente de las cuatro partes frente al instrumentador, 189 de 189, 90 errores de compilación, cinco supervivientes, cuatro tiempos agotados y uno sin cobertura. Se descuenta también el mutante 51 del tramo 78-135 en la línea 128, que figura como Killed por agotarse los 5000 ms de Vitest.

Aprendido: nada nuevo

## Commit

fix(llm): reservar cada envío y acotar los diagnósticos de gasto

Pendiente de corregir las dos rutas del SDK y la clase de error contable.
