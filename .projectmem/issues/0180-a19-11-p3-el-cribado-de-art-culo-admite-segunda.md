# #0180 A19-11 P3. El cribado de artículo admite segunda llamada «solo tras JSON inválido», pero parsePlan({}) da null con JSON válido y run.ts reintenta por coalescencia.

- 2026-12-14T20:18:13Z `issue`: A19-11 P3. El cribado de artículo admite segunda llamada «solo tras JSON inválido», pero parsePlan({}) da null con JSON válido y run.ts reintenta por coalescencia. [docs/evidencia/2026-12-14-cribado-articulo.md:15]
- 2026-12-15T01:44:01Z `fix`: 2beae2a. El cribado reproduce el reintento por parsePlan nulo incluso con JSON válido fuera de esquema. Revisado por Claude 021444.
