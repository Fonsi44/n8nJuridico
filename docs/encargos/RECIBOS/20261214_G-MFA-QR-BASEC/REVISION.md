# G-MFA-QR-BASEC · Retirada de retos y estabilidad de la clave manual

integrar la rama: SÍ
verificado: SÍ (diff acumulado, 37 focales, 890 de web, mutación por fuente, paquete instalado, tres descodificaciones locales y retirada del reto)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance y hallazgos

Sin P1 ni P2 reproducibles en las cuatro rutas de la base aislada. #0125 y #0126 cubiertos por pruebas de retirada, intervalo inválido, reactivación y fallo del codificador. La revisión única en tmp_codex/salidas/qr-basec-independiente.md confirmó la sonda de B sin grupos fallidos. Riesgo teórico de colisión en la identidad local de 64 bits. Queda fuera del cambio la conexión a la pantalla de alta, el recorrido de alta y la lectura física mediante autenticador. Esta decisión no autoriza esa conexión.

## Comprobaciones

META con exit 0 y resultado_md true. Diff de cuatro rutas idéntico al recibo sobre 11ada24, SHA-256 d99d83da1f488e682b35b94f26386d62c0be7bb93ef399365eea12c8642ea871. Con tmp_codex/salidas/coord-relevo/web-efimera.py, qr-mfa-base-c y esa huella repetí pnpm -C web test pruebas/cuenta-clave-totp.test.tsx pruebas/cuenta-uri-totp.test.ts y pnpm -C web test, rc 0 ambos, 37/37 y 890/890. Esquemas finales cero, contenedores retirados, parche intacto. Tipos, lint y build rc 0 según ejecutor.

uqr 0.1.3 instalado, control y paquete coinciden en dist/index.mjs, SHA-256 7f0e61c2f13bb3724edee7bfb876e13c54ac9ee4fcfa283c9fa93cfb1241c325. Con leer-color-calculado.sh desde coord-relevo/qr-mfa, Chrome sin conexión y OpenCV local obtuve tres coincidencias completas en memoria. La sonda antigua de color literal no aplica al estilo actual. La de color calculado original devolvió 1 en retirada porque exigía ocultar una semilla distinta válida. Repetí conservando en memoria el último valor de cada iteración, presentando primero el último reto tras pagehide con otro correo y luego el reto distinto de la línea 62. El primero no muestra clave ni SVG y el segundo sí muestra ambos, rc 0 y tres coincidencias. Sin imágenes, trazas, semillas ni URI guardadas.

## Mutación y riesgo residual

URI obtiene 17/18 = 94,44 %, siete errores de compilación. Revisé uri.estados.txt, el JSON quedó sustituido por el del componente según el encargo. El superviviente 17 de la línea 14 omite las mayúsculas de los dígitos hexadecimales. Falta distinguir la representación canónica cuando se admite un carácter cuyo código contiene letras hexadecimales.

ClaveTotp obtiene 81/89 = 91,01 %, 35 errores de compilación. Contrasté source en mutation.json con el archivo final. Ambas fuentes sin agotados ni errores de ejecución.

- 41, 44 y 48 modifican el estado inicial de montaje, la desvinculación o la primera retirada. Las pruebas no distinguen todos los estados intermedios antes de estabilizar las referencias.
- 47 mantiene constante la dependencia de useCallback. 49 y 50 cambian referencias que se sobrescriben en inserción antes de usarse en disposición.
- 60 instala un oyente redundante para un reto ya retirado. Falta observar ese registro aun cuando el DOM permanece vacío.
- 91 omite la salida anticipada durante retirada. El render ya devuelve null y faltan los nodos a los que escribir. Las pruebas observan ausencia de datos y de dibujo.

Aprendido: nada nuevo

## Commit

feat(web): G-MFA-QR-BASEC, retirar el reto TOTP sin perder la alternativa manual

Aislar la construcción de la URI y la matriz local, impedir la reaparición de un reto descartado y conservar la clave manual si falla el codificador. Se verificaron 890 pruebas web y tres descodificaciones con datos ficticios.
