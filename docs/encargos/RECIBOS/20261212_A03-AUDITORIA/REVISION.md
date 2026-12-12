# Revisión de A03-AUDITORIA

integrar la rama: NO (auditoría de solo lectura)
verificado: PARCIAL

Auditado por Claude el 2026-12-12.

- Rango `cb034e5..cdd8a4a` y, tras él, las enmiendas de la regla de T44. Dictamen final: enmienda 1 CONFORME
  (`a43f5f2`) y enmienda 2 CONFORME (`40f4b22`); los P2 vigentes del rango quedaron abiertos para el autor.
- Cerrados con commit, sin que un auditor los verificara después: T41 sin comprobar huellas (`826f032`, T45);
  chat solapado (`01fe96a`, T46); cola al 15 % justo (`9eb7419`, `herramientas/lib/pesado.mjs:32-35`); P3 de la caché
  del informe nocturno (`05e0b85`, `informe-nocturno.md:29-31`). Los P1 e históricos ya constaban corregidos.
- Cotejo de la coordinadora (2026-12-12, ~10:00 UTC, solo estático, sin ejecutar tests durante el brazo T44):
  `826f032` resiste. Las tres constantes de `eval/contradicciones.ts:194-198` coinciden con `eval/PRERREGISTRO.md:80-85`
  y con `shasum -a 256` de los archivos de `eval/cases/`, y `eval/medir-contradicciones.ts:182-186` las comprueba antes
  de abrir Postgres o el proveedor. Los otros tres cierres siguen sin verificar.
- Pendiente (sigue igual en main, anotado en projectmem a las 00:17 UTC): cifras en singular T33
  (`src/core/audit.ts:28`); juez v2 y descarte por cláusula (`eval/judge.ts:117,122,127`), ambos como juez v3 tras los
  brazos; pathspec sin `package.json` ni lockfile (`eval/cli.ts:17`); ficha y texto de T19 sin reconciliar
  (`src/cache/cached-connector.ts:10-15`, `src/pipeline/run.ts:140`; la copia de T42 solo lo mitiga); P3 de desempate
  alfabético (`src/core/vigencia.ts:22`).
- `AUDITADO_HASTA` sigue en `cb034e5`: la marca de D33 no avanza.

Aprendido: nada nuevo
