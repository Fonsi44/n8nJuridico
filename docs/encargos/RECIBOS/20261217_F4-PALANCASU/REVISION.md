# F4-PALANCASU

integrar la rama: NO
verificado: SÍ (169 focales, 3748 generales y una omitida, 125/138 netos, tres contraejemplos reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

Solo observacion-articulo.ts y su prueba en el diff cotejado con HEAD. Repetí focal y verificación sin red en tmp_codex/salidas/mesa16/u17.check líneas 17 y 815. Cotejada fuente del informe final. Hay 290 mutantes, 152 errores de compilación, 125 muertos, 12 supervivientes y 1 agotado. Las pruebas verdes no cubren los riesgos señalados por D32.

- P2 en eval/observacion-articulo.ts:231–237. Con el índice auténtico y pool doble, cambiar query dentro de search hizo que se llamase al sustituto y que el cierre siguiera siendo válido. El control llamó al método inicial.
- P2 en las líneas 127–153 y 253–265. Encadenar de dos a cinco microtareas de cierre desde getFullText produjo una consulta después de cerrar. La invalidez posterior no evita la llamada. Ambas reproducciones están en sondaUP17.cjs en el mismo directorio local.
- P3 en la línea 76. En sondaU17.cjs una función complete con getter propio bind registró una lectura, cero llamadas auténticas y una sustituta. El brazo devolvió fin normal.

Pedida PALANCASUB para fijar los métodos sin delegar el enlace al receptor, comprobar vigencia al consultar y cubrir la ruta real con dobles. Sin ensayos.
