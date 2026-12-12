---
titulo: Recuperación de normas y artículos (evidencia y plan de medición)
fuentes: [/Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS, https://arxiv.org/abs/2608.30929, https://alexmj.dev/cases/leyabierta/, eval/resultados]
actualizado: 2026-12-12
---

La pieza clave del producto: que la norma y el artículo correctos lleguen a las candidatas. Hoy no llegan en 25 de 30
fallos medidos (réplica de prueba en vivo). Fuentes leídas en su original el 2026-12-12.

## Evidencia

- **corpushonduras, banco general de 84 preguntas** muestreado con un guion y medido a ciegas una sola vez: denso
  BGE-M3 + reordenador local (parámetros de `F9-4-rerankb`; Qwen3-Reranker-0.6B según el subagente, sin abrir ese
  recibo) dio R@5 **83 de 84 por documento y por norma** (léxico 57, denso 77, híbrido 77), 2,38 s por consulta
  (`/Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS/20261029_F9-4-confirmacion3/DECISION.md:7-12`,
  `PRERREGISTRO.md:9-24`). Sostiene la mitad «norma entre las candidatas»; del artículo solo hay las dos de n = 30.
- **corpushonduras, preguntas complejas** (n = 30, derecho hondureño; menos de 5 puntos es ruido):
  - F0.421, el único cara a cara, tras descomponer la pregunta con Haiku: **empate** entre reordenadores. Qwen3 local
    62 % frente a Haiku 58 % en rec@K; Haiku 47 % frente a Qwen3 41 % en rec@10 (`…/RECIBOS/20261122_F0421/RESULTADO.md:4-22`).
  - LX.RET1: descomposición + RRF entre subpreguntas + reordenado con Haiku: rec@K **72,2 %** frente a 47,2 % del
    actual y 53,3 % solo con RRF; esa medición no tiene brazo de reordenador local (`…/RECIBOS/20261122_LX-RET1/RECIBO.md:8-14`).
  - Coste y latencia sin conciliar entre recibos: no se usan.
- **Polonia** (82.508 artículos de 1.133 normas, 300 preguntas de examen; [arXiv 2608.30929](https://arxiv.org/abs/2608.30929)):
  la unidad es la **disposición** de referencia, no la norma. El mejor sistema añade anotaciones de un LLM a cada
  artículo **al indexar** y reordena: rank 1 el 72,3 % (BM25 61,7 %, denso 52,3 %); el reordenado aporta 27,6 puntos
  en rank 1; a k = 20 lo iguala una fusión (DTF) con un noveno de la latencia y menos de la mitad del coste (que no use
  LLM en la consulta lo dice el subagente, no el resumen). Negativos: lematización, pseudo-relevancia y reescritura de
  la consulta.
- **Ley Abierta** (BOE, 12.415 leyes; [caso](https://alexmj.dev/cases/leyabierta/)): su sistema actual es **híbrido**
  (BM25 + vectores int8 + reordenado con LLM); solo su primer híbrido (BM25 + RRF con embeddings de Gemini) empeoró con
  preguntas reales de ciudadanos, y su arnés de evaluación lo cazó. Es AGPL-3.0: se toman ideas, no código.
- Contradicciones: la reescritura con LLM ayuda en corpushonduras y empeora en Polonia; el híbrido simple empeora en
  corpushonduras. **Cada técnica es un brazo a medir por tipo de pregunta, no un diseño.**

## Plan de medición (antes de elegir arquitectura)

1. **Métrica del pipeline**: la norma esperada entre las 5 candidatas y el artículo esperado entre los 8 bloques de
   evidencia (lo que consume hoy), por tipo de pregunta. Base: la etapa de búsqueda de T48 sobre `main`.
2. **Batería de preguntas complejas sellada** antes de medir, escrita por Codex con norma y artículo esperados, n y
   ruido declarados: la v1.1 es de desarrollo y sus literales se escribieron desde el texto del artículo.
3. **Índice propio** desde la copia del BOE (T42; el chat lee el texto de la copia desde sus propias tablas, solo el
   índice de recuperación va aparte), por artículo, con el prefijo de su jerarquía
   (norma › título › capítulo › artículo); qué versión se indexa se declara; la vigencia sigue siendo determinista.
4. **Brazos**: léxico (FTS de Postgres), denso, fusión, reordenador local, reordenador Haiku, descomposición con Haiku
   + RRF + reordenador local (el brazo que falta en LX.RET1), anotaciones de LLM al indexar.
   Cada uno con su regla prerregistrada y guardas de segundos y coste por pregunta.
5. **Decidido por el propietario** (2026-12-12): modelos locales permitidos (D12) y créditos de OpenAI a criterio de
   Claude; un índice de OpenAI es un brazo más (presupuesto previsto: 100 $ al mes en OpenAI, 200 $ en Claude). Cada
   trabajo de OpenAI, con estimación por tokens contados, tope y uso registrado; cada brazo se mide como conector de
   `search` por el camino del chat, con guarda de latencia.
