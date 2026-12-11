# Revisión de T20-GASTO

integrar la rama: SÍ

Auditado por Claude el 2026-12-11.

- La evaluación cuenta el gasto liquidado de la reserva, leído de Postgres (RETURNING); test contra Postgres real en su propio esquema: el coste del informe es igual a la diferencia del registro. Cobertura de budget.ts al 90 % con Postgres real, sin dobles (D27). Cuatro reaperturas: tests de migraciones, cobertura, ramas y el choque con eval/cli.ts de T24.
- Integrado verificando como el pre-push (`verificar.mjs push`): 0.

Aprendido: [[trampas-encargos]]
