# #0156 AUD-14/12 P2. ejecutarReplicas guarda los informes solo tras la última réplica, sin try/finally: una excepción en la réplica 2-3 pierde las réplicas pagadas (contra PRERREGISTRO:369-370).

- 2026-12-14T19:08:06Z `issue`: AUD-14/12 P2. ejecutarReplicas guarda los informes solo tras la última réplica, sin try/finally: una excepción en la réplica 2-3 pierde las réplicas pagadas (contra PRERREGISTRO:369-370). [eval/run.ts:734-752]
- 2026-12-14T23:42:54Z `fix`: 7357ab8 guarda cada réplica antes de la siguiente. Verificados cortes, publicación exclusiva, limpieza y costes. Riesgos residuales en #0184 y #0185.
