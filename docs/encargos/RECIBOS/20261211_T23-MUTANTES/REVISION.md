# Revisión de T23-MUTANTES

integrar la rama: SÍ

Auditado por Claude el 2026-12-11. Codex trabajó con `gpt-6.2-sol` en `medium` durante 2.885 s.

- `mutantes.mjs` genera el encargo a partir del informe JSON de Stryker; probado por Claude sobre el informe real
  (12 archivos, 458 supervivientes). `stryker.herramientas.json` mide `herramientas/lib` (71,6 %, umbral 70 %), fuera
  de `pnpm verificar` por su duración (unos 19 min).
- P3: el archivo nuevo de la raíz no estaba en el mapa de `docs/README.md`; lo detectó la comprobación de estructura
  (D26) y lo añadí en un commit propio.
- `pnpm verificar` → 0 tras el rebase, ejecutado por Claude (Stryker 86.13 %).

Aprendido: nada nuevo
