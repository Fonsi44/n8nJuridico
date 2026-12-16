# Medición diagnóstica del 16/12/2026 (regla escrita antes de lanzar)

Propietario, 16/12: «todas, 48 horas solo chat y medir ya». Esta nota se comitea antes de leer ningún resultado.

## Qué se mide

- Commit: el HEAD de `main` al lanzar, que queda en el `revisionGit` de cada informe. `src/`, `eval/` y
  `tests/fixtures/` están limpios, como exige `eval/cli.ts`.
- Orden: `pnpm eval --bateria v1.1 --replicas 3`, con concurrencia 1 (la predeterminada).
- Instrumento:
  - batería v1.1 sellada, con sha256 `7f80f13d…3d2f`, igual que en `eval/PRERREGISTRO.md` y en `eval/cases/v1.1.jsonl`;
  - juez `juez-v3` (`eval/run.ts:27`);
  - redactor `claude-haiku-5-5`, con la configuración de `.env.local` sin cambios.
  Es el mismo instrumento que el 12/12 (lote `9b4d4752`), así que las cifras se pueden comparar.
- Gasto (D3): la cota del programa (`maxTokens`) para las tres réplicas cabe en el saldo (50 € de tope, 7,45 €
  gastados). El 12/12 costó unos 0,6 € en total.

## Cómo se lee

- Es **diagnóstica**: la v1.1 es de desarrollo y no tiene valor demostrativo para la beta. La demostración es F6-CHAT
  sobre la mitad ciega.
- Cuenta **lo peor de 3** (`metodo-evaluacion.md`). Referencia del 12/12, en su peor réplica: cobertura 46,7 %,
  34 abstenciones indebidas, citas 100 %, P0 1 y errores técnicos 1. El 59 % que se citaba era la mejor réplica.
- Validez de cada réplica: ningún canario aprobado, ningún error técnico y un identificador propio. Una réplica
  inválida se informa tal cual, sin repetirla ni excluirla.
- La cobertura siempre se informa junto a las citas correctas, las abstenciones indebidas, los P0 y los errores
  técnicos.

## Qué se decide con ella

- Solo el **orden de las palancas** de la Fase 2. El embudo por causa de las abstenciones indebidas
  (`2026-12-14-embudo-t66.py`, adaptado a los nuevos identificadores) decide qué experimento va primero: norma,
  artículo, retiradas de la auditoría o verificador. Se prueba uno cada vez, con control y variante.
- No se cambian el juez, la batería ni los criterios de la beta por lo que salga aquí.
