# Revisión de A13-AUDITORIA (D33)

integrar la rama: NO (auditoría de solo lectura)
verificado: SÍ
dictamen: 0 P1, 6 P2 y 9 P3
regla: D33 del 13/12/2026 («Sin P1, avanza»): la marca avanza hasta `06e05be`
incidencias: #0035 a #0049 (projectmem), que verificará la siguiente auditoría

Revisado por Claude el 2026-12-13.

- Rango: `4affe9e..06e05be`; auditoría por el techo de 50 commits, sin tanda cerrada (línea «Tandas:» vacía).
- Incidencias de A12: #0026 a #0031 y #0033 corregidas; #0032 parcial (su resto, A13-15).
- Hallazgos nuevos: A13-01 a A13-06 (P2, #0035 a #0040): extremo de la invitación en P1-INVITACION-UI, D0 cerrada con
  puntos sin verificar, entradas de plazos administrativos, síntesis I0 más amplia que su fuente, verificación del
  origen antes de dominio y privacidad, G-SALIDA-MIGRAR antes del envío real. A13-07 a A13-15 (P3, #0041 a #0049).
- A13-09 (página mesa-redactor truncada) se corrigió antes de esta revisión, porque el redactor la usa en vivo.
- A13-08: la puerta de la web no puntúa `app/**/*.tsx`. Es un cambio de alcance de los controles: se decide con el
  propietario antes de tocar `web/stryker.config.json`.

Aprendido: [[redactar-encargos]]
