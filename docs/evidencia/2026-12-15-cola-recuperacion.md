# Fase 2 del chat · Cola de recuperación

Decisión del propietario del 15 de diciembre sobre [RAG jurídicos ajenos](../conocimiento/paginas/rag-ajenos.md).
Estas cinco propuestas se añaden al tramo de recuperación de [F4-PALANCAS](../superpowers/plans/2026-12-13-fuentes-y-comprobador.md).
Las cifras de otros proyectos motivan hipótesis. Los resultados aquí siguen pendientes.

La línea base de desarrollo de [F0-BATERIAS](2026-12-15-baterias-recuperacion.md) y el embudo de pérdidas
determinan la prioridad. Mantener el ensayo ya previsto del orden de artículos. Comparar una sola
intervención con el último control adoptado y cerrar su decisión antes de empezar otra. Si se detecta
que el índice sirve una versión incorrecta, detener la comparación afectada hasta validar la vigencia.

| Propuesta | Contraste aislado | Qué debe revelar |
| --- | --- | --- |
| 1. Cabecera léxica | Anteponer norma, jerarquía y título al campo léxico de `boe_trozos`. Comparar con el índice actual sin cambiar la parte densa ni la segmentación. Verificar primero qué metadatos ya están indexados. | Colisiones de artículos del mismo número en normas distintas y pérdida por norma o artículo. |
| 2. Recuperación por capas con oráculo | Aplicar el instrumento de Fase 1 al control y a la configuración que se diagnostica. Comparar evidencia real y esperada con redactor, verificador y límites fijos. | Cuántas abstenciones indebidas se corrigen al sustituir solo la evidencia y cuántas persisten. Es un diagnóstico, nunca una configuración para producción. |
| 3. Contexto de artículos completos | Comparar los ocho bloques completos actuales como máximo con tres, cuatro o cinco artículos completos en el mismo orden y presupuesto. Fijar antes del ensayo el número primario o la secuencia de comparaciones, y el tratamiento del desbordamiento. | Pérdidas por recorte, dilución y omisión de excepciones. Informar el coste y las entradas que no caben. |
| 4. Híbrida con reordenador cruzado | Sobre la misma lista híbrida de T57 comparar su orden original con el de `bge-reranker-v2-m3` usando la pregunta pública. Mantener candidatos, topes y modelo generador. | Mejora atribuible al orden, separada del efecto de introducir la búsqueda híbrida. Revisar licencia, ejecución y privacidad antes del uso. |
| 5. Vigencia de los trozos | Auditar la elección por fecha del índice de la norma frente al orden del XML. Incluir versiones desordenadas, empates, fechas frontera y bloques sin versión resoluble. | Textos históricos servidos como vigentes. Exigir identificación inequívoca o cuarentena y contabilizar exclusiones. |

## Condiciones para abrir un ensayo

Guardar en Git antes de medir cada propuesta su regla específica en el prerregistro. Identificar
revisiones, huellas de copia e índice, hipótesis, una variable, control y variante, entradas pareadas,
cachés separadas, denominadores, umbral, decisión ante empates o resultados múltiples, tres réplicas,
tratamiento de ausencias, coste, latencia, seguridad jurídica y criterio de parada. Para una auditoría
determinista fijar en su regla el universo y el criterio de integridad. La búsqueda puede descartar
un cambio. Para adoptarlo se exige además el resultado de respuesta sin oráculo.

Esta cola no sella reglas, no amplía autorizaciones de gasto ni habilita acceso a la mitad ciega.
Después de recuperación siguen las retiradas de auditoría y el verificador según el embudo.
