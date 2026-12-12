---
titulo: Recuperación de normas y artículos (evidencia y plan de medición)
fuentes: [/Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS, https://arxiv.org/abs/2608.30929, https://alexmj.dev/cases/leyabierta/, eval/resultados]
actualizado: 2026-12-12
---

La pieza clave del producto: que la norma y el artículo correctos lleguen a las candidatas. Hoy no llegan en 25 de 30
fallos medidos (réplica de prueba en vivo). Fuentes leídas en su original el 2026-12-12.

## Evidencia

- **corpushonduras, consultas simples** (decisión D31 allí): denso local BGE-M3 + reordenador local
  Qwen3-Reranker-0.6B pasó una puerta prerregistrada a ciegas: R@5 **83 de 84** (léxico 57, denso 77, híbrido 77),
  2,38 s por consulta (`corpushonduras/00_CONTROL/coordinacion/RECIBOS/20261029_F9-4-confirmacion3/DECISION.md:7-12`).
- **corpushonduras, consultas complejas** (n = 30, derecho hondureño; menos de 5 puntos es ruido): Haiku descompone
  la pregunta en ~4 subpreguntas, RRF entre ellas y reordenado con Haiku (salida estructurada): rec@K **72,2 %** frente
  a 47,2 % del actual y 53,3 % solo con RRF (`…/RECIBOS/20261122_LX-RET1/RECIBO.md:8-14`). Antes (F0.421), Qwen3
  local 62 % y Haiku 58 % en rec@K. Coste y latencia sin conciliar entre recibos: no se usan.
- **Polonia** (82.508 artículos de 1.133 normas, 300 preguntas de examen; [arXiv 2608.30929](https://arxiv.org/abs/2608.30929)):
  con reordenado, la norma de referencia en rank 1 el 72,3 % (BM25 61,7 %, denso 52,3 %); a k = 20, una fusión de
  recuperadores sin LLM en la consulta llega al 86,0 %; el reordenado aporta 27,6 puntos en rank 1; lematización,
  pseudo-relevancia y reescritura de la consulta dieron resultados negativos.
- **Ley Abierta** (BOE, 12.415 leyes, AGPL-3.0; [caso](https://alexmj.dev/cases/leyabierta/)): BM25 + vectores int8 +
  reordenado con LLM; su híbrido inicial (BM25 + RRF) **empeoró** con preguntas reales de ciudadanos y su arnés de
  evaluación lo cazó.
- Contradicciones: el híbrido empeora en corpushonduras y en Ley Abierta y gana en Polonia; la reescritura con LLM
  ayuda en corpushonduras y empeora en Polonia. **Cada una es un brazo a medir por tipo de pregunta, no un diseño.**

## Plan de medición (antes de elegir arquitectura)

1. **Métrica del pipeline**: la norma esperada entre las 5 candidatas y el artículo esperado entre los 8 bloques de
   evidencia (lo que consume hoy), por tipo de pregunta. Base: la etapa de búsqueda de T48 sobre `main`.
2. **Batería de preguntas complejas sellada** antes de medir, escrita por Codex con norma y artículo esperados, n y
   ruido declarados: la v1.1 es de desarrollo y sus literales se escribieron desde el texto del artículo.
3. **Índice propio** desde la copia del BOE (T42) en su **propia base**, por artículo, con el prefijo de su jerarquía
   (norma › título › capítulo › artículo); qué versión se indexa se declara; la vigencia sigue siendo determinista.
4. **Brazos**: léxico (FTS de Postgres), denso, fusión, reordenador local, reordenador Haiku, descomposición con Haiku.
   Cada uno con su regla prerregistrada y guardas de segundos y coste por pregunta.
5. **Decisiones del propietario pendientes**: D12 dice «sin modelo local» (pensado para el LLM); un modelo local de
   embeddings o de reordenado necesita su OK y un runtime (D1 es todo TypeScript). Los créditos de OpenAI solo como
   brazo de comparación o para redactar preguntas, con su OK y su clave: un índice de OpenAI exige OpenAI en cada
   pregunta después del 17-12.
