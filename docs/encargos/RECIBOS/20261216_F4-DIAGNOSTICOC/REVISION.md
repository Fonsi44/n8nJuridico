# F4-DIAGNOSTICOC · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (pruebas locales, inventario de mutación y matriz de conciliación)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 NO, P3 confirmado en eval/run.ts, líneas 446 a 454 y 679. Una respuesta sintética cambia kind en la tercera lectura. El archivo conserva la causa verificador_invalido y salida_invalida, pero el filtro de tipo en la proyección la excluye del diagnóstico. Una pareja publicada y cero contabilizadas. Solo se observó en dobles con accesores.

Regla general previa a D. La suma de los contadores debe coincidir con las parejas propias publicadas en respuestas independientemente del tipo, etapa y demás campos. Preservar el orden de lectura y la proyección única. En tmp_codex/salidas/mesa16, diagKind.cjs reproduce el caso y diagRegla.cjs contrasta dos etapas, tres valores del discriminante y cinco formas de causa. En diagRegla-C.log fallan ocho de treinta combinaciones, tanto directas como por toJSON.

## Verificación

META salida 0. Solo las cuatro rutas previstas sobre 0f2f0ac1. SHA-256 de git diff HEAD y codex.diff 7434b554ab1e005b7900fddb41230d5ccb153f2ca00d9d552fc5630373c18048. Analizador y prueba idénticos a B por cmp. El ejecutor documenta tres fallos antes de reparar y 3327 pruebas generales verdes con cuatro omitidas.

Repetición local sin red en tmp_codex/salidas/mesa16. diagc.focal y diagc.general con salida 0, 303 focales y 3330 generales con una omitida. sondaDiag-C, diagNull-C y diagOrden-C confirman la lectura única de clase, publicación con causa nula en búsqueda y texto original. Sin gasto real.

diagc.py cotejó fuente e inventario en diagc16.reportes. Coinciden los 1173 mutantes de eval/run.ts, 430 errores de compilación, 659 muertos, 43 vivos, 37 agotados y 4 sin cobertura. Descontados cinco muertos solo por tiempo, 654/743 (88,02 %). Los vivos indican huecos en límites y mensajes del proveedor (67, 125-154), sello y controles de batería (243-430), publicación y estimación (477, 520), veredicto (563), proyección y errores (669, 682, 691), búsqueda y condiciones de réplica (726-749, 797, 836-844). En verificador.ts sin cambios sobre B se cotejó mutVer3 con el inventario de C. Coinciden 72 mutantes, 40 errores de compilación y 31/32 netos. El objeto de opciones vacío en 28 mantiene el esquema generado.

Aprendido: D34

## Commit

fix(eval): F4-DIAGNOSTICOC, devolver por discrepancia con la causa publicada

El filtro adicional por tipo puede ocultar una causa incluida en el archivo. Exigir concordancia con cada informe reabierto.
