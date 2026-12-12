# Revisión de T43-REINTENTOS

integrar la rama: SÍ

Auditado por Claude el 2026-12-12.

- Hasta 2 reintentos con espera y Retry-After; reserva por intento, liberada si falla; causa registrada. Tests contra Postgres real; anthropic.ts 92,5 % (medido por el coordinador); total 88,23 %. Origen: los 12 fallos pasajeros de la réplica de prueba en vivo, que no se repitieron al volver a preguntarlos.
- Integrado verificando como el pre-push: 0.

Aprendido: [[trampas-encargos]]

- **Corrección (2026-12-12)**: el «Origen» de arriba estaba mal. Los fallos no eran cortes pasajeros de Anthropic sino el guarda de tamaño del evaluador (`eval/run.ts:93`); los reintentos siguen siendo útiles, pero no tocaban esa causa.
