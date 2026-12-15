# F0-LECTOR · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (64 focales, 2312 generales y una omitida, 417/440 mutantes muertos, 94,77 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 identifica #0227. Un getter de constructor puede insertar __proto__ después de la comprobación inicial y antes de que Zod termine de leer. El hecho desaparece y se pierde la diferencia entre dos mapas dinámicos. Validar una instantánea de datos propios sin ejecutar accesores en ambos lados. Conservar las claves legítimas. El caso no se da con JSON ordinario.

Revisada la normalización NFC de cabeceras sin modificar los bytes del pasaje y el cierre de diagnósticos de lectura diferida. Los seis informes cotejados con el instrumentador coinciden en los 625 mutantes. 185 errores de compilación y 23 supervivientes.

Aprendido: nada nuevo

## Commit

fix(eval): conservar los hechos durante la validación del lector

Pendiente de proteger el mapa frente a accesores con efectos durante la lectura.
