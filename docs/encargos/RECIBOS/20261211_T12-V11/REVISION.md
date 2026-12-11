# Revisión de T12-V11

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `high` durante 436 s.

- Cada caso se pregunta a su `fecha_referencia` (`crearRunQuestion(fecha)`), y los tests lo comprueban con dos fechas
  distintas.
- Batería v1.1: los mismos 100 casos de la v1.0, con 5 canarios nuevos que exigen una versión `9999-12-31`. Ni el oro,
  ni la corrupta, ni una abstención los aprueban (comprobado en el test). El sello v1.1 `7f80f13d…3d2f` coincide;
  la v1.0 y su sello no cambian.
- `pnpm verificar` → 0 tras el rebase (Stryker 92,3 %). Solo cambian archivos permitidos.

Aprendido: nada nuevo
