# F4-DIAGNOSTICOB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (pruebas locales, inventario de mutación y contraste de dos regresiones con la base)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 NO confirmado en ambos casos. B resuelve la doble lectura de clase de A y fija el informe histórico, pero todavía falla la compatibilidad.

- P2 en eval/run.ts, líneas 451 y 742. Con etapa busqueda y una abstención llm_no_disponible con causaTecnica null, la base omite la causa y publica el resumen. B conserva el null explícito como se pidió, pero lo desreferencia en el filtro de peticiones grandes y aborta con TypeError.
- P3 en eval/run.ts, líneas 448 a 451. Con una abstención auditoria cuyo mensaje depende de si se leyó causaTecnica, la base publica text «original» y B «nuevo». El cambio adelanta el acceso antes de leer el mensaje.

Regla tras la segunda devolución. Preservar el orden histórico al proyectar cada tipo de respuesta y validar los valores admitidos en todos sus consumidores, incluida la etapa de búsqueda. El contador solo observa la causa plana publicada y no altera el juicio. Solicitada C con controles cruzados.

## Verificación

META salida 0. Las cuatro rutas autorizadas sobre 738a4dc4 coinciden con el recibo. SHA-256 de git diff HEAD y codex.diff 7ae03bd657c351acf32820cc102cab3f043abfd72ba75e1c2833da8a9e9cae7d. El ejecutor vio cuatro fallos de 288 antes de reparar. Terminó con 288 focales y 3312 generales y cuatro omitidas.

Repetición local sin red en tmp_codex/salidas/mesa16. diagb.focal y diagb.general con salida 0, 288 focales y 3315 generales y una omitida. sondaDiagB.log confirma una lectura y una coincidencia. diagNull.cjs y diagOrden.cjs reproducen los dos hallazgos con dobles en el árbol entregado frente a main. Sin gasto.

diagb.py cotejó fuente e inventario de eval/run.ts en diagb16.reportes. Coinciden 1172 mutantes, con 429 errores de compilación, 653 muertos, 50 vivos, 36 agotados y 4 sin cobertura. Descontados cinco muertos solo por tiempo, 648/743 (87,21 %). Los vivos indican huecos en límites y mensajes del proveedor (67 y 125-154), sello y controles de batería (243-430), inclusión de causa, archivo y estimación (451, 474, 517), fuente y veredicto (552, 560), proyección y errores (666, 679, 688), búsqueda y condiciones de réplica (723-746, 794, 827-841). Para verificador.ts sin cambios sobre A se cotejó mutVer3 con el inventario de B. Coinciden 72 mutantes, 40 errores de compilación, 31/32 netos. El objeto de opciones vacío en 28 mantiene el esquema generado.

Aprendido: D34

## Commit

fix(eval): F4-DIAGNOSTICOB, devolver por causa nula y orden de lectura

El resumen de búsqueda falla con una causa nula y la lectura anticipada puede cambiar el mensaje de una abstención. Exigir compatibilidad en ambas etapas.
