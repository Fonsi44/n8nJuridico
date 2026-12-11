# Revisión de T27-ADVISOR

integrar la rama: SÍ

Auditado por Claude el 2026-12-11.

- Gancho de D32: consulta vigente hasta el siguiente resultado; bloquea pnpm eval, lanzar encargos y escribir DECISIONES, evidencia y PRERREGISTRO (también por Bash); tras el tercer fallo bloquea acciones pero deja leer y TaskStop; desactivación de emergencia solo por el propietario. Probado con la transcripción real y sondas de Bash, Edit, Write, Read, TaskStop y MCP. Cuatro reaperturas.
- Integrado verificando como el pre-push (`verificar.mjs push`): 0.

Aprendido: [[trampas-encargos]]
