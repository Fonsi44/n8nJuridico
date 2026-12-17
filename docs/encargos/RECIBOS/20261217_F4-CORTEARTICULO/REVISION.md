# Revisión F4-CORTEARTICULO

integrar la rama: NO

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude).
D32 sustituido por revisión independiente de Codex (propietario, 14/12). Una revisión en sesión nueva, esfuerzo medio, DEVOLVER. Sus dos hallazgos quedan confirmados.

## Hallazgos

- P2 en src/pipeline/select.ts:45,66–68. Al exigir espacio tras el punto, «Artículo 22 bis.Garantías.» no puntúa por rúbrica. Ante «Artículo 1. Objeto.» con Garantías en el segundo párrafo, el empate por texto conserva el primero incluso con una sola plaza. Reproducido en nueve combinaciones de tres numeraciones y tres términos. La siguiente entrega debe admitir letra inmediata y mantener fuera numeraciones como 22.1, puntos repetidos y saltos de línea.
- P3 en RESULTADO.md:9–11. Queda «En comprobación», sin balance del intento final de verificación interrumpido. META registra 1800 s, 143 y broker cerrado. La señal por plazo no acredita una regresión. Dejar constancia del último estado verificable antes de cualquier reintento.
- Sin P1. Mantiene la bolsa, la rama explícita, la puntuación primaria, las identidades y el texto obtenido por vigencia. No hay integración ni medición de respuestas con esta entrega.

## Verificación

verificado: SÍ (base d023fefb, SHA-256 de ENCARGO cotejado con META, diff del índice y resultado idénticos al recibo por cmp, solo los dos archivos permitidos y sin diferencias sin preparar).

Repetición de coordinación sobre el árbol final. Select 20/20 y con run 175/175. Matriz inicial 176/176. Nueva matriz de punto 81/90, rc 1. En LAU se mantuvo la bolsa para 61 términos. En 20 consultas con más de ocho candidatos entraron 47 pares de término y bloque de rúbrica frente a 28, sin perder ninguno previo, con 19 desplazamientos. Esto solo informa sobre posición.

Verificación general final rc 0, 94 archivos, 3771 pruebas aprobadas y 1 omitida. Mutación prescrita rc 0, mismo código fuente. El 97,74 % publicado incluye 48 agotados. Separándolos quedan 82/133 (61,65 %), tres supervivientes y 35 errores de compilación. Al cotejar el inventario con la focal final del ejecutor, de esos 48 se acreditan 42 muertos en la focal, 3 sobreviven y 3 se agotan de nuevo.

Comprobé antes de repetir la fuente del informe focal y las 168 claves de cada uno de los cuatro inventarios del ejecutor por identificador, posición y sustitución. En el último, 35 no compilan, 124 muertos, 6 sobreviven y 3 agotados. Real 124/133 (93,23 %). Los agotados 83–85 siguen en el denominador. Supervivientes de la focal revisados para B.

- 68 quita el ancla al sustituir números en letra. Equivalente en los títulos admitidos. Si empiezan con letras, la primera secuencia ya está al principio. Tras dígitos solo se admite un sufijo de la lista, ninguno convertible a número.
- 78 cambia el texto de reserva al faltar versión. Falta un caso con solo versión futura y una palabra corriente que sí contenga el valor sustituto.
- 80 quita el indicador Unicode de la expresión de cabecera. Los límites de NUMBER_END usan propiedades Unicode pero el punto obligatorio ya restringe lo que sigue. La clase negada por el límite tampoco impide el punto sin ese indicador. Equivalente en este patrón.
- 111 anula el retorno temprano. Un límite negativo puede convertirse en un corte desde el final. 112 conserva negativos y deja pasar cero, con idéntico resultado de slice para cero.
- 152 modifica la reserva al faltar rúbrica. Probar un bloque con texto coincidente con la reserva mutada y sin encabezado junto a una rúbrica válida.

Aprendido: nada nuevo

## Commit

fix(pipeline): F4-CORTEARTICULO, desempatar por rúbrica vigente

Devuelto por omitir la rúbrica pegada al punto y dejar el recibo abierto. El contraste adicional falla en nueve casos.
