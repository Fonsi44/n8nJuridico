# Revisión de A06-AUDITORIA

integrar la rama: NO (auditoría de solo lectura)
verificado: SÍ

Auditado por Claude el 2026-12-12.

- Audita la segunda reapertura de A05 (`dca4c03`). NO CONFORME por un solo P2: la ganancia de 7,5 puntos de Hit@1 es
  de toda la etapa de análisis de la consulta, no de la reescritura.
- Cerrados en la misma A06: regla de conjunto completo y mitad ciega, F0.421, D3 y D12, cuatro conexiones del BOE,
  tarifa larga de T52 y decisión sobre la copia de seguridad.
- El P2 se corrigió en `b6d8a1e` (`recuperacion.md:24`) y A07 lo verificó contra la tabla 2 del artículo.
  Cotejado por la coordinadora (2026-12-12): el diff de `b6d8a1e` sustituye la atribución a la reescritura por «quitar
  toda la etapa de análisis», y `A07/RESULTADO.md:113-115` da 72,3 % frente a 64,8 % (7,5 puntos).
- Pendiente: nada. Techo de unas 19 peticiones/s: observación histórica sin traza independiente.

Aprendido: [[recuperacion]]
