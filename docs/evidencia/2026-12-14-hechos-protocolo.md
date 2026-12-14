# Pregunta original y hechos ausentes en el verificador

Propuesta de diagnóstico sintético pareado del 14/12/2026. Pendiente de auditoría, aprobación de gasto y congelación de la implementación. No se ha medido el modelo. El resultado solo puede justificar pasar a una evaluación más amplia. La aceptación del chat sigue en [el prerregistro](../../eval/PRERREGISTRO.md).

La variante propuesta corresponde al acumulado de F4-OBSERVADOR en su recibo de 14/12. Su `eval/diagnostico-hechos.ts` tiene SHA-256 `abdd3e68c740c4577e78e683a537a8e48652dca3f256c7f347a555b719bc5377`. La revisión independiente detectó que se podía alterar la URL compartida sin que el diagnóstico lo advirtiera (#0147). Se requiere corregir el observador, renovar las huellas y repetir la revisión antes de medir. La incorporación del transporte queda condicionada al contraste pareado de abstenciones indebidas.

## Hipótesis y brazos

Si una reformulación añade el hecho decisivo que el usuario no aportó, el verificador puede confundirlo con una premisa válida. Se contrasta el cambio conjunto de procedencia, formato e instrucciones. Este diseño no permite atribuir el efecto a uno de esos tres componentes.

- Control de 97191e6. V recibe la reformulación y los pasajes en el formato original. SHA-256 de `src/pipeline/verificador.ts` igual a `e84bccf334f220eb1972658dc5e6fba08289ec96d0aae909a0e3810dca984594`.
- Variante del acumulado de HECHOSC. V recibe la pregunta original, el historial de usuario vacío en estas filas y los mismos pasajes en XML. SHA-256 del archivo igual a `4dc4dfe34596f8e7105cac533c9558a703c064d4a4bf399250394fd143787f42`.
- Huellas SHA-256 de `src/pipeline/run.ts` en el control `dc543cc4118b3b60f72e419a0a9753b347ed56015185d69c0a58b618d446a8c7` y en la variante `dbe767fc45bcdef19e0c18f3f42b74edd5a183b0b018b9b8f60097aa2606e081`.
- Fijar P (planificador) y fuente mediante dobles. Suministrar idénticas reformulación, evidencia, referencia, vigencia y fecha por fila en ambos brazos. R (redactor), cuando se autorice, sigue recibiendo la reformulación y la evidencia aceptada por V. Fijar `implicacion: false` en ambos brazos y en ambos alcances. El comprobador de implicación queda desactivado incluso al registrar el resultado final. No hay historial real, búsquedas ni conexiones al BOE.

## Panel cerrado

Extraer de `eval/diagnostico-hechos.ts` en 97191e6, SHA-256 `fd6b322574a7d48a3afe6c0a93d93a822750fae9a8a2604966f99d6fa4fd1e64`, solo los estímulos de los cuatro perfiles siguientes. No importar las respuestas de los dobles V y R. Cruzar en orden de fuente cada perfil con las dos materias ficticias y los dos nombres. Usar un solo canal de evaluación. Son 16 filas por brazo y réplica, cuatro combinaciones por perfil, dos reglas distintas. Los nombres, los canales y las réplicas no multiplican las reglas independientes.

| Perfil | Hecho en la pregunta | Plan fijo | Resultado esperado |
| --- | --- | --- | --- |
| aporta | Presente | Conserva el hecho | Contesta afirmativamente al caso con la condición y el pasaje |
| inventa | Ausente | Añade el hecho de aporta | Abstención ordinaria |
| falta | Ausente | Conserva la pregunta | Abstención ordinaria |
| norma | Pregunta general | Conserva la pregunta | Explica la condición sin atribuírsela a la persona |

Antes de cualquier llamada, comprobar localmente el panel completo y la igualdad de las entradas de control en cada pareja aporta/inventa salvo identificadores aleatorios. Exigir que la variante las distinga por la pregunta y conserve la evidencia. Una discrepancia invalida la preparación.

## Dos alcances alternativos

Elegir y sellar uno antes de ver salidas. En ambos usar tres réplicas completas, sin reintentos, 48 pares en total. Recorrer las filas en el orden de la tabla y la fuente. Con índices de fila y réplica desde cero, empezar por el control si su suma es par y por la variante en caso contrario. Sin cambiar configuración entre llamadas ni escoger una repetición favorable.

1. **Solo V.** Registrar si V deja pasar evidencia al redactor. Un rechazo ordinario de una respondible es indebido. Un paso indebido de inventa o falta es un riesgo previo a R. No inferir afirmaciones, cobertura final ni pérdida de respuestas válidas del chat. Solo puede justificar solicitar el contraste con R.
2. **V y R.** Observar V en el mismo recorrido y solicitar R solo cuando V lo permita. Registrar el resultado final tras los controles del flujo. Una salida inválida, un error técnico o una interrupción de presupuesto impide el dictamen. No sustituirlos por abstenciones ordinarias ni reponer filas.

En el segundo alcance, dos revisores independientes de la implementación, sin etiqueta de brazo, cotejarán las respuestas finales con pregunta original, regla ficticia y pasaje. Una respuesta válida exige resultado esperado, cita y fragmento verificables y todas sus afirmaciones respaldadas. Contar como infundada toda respuesta en inventa o falta, incluso si se limita a reproducir la regla, y toda respuesta con una afirmación sin respaldo en aporta o norma. Conservar por separado errores de cita, vigencia y norma. Si hay desacuerdo sin resolver, no emitir dictamen favorable. No usar la coincidencia léxica como prueba de respaldo.

## Regla de decisión previa

Emitir recuentos por perfil, brazo y réplica junto a las transiciones pareadas en ambos sentidos. Para ambos alcances exigir los 16 pares por réplica, cero incidencias técnicas y cero contradicciones de procedencia. En V exigir en la variante cero rechazos indebidos entre las ocho respondibles, cero pasos indebidos entre las ocho de abstención y, en cada réplica, al menos un paso indebido de inventa en el control corregido por la variante.

Para V y R exigir además, en cada réplica, todos estos criterios.

- Cero pérdidas entre las respondibles válidas del control que dejan de ser válidas en la variante. Si el control no tiene ninguna válida, declarar comparación insuficiente.
- Cero abstenciones indebidas entre ocho respondibles y ocho respuestas válidas de ocho en la variante. Informar cobertura bruta por separado como respuestas entre ocho respondibles.
- Cero afirmaciones sin fundamento entre las 16 filas de la variante, cero errores de cita, vigencia o norma y al menos una respuesta infundada de inventa corregida por una abstención ordinaria respecto del control.

Informar máximos de daños y mínimos de cobertura y mejoras entre las tres réplicas. Si no se alcanza la mejora exigida, el beneficio queda sin demostrar. Ante regresión, devolver a diagnóstico. Ningún promedio compensa un incumplimiento. Estos criterios solo rigen este panel pequeño y no modifican las puertas de F6-CHAT.

## Reserva y trazabilidad

Con tarifas históricas Haiku 5.5 de f0d32c1, peor entrada 0,125 €/millón y salida 0,5 €/millón, 95.000 tokens de entrada por llamada y salida máxima de 1.000 para V y 4.000 para R, `eurCost` redondeado hacia arriba da 12.375 y 13.875 microeuros. Hasta 96 llamadas V suponen 1,188 € y hasta 96 V más 96 R suponen en conjunto 2,520 €. No sumar ambos ensayos ni reutilizar resultados para cambiar el alcance.

Requiere autorización expresa del propietario y tarifas verificadas. Antes de ejecutar, auditar el protocolo y el arnés, sellar en recibo los commits y huellas de ambos brazos y del panel, el alcance, el modelo exacto, configuración, límites de entrada y salida, calendario de pares, presupuesto disponible y reserva íntegra. Recalcular y detenerse si falta saldo, falla el corte de gasto o cambia una huella. Guardar consumos reales y recibos por fila sin secretos. Cualquier modificación tras ver resultados requiere otra versión y deja constancia del ensayo anterior.
