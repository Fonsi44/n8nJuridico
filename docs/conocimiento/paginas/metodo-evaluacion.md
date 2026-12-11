---
titulo: Método para medir y afirmar resultados (D20, D30, D32)
fuentes: [docs/DECISIONES.md, eval/PRERREGISTRO.md, docs/encargos/RECIBOS/20261211_T16-AUDITORIA/RESULTADO.md, docs/evidencia/2026-12-11-eval-v1.1.md]
actualizado: 2026-12-11
---

Reglas aprendidas el 2026-12-11. Ese día se afirmó «la v1 aprueba» con una sola ejecución, y la auditoría T16
demostró que la puerta de publicación aprobaba con 1 de 75 casos.

## Antes de medir

- **La regla de decisión se comitea antes de leer resultados**: qué cuenta como aprobar, qué cambio se adopta y con
  cuántas ejecuciones.
- **Con modelos, nunca una sola ejecución.** Haiku no redacta igual cada vez: entre dos versiones casi iguales
  cambiaron 20 de 100 veredictos. Se hacen 3 ejecuciones por configuración y la puerta usa lo peor de las 3.
- **Ejecución válida**: ningún canario aprobado, ningún error técnico (`[runQuestion] error inesperado`) y el informe
  con su identificador propio, sin sobrescribir otro.
- **Coste**: se estima antes de lanzar. Si no cabe en el tope, se pregunta al propietario antes; una ejecución nunca
  queda a medias (D3).

## El instrumento

- El juez y las baterías no se cambian para aprobar. Un cambio es una **versión nueva del instrumento**, anotada en
  `eval/PRERREGISTRO.md`, y solo antes de sellar la batería con la que se medirá. Las cifras de instrumentos distintos
  no se comparan.
- Una batería con la que se ha mejorado el chat mirando sus fallos pasa a ser de desarrollo; la afirmación final
  necesita otra nueva y sellada.

## Al informar

- La precisión de citas **nunca va sola**: junto a ella, la cobertura (aprobados entre los casos con respuesta),
  las abstenciones indebidas y los errores técnicos.
- No se dice «aprueba», «funciona» ni «mejora» sin una prueba reproducible citada (orden y salida, o informe).
- Antes de interpretar, el advisor (D32). Después, la auditoría cruzada (D33).
- Si una afirmación publicada resulta falsa, se corrige **en el documento donde se escribió**, diciendo que estaba
  mal, y no solo en una sección posterior.
