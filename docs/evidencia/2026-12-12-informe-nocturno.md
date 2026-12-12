# Informe nocturno, 2026-12-12

Trabajo autónomo (el propietario: «si decide entre tu y tu advisor, a mi dejarme tranquilo»). Decisiones con el advisor.

## Integrado y subido

- T39 (fechas: con varias fechas, abstención con cualquier reloj), T40 (hallazgos de A02 en herramientas), T41 (arnés
  de contradicciones; Stryker 86,7 % y 85,9 % en sus archivos), T43 (reintentos con reserva por intento y causa
  registrada; `anthropic.ts` al 92,5 %). Revisiones escritas también de T36 (SÍ) y T37 (NO, aparcado).
- Falso positivo aceptado de T34: «Tras la reforma de 2019, ¿cuál es hoy…?» se abstiene por fecha.

## Réplica de prueba en vivo (inválida, cifras orientativas)

- Cableado correcto (sin 403/429, deriva 0, gasto del informe igual a la diferencia del registro: 0,157 €); inválida por
  12 abstenciones técnicas de causa **sin determinar**: dije que eran cortes pasajeros de Anthropic y no estaba
  verificado; esta réplica es anterior a T43, cuando un corte de conexión tampoco dejaba causa, así que pudo ser el
  guarda del evaluador (plausible, ver «Brazo base») o un corte (A04). Citas correctas 100 %,
  P0 2 (los dos citan la ley correcta, LAU y LPH), cobertura 41 %.
- **Causa de la baja cobertura** (comprobada con la API real del BOE): el planificador pone el tema en el título de la
  búsqueda y el BOE devuelve 0 resultados; la relajación acaba buscando solo «Estatuto» o «procedimiento», y el BOE
  devuelve las normas más recientes con esa palabra (ordena por fecha, no por relevancia).
- Reproducción de los 25 fallos: con el nombre de la norma en el título y el tema en el texto, la norma aparece en 24 de
  25 — **cota superior** (usé el título de la norma esperada para separar las palabras). Sin oráculo (pasando al texto
  las últimas palabras del título), en la posición 1-3 en 12 de 22. Es **sin verificar** que la búsqueda explique «casi
  entera» la baja cobertura y que T44 la mejore «muy» por encima: lo dirá la medición de los dos brazos.

## En marcha

- **Línea base** (3 réplicas en vivo de `main`) y después **T44** (búsqueda), con la regla de adopción fijada antes en
  `eval/PRERREGISTRO.md`. Las búsquedas de la réplica de prueba pueden servir desde la caché al brazo base, y las del brazo base
  al brazo T44 cuando la consulta sea idéntica (el límite sigue en 3). Lo dije al revés antes: **estaba mal** (A03, P3).
- **T42** (copia propia del BOE) entregado; espera fuera de las mediciones porque toca la caché del chat. La descarga
  masiva irá después del último informe del brazo T44, probablemente por la mañana.

## Para el propietario

- Propuestas pendientes: sinónimos con EuroVoc y las materias del BOE, índice por lotes con Haiku y las fuentes
  siguientes. El aviso del gancho de cierre (D33) seguirá saliendo mientras haya commits de Claude sin auditar.

## Actualización (durante el brazo base)

- La auditoría A03 de Codex encontró un fallo en mi script de alcance (P1: el denominador dependía del informe); lo
  corregí y lo fijé como enmienda en `eval/PRERREGISTRO.md` antes de abrir ninguna cifra. P2 (métrica compuesta) queda
  como límite conocido.
- El brazo base corre con la migración 003 de T42 aplicada en la base compartida (la aplicaron sus tests).
- T44 deja el límite de candidatas en 3: con `MAX_NORMS = 5`, un límite de 5 llenaría las candidatas con la primera
  búsqueda.
- A03 (reapertura): enmienda 1 CONFORME; dos P2 sobre la regla cerrados con la enmienda 2 (guarda de recuperación y
  alcance de 403/429). Del brazo base solo se ha visto que avanza. T44 reabierto por dos huecos en `relajaciones` que
  vio el advisor (con tres frases se saltaba la consulta de solo título; los planes solo por texto perdieron la
  relajación).

## Brazo base (3 réplicas en vivo, `cdd8a4a`): inválido

- Abstenciones técnicas 12, 6 y 15 de 105 (límite 2 %); sin corte del BOE; D3 exacto (0,44507 € en informes y registro,
  676 cargos, 0 reservas). Métricas sin abrir: el brazo se repetirá.
- **Causa** (deducida sin gastar y confirmada por A04): todas `llm_no_disponible` **sin causa técnica**, y desde T43 el
  único lanzamiento del proveedor la lleva siempre; así que las corta el envoltorio del evaluador (`eval/run.ts:93`,
  entrada estimada > 64 KiB), no Anthropic: 22 casos distintos en el brazo base, 8 repetidos (hasta 3 veces), todos con
  búsquedas hechas. Lo apoya el
  registro de gasto: la sonda de los 12 casos (sin el guarda) facturó entradas de 31.495 a 70.156 tokens; con el guarda,
  ninguna llamada pasa de 23.387. Por eso «11 de 12 pasan» en la sonda: no pasaba por lo que los cortaba. El chat no tiene ese guarda: la medición salía de su camino. T43
  (reintentos) no tocaba la causa, y mi diagnóstico anterior («cortes pasajeros») no estaba verificado. Los mensajes de
  los commits ya subidos (`d00fa0d`, `08879fd`) lo repiten y no se reescriben: esta corrección vale para ellos.
- Siguiente: los tres lanzamientos del evaluador llevan causa (T48); el límite nuevo saldrá de lo que acote el prompt
  del chat (192 KiB queda retirado: a ~2,8 bytes por token, 70.000 tokens ya rozan esa cifra) y del escalón de precio
  de Haiku por encima de 100.000 tokens; enmienda 3 antes de repetir el brazo.
- Recursos del Mac (regla del propietario: «paralelizar siempre que se pueda dejando un 15% de margen de cpu y memoria…
  y todo lo que requiera de cpu y memoria que se lance siempre al máximo de potencia»): todo en paralelo con un 15 %
  libre, cada trabajo con los núcleos libres menos el margen y descontando lo ya asignado (T50); Codex solo muta sus
  archivos (el global, una vez por lote y en la CI semanal); sin tope fijo de encargos.
