# Revisión de T56-TROZOS

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Trozos por bloque de la versión vigente en una fecha de referencia (`src/core/vigencia.ts`), prefijo de jerarquía,
  partes de ≤ 8.000 bytes por párrafos, `derogada` por norma, manifiesto con fecha, número y huella. Stryker de
  `trozos.ts` 92,45 % (Codex).
- Tres rondas: la exportación real rompió dos veces la regla de jerarquía (capítulos con contenido tomados por
  encabezados; anexos y disposiciones que heredaban el último capítulo). Regla final medida sobre la copia: encabezado si
  cabe en 300 bytes (mediana 45, p99 276); disposiciones, anexos, preámbulo y firma reinician la pila.
- Aceptación real del coordinador (fecha 2026-12-12): 528.303 trozos de 12.436 normas, dos exportaciones idénticas
  (sha256 8865f4ec…), trozo máximo 8.000 bytes, prefijo máximo 999, 0 disposiciones bajo TÍTULO o CAPÍTULO; LAU art. 9 y
  RD 116/1990 correctos; 20 prefijos al azar leídos; 68 normas sin trozo explicadas. Mutantes (coordinador): trozos.ts
  86,32 %, exportar.ts 87,88 %, exportar-cli.ts 92,86 %.

Aprendido: [[recuperacion]]

## Commit
feat(indice): fichero de trozos del BOE por artículo, a una fecha de referencia, con huella (T56-TROZOS)

Por qué: unidad común de todos los brazos de recuperación y de los embeddings (plan de recuperacion.md).
Qué: pnpm indice:exportar <salida> --fecha AAAA-MM-DD: versión vigente en esa fecha, prefijo «norma › bloque», partes de
≤ 8.000 bytes por párrafos, derogada por norma, manifiesto con fecha, trozos y sha256; idempotente.
Prueba: tests con Postgres real (esquema propio); Stryker de trozos.ts 92,45 %; exportación real del coordinador:
610.132 trozos, máximo 8.000 bytes, dos ejecuciones idénticas.
