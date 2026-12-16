# D2-LEXNET

integrar la rama: SÍ
verificado: SÍ (repetí C junto a D2-LEXNET-CONFIG con solo dependencias web, Postgres real, 10/10 focales, 900/900, tipos, lint, build, diff y manifiesto con 326/326 referencias. Mutación con fuentes cotejadas, ruta 9/9 y adaptador 44/45 como mínimo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2. D32 P3 confirmado por lectura. Las comparaciones literales de UUID pueden producir un falso rechazo al variar las mayúsculas. No amplían acceso. Integrar con E, que resuelve el bloqueo de tipos, build y mutación de C aislada.

La primera pasada del adaptador dio 41 eliminados, tres expiraciones y un error de ejecución. Con concurrencia 2 y 20 s elimina 44 sin expiraciones. El mutante de cadena de la línea 11 invalida el discriminador de Zod antes de ejecutar el caso. Se cuenta como no eliminado. Descartados 42 errores de compilación y 11 de la ruta. No hay errores en la batería sin mutar.

Propuesta del 01/09/2026 solo con calendario sintético. La ruta se abstiene sin calendario. No acredita recepción oficial ni calendario real. Sin coincidencias del cálculo en el cliente.

## Compatibilidad con G-REGISTROSB

Al reunir las seis ramas con 8363f37f falló la expectativa de silencio total en agenda-lexnet.test.ts. Se reprodujo en una copia de 3a6887db con 979 de 980 pruebas verdes. La coordinación exige ahora dos llamadas exactas a console.error con el evento fallo_http y estado 503, una por cada fallo inducido, y ninguna otra salida. Se conserva el rechazo de contenido privado. El ajuste solo afecta a la prueba y se declara en la autoría de integración. La repetición sobre la misma copia con el ajuste dio 980/980, tipos y lint verdes.

Aprendido: nada nuevo

## Commit

feat(web): D2-LEXNET, evaluar documentos y correo desde el expediente

Por qué: el expediente necesita distinguir una propuesta verificable de un plazo sin base.
Qué: añadir el adaptador de servidor y la ruta con comprobación del origen y alcance.
Prueba: 10 casos en Postgres, 900 en conjunto, tipos, lint, build, trazas y mutación.
