integrar la rama: SÍ
verificado: SÍ (META con resultado, diff del encargo limitado a mutacion-web.mjs y su prueba, suite de herramientas 366/366, saber lint, verificar --sin-mutantes con 2170 pruebas y una omitida)

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Reproduje los dos fallos de pruebas de integración. Como coordinador ajusté herramientas/lib/codex.test.mjs para que el caso positivo de web tenga un mutante eliminado y el repositorio de prueba de cfg-codex aísle el entorno Git heredado. Repetí la suite completa tras el ajuste. La puerta del núcleo conserva su contrato.

Stryker en herramientas/lib/mutacion-web.mjs eliminó 185 de 190, 97,37 %, sin tiempos agotados. Cinco supervivientes:

- Líneas 8 y 9. Los patrones actuales no distinguen todos los casos de signos de exclamación en el nombre o de coincidencia con una inclusión recortada. Riesgo residual de cobertura del selector existente, ajeno al cálculo de puntuaciones.
- Línea 40. Omitir el texto de consola conserva el resultado del control.
- Línea 54. Sin rutas solo añade una lectura de caché.
- Línea 64. Ante un archivo ausente, asignar undefined en vez de eliminar la clave conserva el rechazo y la omisión en JSON.

Aprendido: nada nuevo.

## Commit

fix(herramientas): exigir mutantes puntuables en la puerta web

Una puntuación nula podía aprobar archivos sin evidencia. Recalcular la caché nula y rechazar un informe vacío o sin mutantes puntuables. Cubierto con las pruebas de herramientas y la mutación del módulo.
