# Cribado de búsqueda por artículo en desarrollo, versión 1

14/12/2026. Opción (a). La pregunta es si reordenar artículos con la misma planificación recupera referencias que el control pierde con la norma ya disponible. Este ensayo solo permite proponer o descartar una medición posterior. No autoriza respuestas completas, adopción, cambios en producción ni una conclusión de calidad del chat.

## Universo y congelación

Usar en orden de archivo los 105 casos públicos de desarrollo de eval/cases/v1.1.jsonl, SHA-256 `7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f`. Se han visto fallos históricos de este conjunto y se ha diseñado para ellos. Los 80 respondibles del contraste histórico incluyen canarios y no constituyen el denominador de esta prueba. Primero apartar los 5 canarios, después los 25 SIN_RESPUESTA o DEROGADO. Los otros 75 son el denominador fijo, incluso cuando no se recupera la norma.

Antes de lanzar, exigir auditoría favorable de la regla y del recibo de ejecución. Fijar en el recibo independiente el commit exacto del arnés y del buscador, la orden, modelo Haiku y parámetros, corte, índice, límite de evidencias, configuración, tarifas vigentes verificadas y SHA-256 de los bytes de la copia local congelada del BOE y del oro derivado. Verificar las huellas al principio de cada réplica. Misma copia de solo lectura, sin actualización ni acceso al BOE. Verificar procedencia, integridad, fecha, vigencia y todos los fragmentos de cada cita ordinaria en su versión. Una referencia ausente, ambigua o incompatible invalida el ensayo entero. No reducir el denominador.

## Comparación y parada

Tres réplicas consecutivas, una cada vez. En cada réplica obtener un único plan por caso que requiera planificación y compartirlo dentro del par, sin reutilizarlo entre réplicas. Ejecutar control original y variante de eval/articulo.ts hasta el corte de búsqueda. Evaluar ambos con crearBrazoArticulo y comprobarParArticulo de eval/par-articulo.ts. Solo puede variar la ordenación autorizada y sus consecuencias en la selección. Exigir los 105 pares únicos, trazas válidas y coincidencia de las entradas comunes, incluidos plan, bolsas y candidatas. Cualquier divergencia indebida, fallo técnico, ausencia, duplicación o huella distinta invalida y para. Conservar recibos parciales. Sin sustituciones ni repeticiones selectivas.

Por caso ordinario comparar el conjunto de referencias exigidas con la selección observada antes de redactar. Cada identidad exige norma, bloque, versión a fecha y huella del texto íntegro. Contar una sola vez cada identidad, tras comprobar todos sus literales. Hay acierto de caso si están todas. Informar por réplica de aciertos de ambos brazos sobre 75, casos con todas las normas candidatas, casos con alguna referencia exacta, saldo neto de casos, ganancias y pérdidas por identificador, y referencias individuales perdidas o recuperadas. Informar por separado de cambios en abstenciones y canarios sin sumarlos como ganancias ni inferir la respuesta final.

Para pasar una réplica se exige al menos un caso ordinario con todas sus normas candidatas en el control que pase de incompleto a completo, y cero referencias ordinarias ya acertadas que desaparezcan en cualquier caso. Si falla una réplica válida, descartar y parar de inmediato. Solo pasan tres de tres. Informar la menor ganancia de casos y la mayor pérdida de referencias. Ni siquiera un resultado favorable mide cobertura de respuestas, citas correctas o seguridad jurídica.

## Gasto

Cota histórica de búsqueda por réplica 0,886710 €, tres 2,660130 €. Recalcular antes de lanzar. Fijar ANTHROPIC_BUDGET_EUR solo en la orden al acumulado inicial de llm_spend más 10 € para el ensayo entero, sin renovar el margen entre réplicas. Registrar ambos importes, reservas, cargos, gasto real y tokens de caché por réplica. Si la proyección supera 5,32 €, parar y avisar. Una duplicación del plan incumple el diseño aunque quepa en el presupuesto. Ningún par completo autorizado. Cualquier cambio de regla requiere otra versión y auditoría previa.

