---
titulo: Recuperación de normas y artículos (evidencia y plan de medición)
fuentes: [/Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/RECIBOS, https://arxiv.org/abs/2608.30929, https://alexmj.dev/cases/leyabierta/, eval/resultados]
actualizado: 2026-12-12
---

La pieza clave: que la norma y el artículo correctos lleguen a las candidatas. Indicio, no causa probada: en la
réplica de prueba en vivo (1d5d6b9, **inválida**, orientativa), en 25 de las 30 abstenciones `sin_evidencia` de casos
respondibles la norma esperada no estaba entre las candidatas.

## Evidencia (leída en su original el 2026-12-12)

- **corpushonduras, banco general de 84** (a ciegas, una vez): BGE-M3 + Qwen3-Reranker-0.6B dio R@5 **83 de 84** por
  documento y por norma; léxico 57, denso 77, híbrido 77 (empate denso-híbrido)
  (`…/RECIBOS/20261029_F9-4-confirmacion3/DECISION.md:7-12`; el modelo, en el prerregistro de `F9-4-rerankb`).
- **corpushonduras, complejas** (n = 30, derecho hondureño; < 5 puntos es ruido): en F0.421, con las mismas
  subpreguntas de Haiku en todos los brazos, el reordenador local Qwen3 sube 10 puntos de rec@10 en investigación pero
  tarda ~80 s por consulta (inviable tal cual); Haiku no se propuso (+5,6 en rec@10 y −3,4 en rec@K frente a Qwen3) (`…/20261122_F0421/RESULTADO.md:4-22`). En LX.RET1, descomposición + RRF + reordenado con Haiku dio
  rec@K 72,2 % frente a 47,2 % (`…/20261122_LX-RET1/RECIBO.md:8-14`), sin brazo que aísle la reescritura ni brazo local.
- **Polonia** ([arXiv 2608.30929](https://arxiv.org/abs/2608.30929); 264 de 300 preguntas con su disposición en el
  corpus de 82.508 artículos): anotar con un LLM al indexar (27 % del corpus, 100 % de las referencias) y reordenar da
  Hit@1 72,3 % (BM25 61,7 %, denso 52,3 %); a k = 20 lo iguala DTF «using no model call before generation». La
  pseudo-relevancia baja 6,1 puntos en Hit@1 y sube 6,1 en Hit@20 y 9,9 en Hit@100; la reescritura sola empeora la
  cabeza; quitar toda la etapa de análisis de la consulta (que reescribe y asigna el dominio jurídico) cuesta 7,5 puntos
  de Hit@1; la ventaja de ranking no pasa a las citas (ASCR-H 67,3 %
  frente a DTF 70,3 %, p = 0,19).
- **Ley Abierta** (BOE, AGPL-3.0, [caso](https://alexmj.dev/cases/leyabierta/)): hoy híbrido (BM25 + vectores int8 +
  reordenado con LLM); su primer híbrido empeoró con preguntas de ciudadanos y su arnés lo cazó. Ideas, no código.
- Nada de esto aísla una técnica para el BOE: **cada una es un brazo a medir por tipo de pregunta.**

## Plan de medición (antes de elegir arquitectura)

1. **Instrumento**: para cada caso, el informe guarda las 5 candidatas y los bloques seleccionados **antes del
   verificador** (`src/pipeline/run.ts:240-254`), y aparte el veredicto del verificador y lo citado: un rechazo del
   verificador no cuenta como fallo de búsqueda.
2. **Dos métricas**: norma esperada entre las 5 candidatas (basta un conector `search`, que devuelve normas); recall de los
   artículos necesarios y **cobertura del conjunto completo** (todos los de la pregunta) entre los bloques (exige que cada brazo entregue su ranking de artículos al punto de
   selección de bloques, `run.ts:118-166`, con la misma vigencia y los mismos topes).
3. **Regla de comparación en `eval/PRERREGISTRO.md` antes de medir**: esperados con versión por fecha, denominador
   fijo, ausentes como fallos, controles emparejados (misma bolsa para cada reordenador; anotación frente al mismo índice
   sin ella), umbral, 3 réplicas, **caché de búsquedas separada por brazo** (o sin ella), guardas de latencia, coste,
   fallos técnicos y seguridad jurídica. La etapa de búsqueda solo descarta; adoptar exige el brazo de respuesta.
4. **Batería compleja sellada**: preguntas reales primero (fallos observados, exámenes oficiales, consultas de la DGT,
   con su reutilización comprobada), borradores de LLM como estrato aparte, tamaño 84-243; la mitad de desarrollo se mide con 3 réplicas y la **mitad ciega se
   abre y se mide una sola vez**, al final, con la configuración congelada.
5. **Índice propio** por artículo con su jerarquía, desde la copia de T42 (el chat lee el texto de la copia; el índice
   va aparte). Brazos: léxico, denso, fusión, reordenador local, reordenador Haiku, descomposición con Haiku + RRF +
   reordenador local, anotaciones al indexar. Modelos locales y créditos de OpenAI permitidos (D12; propietario).
   Formato. `pnpm indice:exportar salida.jsonl --fecha AAAA-MM-DD` genera JSONL UTF-8 ordenado por norma y posición, con `id` (`norma#bloque#parte`, desde 1), `normaId`, `blockId`, `parte`, `fechaVigencia`, `derogada`, `texto` (prefijo de norma, anexo y niveles vigentes y título del bloque, ≤ 1.000 bytes, seguido del cuerpo hasta un total de 8.000 bytes) y `sha256` del texto, más `salida.jsonl.manifest.json` con `fechaReferencia`, `trozos` y `sha256` del fichero. Los encabezados de hasta 300 bytes aportan jerarquía, los capítulos con contenido se exportan y los cuerpos vacíos se excluyen.
   Embeddings. `pnpm indice:embeber trozos.jsonl directorio` usa OpenAI Batch con `OPENAI_TOPE_USD` obligatorio y guarda `estado.json`, vectores float32 little-endian y huellas JSONL por lote e intento.
