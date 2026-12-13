# Revisión de A10-AUDITORIA (D33)

integrar la rama: NO (auditoría de solo lectura)
verificado: NO (dictamen final NO CONFORME; la marca no avanza)

Revisado por Claude el 2026-12-13.

- Rango de la marca: `cb034e5..8a86846` (299 commits, los 47 de la web cubiertos remitiendo a A10-AUDITORIA-WEB).
- Primera ronda: NO CONFORME, 8 P2 y 3 P3, sin P1. Correcciones en `28238f2`, `78af3b7`, `b9df988`, barrido de todas sus
  repeticiones en `db13901` (78 residuos) y pruebas versionadas en `73a4159` (`docs/evidencia/2026-12-13-tanda-0.md`).
- Única reapertura (regla de parada fijada antes de leerla): NO CONFORME. H3, H4 y H5 corregidos; H10 declarado; abiertos
  H6 y H8 (P2) y H1, H2, H7, H9 y H11 (P3). Ningún P1.
- Los abiertos se corrigen en el commit de esta revisión y pasan a la siguiente auditoría D33, que cubrirá desde
  `cb034e5`: G-WEB-MIGRACION la escribe el carril C sobre el contrato de B y la tanda 2 fija su orden interno (H6); el 6/11
  de plantillas es una categoría agrupada (H8); la tabla de T63 se comparó después desde los logs (H1); el esquema de la
  web es aleatorio por archivo, con una excepción (H2); H02 integrado en la tanda 0 (H7); plazas de Prudencia y coste de
  C en Núremberg (H9); la atribución errónea a T67 estaba en `plan.md` y pjm, no en su recibo (H11).
- Lo aprendido: corregir solo el ejemplo citado deja residuos; antes de reabrir, inventario hallazgo × cada
  archivo:línea y pruebas versionadas, no en el scratchpad.

Aprendido: [[metodo-evaluacion]]
