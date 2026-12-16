# G-SALIDAB

integrar la rama: NO
verificado: SÍ (36 pruebas focales y 135 del conjunto de salida en verde. Contraejemplo con resolución de TypeScript confirmado)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1. P2. TypeScript normaliza el separador inverso del literal '../llm\\provider' y resuelve src/llm/provider.ts. El guardián no detecta esa referencia desde src/expediente/consulta.ts.
P3. Un archivo provider.tsx homónimo puede provocar un aviso incorrecto al importar otro símbolo desde ese módulo explícito.

Solo cambia la prueba de arquitectura. #0195 sigue pendiente en G-SALIDAC.

Aprendido: nada nuevo

## Commit

test(salida): G-SALIDAB, detectar referencias al proveedor desde expediente

Propuesta devuelta por un falso negativo y un falso positivo.
