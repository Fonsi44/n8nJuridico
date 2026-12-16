# F0-CUERPOL · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (pruebas locales, tres informes y reproducción de los dos fallos con cliente inyectado)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

1. P2. src/llm/anthropic.ts:68-70,171,353-356. La devolución asíncrona del dato vuelve a consultar then tras la recepción. Si esa segunda lectura lanza APIConnectionError, dos llamadas a complete generan tres reservas y tres envíos, sin propagar ningún fallo.
2. P2. src/llm/anthropic.ts:273-275,311-314. El getter de content puede acortar iterations tras obtener las filas y antes de fijar su longitud. Se liquidan 30 microeuros en vez de los 45 del control y se permite el siguiente envío.

Ambos fallos requieren datos con getters. No se han observado con el proveedor real. En M hay que envolver el dato al primer cumplimiento y fijar el dominio de cada array al observarlo, antes de evaluar el siguiente getter. Los controles de conexión durante la lectura real deben mantenerse.

## Verificación

Salida 0 y resultado presente. Parche idéntico al diff sobre HEAD, limitado al proveedor y su prueba de cuerpo. En tmp_codex/salidas/mesa16 del principal, F0-CUERPOL.d32.md contiene el dictamen independiente. sondaL2.cjs y sondaL2.log reproducen sus dos P2. sondal.log confirma que L corrigió los casos de K. pruebasl.log registra los dos oráculos, la sonda de J, 991 focales y 3270 generales con una omitida, todo con salida 0.

l.py cotejó fuente e inventario con los tres informes del ejecutor. 351 mutantes, 173 errores de compilación, 165 muertos, 12 vivos y un agotado. Descontados dos muertos por tiempo agotado de Vitest, 163/178 netos (91,57 %).

Aprendido: D34

## Commit

fix(llm): F0-CUERPOL, devolver por reenvío tras recepción y pérdida de una fila
