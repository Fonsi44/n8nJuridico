---
titulo: Recuperación de normas y artículos (evidencia y plan de medición)
fuentes: [/Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS, https://arxiv.org/abs/2608.30929, https://alexmj.dev/cases/leyabierta/, eval/resultados]
actualizado: 2026-12-12
---

La pieza clave del producto: que la norma y el artículo correctos lleguen a las candidatas. En la réplica de prueba en
vivo (1d5d6b9), de 30 abstenciones `sin_evidencia` en casos respondibles, en 25 la norma esperada no estaba entre las
candidatas (norma, no artículo; antes de T44). Fuentes leídas en su original el 2026-12-12.

## Evidencia

- **corpushonduras, banco general de 84 preguntas** muestreado con un guion y medido a ciegas una sola vez: denso
  BGE-M3 + reordenador local (Qwen3-Reranker-0.6B, fijado en el prerregistro de `F9-4-rerankb`) dio R@5 **83 de 84 por documento y por norma** (léxico 57, denso 77, híbrido 77), 2,38 s por consulta
  (`/Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS/20261029_F9-4-confirmacion3/DECISION.md:7-12`,
  `PRERREGISTRO.md:9-24`). Sostiene la mitad «norma entre las candidatas»; del artículo solo hay las dos de n = 30.
- **corpushonduras, preguntas complejas** (n = 30, derecho hondureño; menos de 5 puntos es ruido):
  - F0.421, el único cara a cara, tras descomponer la pregunta con Haiku: ninguno gana según su regla (exigía ≥ 5 puntos en
    ambas métricas): Haiku +5,6 en rec@10 (47 % frente a 41 %) y −3,4 en rec@K (58 % frente a 62 %) (`…/RECIBOS/20261122_F0421/RESULTADO.md:4-22`).
  - LX.RET1: descomposición + RRF entre subpreguntas + reordenado con Haiku: rec@K **72,2 %** frente a 47,2 % del
    actual y 53,3 % solo con RRF; esa medición no tiene brazo de reordenador local (`…/RECIBOS/20261122_LX-RET1/RECIBO.md:8-14`).
  - Coste y latencia sin conciliar entre recibos: no se usan.
- **Polonia** (82.508 artículos de 1.133 normas, 300 preguntas de examen, 264 con su artículo en el corpus; [arXiv 2608.30929](https://arxiv.org/abs/2608.30929)):
  la unidad es la **disposición** de referencia, no la norma. El mejor sistema añade anotaciones de un LLM a los artículos
  **al indexar** (cubren el 27 % del corpus pero el 100 % de las referencias del banco: sesgo declarado) y reordena: rank 1 el 72,3 % (BM25 61,7 %, denso 52,3 %); el reordenado aporta 27,6 puntos
  en rank 1; a k = 20 lo iguala una fusión (DTF) con un noveno de la latencia y menos de la mitad del coste (que no use
  LLM en la consulta lo dice el subagente, no el resumen). Negativos: lematización, pseudo-relevancia y reescritura de
  la consulta.
- **Ley Abierta** (BOE, 12.415 leyes; [caso](https://alexmj.dev/cases/leyabierta/)): su sistema actual es **híbrido**
  (BM25 + vectores int8 + reordenado con LLM); solo su primer híbrido (BM25 + RRF con embeddings de Gemini) empeoró con
  preguntas reales de ciudadanos, y su arnés de evaluación lo cazó. Es AGPL-3.0: se toman ideas, no código.
- Contradicciones: la reescritura con LLM ayuda en corpushonduras y empeora en Polonia; el híbrido simple empeora en
  corpushonduras. **Cada técnica es un brazo a medir por tipo de pregunta, no un diseño.**

## Plan de medición (antes de elegir arquitectura)

1. **Instrumento primero**: para **cada** caso, el informe guarda las 5 candidatas y los 8 bloques de evidencia previos
   al redactor (hoy `eval/run.ts:353-370` guarda candidatas solo en abstenciones y evidencia citada solo en respuestas;
   A05). Sin eso, un olvido del redactor contaría como fallo de búsqueda.
2. **Regla de comparación en `eval/PRERREGISTRO.md` antes de medir**, como la de T44: normas y artículos esperados (con
   versión por fecha), denominador fijo y casos ausentes como fallos, recall de **todos** los artículos necesarios (no
   un acierto de tres), cobertura del conjunto, controles emparejados (cada reordenador sobre la misma bolsa; una
   anotación frente al mismo índice sin ella), umbral, 3 réplicas, misma caché y guardas de latencia, coste, fallos
   técnicos y seguridad jurídica. La etapa de búsqueda solo descarta; adoptar exige el brazo completo de respuesta.
3. **Batería de preguntas complejas sellada**, con preguntas reales primero (los fallos observados, exámenes oficiales
   con solución, consultas de la DGT que citan artículos, comprobando su reutilización) y borradores de LLM como estrato
   aparte; tamaño como las puertas de corpushonduras (84-243) con una mitad ciega medida una vez. La v1.1 es de
   desarrollo y sus literales se escribieron desde el texto del artículo.
4. **Índice propio** desde la copia del BOE (T42; el chat lee el texto de la copia desde sus propias tablas, solo el
   índice de recuperación va aparte), por artículo, con el prefijo de su jerarquía
   (norma › título › capítulo › artículo); qué versión se indexa se declara; la vigencia sigue siendo determinista.
5. **Brazos**: léxico (FTS de Postgres), denso, fusión, reordenador local, reordenador Haiku, descomposición con Haiku
   + RRF + reordenador local (el brazo que falta en LX.RET1), anotaciones de LLM al indexar.
   Cada uno con su regla prerregistrada y guardas de segundos y coste por pregunta.
6. **Decidido por el propietario** (2026-12-12): modelos locales permitidos (D12) y créditos de OpenAI a criterio de
   Claude; un índice de OpenAI es un brazo más (presupuesto previsto: 100 $ al mes en OpenAI, 200 $ en Claude). Cada
   trabajo de OpenAI, con estimación por tokens contados, tope y uso registrado; cada brazo se mide como conector de
   `search` por el camino del chat, con guarda de latencia.
