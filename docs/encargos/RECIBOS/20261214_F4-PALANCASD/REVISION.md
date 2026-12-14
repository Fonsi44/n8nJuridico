# F4-PALANCASD · Comprobar la selección por artículo en los dos brazos

integrar la rama: SÍ
verificado: SÍ (310/310 focales, producto 1.947/1.948 con una omitida, mutación por fuente 100,00 %, 94,44 % y 93,18 % penalizando los agotados)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen

Aprobar la reparación de C. El consentimiento se limita al instrumento local para
comparar el orden de artículos. F4-PALANCAS sigue abierta. No se ha medido ningún
brazo, adoptado ninguna variante ni ejecutado una evaluación de pago.

- Base `46339cb31d6e17443d8fe5281bdcf6bfbe2c60cb`. META confirma rc 0,
  886 s de pared y despierto, salida sin vencimiento, resultado presente y ejecutor
  cerrado. Encargo `35712f9012b437dd22090bf0322a90e1061652a2f071c4dfbef9fb836bb3853a`.
- Resultado `fe5df6b038125674549f6e5f950cfad9bd148a7afe9fb3f2b5bab47531f0fabc`.
  Diff acumulado `0354d47f8b6054fc2d613b758a721f98db4d0e50a812a467320dbb231bfb0d45`.
  Cotejé los dos archivos con el árbol de trabajo. Coinciden los bytes, siete rutas
  permitidas, 1.728 líneas según META y `git diff HEAD --check` limpio. Sin migración.
- D32 antes de lanzar, `d32_pald_encargo`. D32 del resultado,
  `d32_pald_resultado`. Ambos favorables. En la segunda revisión se ensayaron
  de forma independiente 84 pares válidos y 346 negativos con el limitador real,
  tres candidatas, siete topes, preferencias parciales y el conector local con
  datos sintéticos. Se aisló el fallo de una pareja de la otra en concurrencia.
  Sin P1, P2 o P3 nuevos para este parche.

## Contraste propio

Conservé las sondas externas de C. Las repetí con D en `palanca-articulo`,
en búsqueda parcial y respuesta completa. La sonda del par fijo conserva los
controles idénticos y pasa de doce fallos a cero. La de dos candidatas rechaza
el cambio de reparto de 1+1 a 0+2. Contrasté además una alteración simultánea
en ambos brazos y la selección positiva con límite uno.

- #0090. La anulación y la baja invalidan el par aun con las mismas versiones en
  fecha. Comprobé la elegibilidad por bloque y la reconstrucción de la selección
  desde la bolsa previa. Con b0 a b3 y b2 seleccionado, cambiar el orden, la
  huella del pasaje o el recuento en ambos brazos invalida el cotejo. Con límite
  uno y datos válidos el control conserva `primero` sin consultar posiciones y la
  variante elige `a1-2` con una consulta en ambas etapas.
- #0091. Variar solo título, URL o rúbrica invalida el par, incluso manteniendo
  dos evidencias en los dos brazos. Revisé las tuplas y las huellas SHA-256 de
  la ficha y las rúbricas hasta la entrada que recibe el redactor.
- #0092. En las nueve combinaciones de conector y ejecución se conservan
  `primero` y `a1-2`. La instrumentación observa la búsqueda en la instancia
  original. Se mantienen prototipo, receptor e identidad de la clave de caché.
- Repetí las ocho rutas de prueba de RESULTADO con `producto env GIT_DIR=/nonexistent`
  y la verificación sin mutantes con `GIT_DIR=/nonexistent`. 310/310 focales y
  86 archivos en la suite. En mi repetición con JSON pasaron 1.947, ninguna
  fallida y una omitida por exigir otro sistema operativo. Pasaron las dos pruebas
  de BD del artículo y las seis del proveedor. El JSON del ejecutor tenía 1.944
  aciertos y cuatro omisiones, tres de ellas específicas del entorno. Censos
  antes y después sin bases ni roles temporales del motor, actividad o candados.
- Comprobé los bytes de las tres fuentes completas frente a los JSON finales y
  la unicidad por posición, mutador y sustitución. No repetí Stryker por separado.

| Fuente | Eliminados | Supervivientes | Sin cobertura | Agotados | Compilación | K/(K+S+N) | Con agotados en el divisor |
|---|---:|---:|---:|---:|---:|---:|---:|
| eval/articulo.ts | 108 | 0 | 0 | 0 | 45 | 100,00 % | 100,00 % |
| eval/par-articulo.ts | 204 | 12 | 0 | 0 | 125 | 94,44 % | 94,44 % |
| src/pipeline/run.ts | 246 | 12 | 0 | 6 | 191 | 95,35 % | 93,18 % |

Sin errores de ejecución ni mutantes ignorados. Los seis tiempos agotados
solo penalizan en la última columna. No se cuentan como eliminaciones.

## Límites

El cotejo dentro del par aún necesita un contraste externo con el oro por
artículo y fecha, con copia, planificación e índices congelados. Quedan aparte
F4-FECHAS, la atribución de gasto y caché, prerregistro, revisión D33, cribado
y decisión por la peor de tres. Se conservan las guardas y los límites de gasto.

Aprendido: nada nuevo

## Commit

feat(eval): F4-PALANCASD, cotejar el orden de artículos con la misma entrada elegible

Contrasta ficha, rúbricas, vigencia y selección por candidata. Conserva la identidad
del conector y limita el cambio de orden al ensayo de evaluación.
