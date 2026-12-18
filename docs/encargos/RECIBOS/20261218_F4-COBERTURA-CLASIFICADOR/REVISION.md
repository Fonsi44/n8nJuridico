# F4-COBERTURA-CLASIFICADOR · Revisión de coordinación

integrar la rama: SÍ

Entrega de la mesa chat-artículo: `claude/cobertura-clasificador`, `e4899517`. Revisada por la coordinadora.

## Evidencia y límites

- `eval/clasificar-retiradas-cli.ts` estaba al 0 % de cobertura, y el umbral global del 90 % hacía fallar `verificar` y
  el pre-push de `main`.
- Solo añade `tests/eval/clasificar-retiradas-cli.test.ts`, una prueba de comportamiento con Postgres simulado sobre
  informes hechos para la prueba. No excluye el archivo ni cambia ningún umbral.
- El CLI queda al 100 %, y `pnpm verificar --sin-mutantes` da código 0, con 4093 pruebas.

Aprendido: nada nuevo
