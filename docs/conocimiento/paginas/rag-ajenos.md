---
titulo: RAG jurídicos ajenos sobre el BOE y diarios oficiales (lecciones para la fase 2)
fuentes: [https://github.com/JorgeBailez/rag-legal-boe, https://github.com/bukosabino/justicio, https://huggingface.co/littlejohn-ai/bge-m3-spa-law-qa, https://huggingface.co/datasets/proxectonos/dog-rag, https://ceur-ws.org/Vol-4301/Poster9.pdf]
actualizado: 2026-12-15
---

Lectura del 15/12/2026 por un subagente sobre clones y PDF descargados sin ejecutar nada; Claude comprobó las dos
cifras marcadas con ✓ en el repositorio clonado. Las demás salen de los documentos de cada proyecto, no de una
medición nuestra: sirven para elegir palancas, no para afirmar mejoras.

## TFG URJC, `JorgeBailez/rag-legal-boe` (MIT, 2026): la fuente más útil

- Troceado padre-hijo: el padre es el bloque del BOE (artículo); los hijos agrupan párrafos hasta 1.800 caracteres
  solo si el bloque es largo. Cada trozo lleva antepuestos norma, jerarquía y título, y filtros por rango y materia.
- Versión vigente por la fecha del índice de la norma, no por el orden del XML (con el orden, 4 bloques servían texto
  histórico); los bloques sin versión resoluble van a cuarentena.
- Recuperación densa (`e5-large-instruct` con instrucción de consulta legal); BM25, híbrido y RRF dieron menos con 92
  normas. ✓ Repetir título y ley en el campo léxico sube ParentnDCG@10 de 0,18 a 0,35 en preguntas por número de
  artículo (`docs/decisiones_de_diseno.md:91`): deshace la colisión de artículos con el mismo número en normas distintas.
- Contexto: 3 a 5 fragmentos y 4.000 caracteres; más de 5, «dilución».
- ✓ Con evidencia oráculo la sobre-abstención baja del 39,3 % al 10,7 % y rescata 8 de 11 (`RESULTADOS.md:54-57`):
  la abstención es sobre todo de recuperación y ensamblado, no del redactor. Un prompt permisivo bajó la
  sobre-abstención del 34 % al 9 % pero subió las respuestas fuera de corpus del 0 % al 30 %.
- Banco de 121 preguntas y 567 juicios graduados con `parent_id`, párrafos y cita literal; métricas por capas
  (ParentnDCG@10, EvidenceRecall@5, hechos clave, F1 de citas, sobre-abstención) con bootstrap y Holm.

## Otros

- **Justicio** (MIT): troceado de 1.200 caracteres que no respeta artículos, solo denso, sin re-ranker; evaluación
  de 28 preguntas a nivel de norma. Poco aplicable; su receta de ajuste de embeddings con preguntas sintéticas es la
  del modelo siguiente.
- **bge-m3-spa-law-qa** (Apache-2.0, acceso restringido): bge-m3 ajustado con 21.352 pares sin origen declarado;
  nDCG@10 0,728 en un evaluador propio sin línea base. No comparable con nuestros datos.
- **DOG-RAG** (datos Apache-2.0, artículo CC BY 4.0): 502 casos sobre el Diario Oficial de Galicia. BM25 gana a nivel
  de documento por identificadores únicos, lo denso ayuda dentro del documento y `bge-reranker-v2-m3` mejora todas
  las configuraciones. Es un diario de anuncios, no legislación consolidada.
- **JAIIO 2026**: sentencias argentinas y 10 consultas; evidencia muy débil.

## Palancas candidatas para la fase 2 (una cada vez, con su regla antes de medir)

1. Anteponer norma, jerarquía y título al texto léxico de `boe_trozos` (pérdidas por norma, 36 %, y por artículo, 20 %).
2. Medir recuperación por capas con oráculo, al estilo de sus juicios graduados, dentro de F0-BATERIAS.
3. Probar 3 a 5 evidencias con el artículo entero frente a las 8 actuales.
4. Híbrido con re-ranker cruzado (`bge-reranker-v2-m3`) sobre la pregunta del usuario.
5. Auditar que la versión vigente de `boe_trozos` se decide por la fecha del índice y no por el orden del XML.

Ver [[recuperacion]] y [[metodo-evaluacion]].
