# H08-COMPROBAR-RUTAS · Revisión del coordinador (D7)

integrar la rama: NO (se corrige en H08B sobre la misma rama)
verificado: SÍ en lo pedido (directorios y migración siguiente del propio carril); NO en el alcance

## Hallazgos

- **P2 · Alcance ampliado a las auditorías con un parche frágil.** El encargo no tocaba las auditorías, exentas de
  carril (D33). El cambio pasa `comprobarPropiedad` también a las tarjetas `A\d\d-AUDITORIA` y, para que su plantilla
  no dé «docs» como directorio, borra del texto la frase literal «Código, configuración, datos y docs son de solo
  lectura.» (`herramientas/lib/codex.mjs`, rama `auditoria`). Es un acoplamiento oculto con
  `herramientas/lib/auditoria.mjs:90`: si cambia la frase, las auditorías se bloquean. Corrección: volver a la llamada
  previa, `if (!problemas.length && !esAuditoria(tarjeta))`, sin parámetro `auditoria` ni sustitución de texto.
- Lo pedido está bien: sonda de A11 con los tres directorios rechazados en E; 12 de 12 migraciones propias aceptadas
  (006 en `db/migrations/`, 022 en `web/migraciones/`); serie previa consecutiva exigida como en
  `web/lib/bd/migraciones.ts:11`; 243 tests y `pnpm verificar --sin-mutantes` a 0 según su RESULTADO (sin repetir aún:
  se repiten tras H08B).

Aprendido: nada nuevo
